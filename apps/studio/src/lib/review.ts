import type { SanityDocument } from 'sanity';

/** Photos that show children and topics of the board are only published after a second look. */
export type ReviewReason = 'boardTopic' | 'children';

export type ReviewState = 'approved' | 'notNeeded' | 'open' | 'requested';

/** Stored in the hidden field `review`. It holds user ids only, because the dataset is public. */
export interface Review {
	approvedAt?: string;
	approvedBy?: string;
	/** What the review covers. Once that changes, the review no longer counts. */
	fingerprint: string;
	requestedAt: string;
	requestedBy: string;
}

export interface ReviewUser {
	id: string;
	roles: readonly { name: string }[];
}

type Content = Partial<SanityDocument>;

export const reasonTitles: Record<ReviewReason, string> = {
	boardTopic: 'ein Vorstandsthema',
	children: 'ein Foto von Kindern oder Jugendlichen',
};

const approverRoles = new Set(['administrator', 'editor']);

const draftPrefix = /^drafts\./u;

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Sorts texts the same way in every browser, whatever language it is set to.
 *
 * @param texts - The texts.
 * @returns The sorted texts.
 */
function sortTexts(texts: string[]): string[] {
	return texts.toSorted((a, b) => a.localeCompare(b, 'en'));
}

/**
 * Writes a value with sorted keys, so the same content always gives the same text.
 *
 * @param value - The value.
 * @returns The text.
 */
function serialize(value: unknown): string {
	return JSON.stringify(value, (_key, item: unknown) => {
		if (!isRecord(item)) {
			return item;
		}
		const keys = sortTexts(Object.keys(item));
		return Object.fromEntries(keys.map((key) => [key, item[key]]));
	});
}

/**
 * Collects the images of all photos that show children, at any depth of the content.
 *
 * @param value - The content or a part of it.
 * @returns The references to the images.
 */
function getChildPhotos(value: unknown): string[] {
	if (Array.isArray(value)) {
		return value.flatMap((item) => getChildPhotos(item));
	}
	if (!isRecord(value)) {
		return [];
	}
	if (value.people === 'children' && isRecord(value.asset)) {
		return [serialize(value.asset)];
	}

	return Object.values(value).flatMap((item) => getChildPhotos(item));
}

/**
 * Shortens a text to a checksum. It is meant to notice a change, not to prevent forgery.
 *
 * @param text - The text.
 * @returns The checksum.
 */
function getChecksum(text: string): string {
	const base = 257n;
	const modulus = 2_305_843_009_213_693_951n;
	let checksum = 0n;
	for (const byte of new TextEncoder().encode(text)) {
		checksum = (checksum * base + BigInt(byte)) % modulus;
	}

	return checksum.toString();
}

/**
 * Finds out why a document needs a second person before it is published.
 *
 * @param document - The document.
 * @returns The reasons, empty if the document needs no review.
 */
export function getReviewReasons(document: Content): ReviewReason[] {
	const reasons: ReviewReason[] = [];
	if (getChildPhotos(document).length > 0) {
		reasons.push('children');
	}
	if (document.isBoardTopic === true) {
		reasons.push('boardTopic');
	}

	return reasons;
}

/**
 * Describes what a review covers: the photos of children, and for a board topic the whole content.
 * So a new training time of a youth team needs no new review, a new photo does.
 *
 * @param document - The document.
 * @returns A short text that changes with the covered content.
 */
export function getFingerprint(document: Content): string {
	const entries = Object.entries(document).filter(
		([key]) => !key.startsWith('_') && key !== 'review',
	);
	const content = Object.fromEntries(entries);
	const covered = {
		content: document.isBoardTopic === true ? content : undefined,
		// oxlint-disable-next-line no-underscore-dangle -- a copy of the document needs its own review
		id: document._id?.replace(draftPrefix, ''),
		photos: sortTexts(getChildPhotos(content)),
	};

	return getChecksum(serialize(covered));
}

function getReview(document: Content): Partial<Review> {
	return isRecord(document.review) ? document.review : {};
}

/**
 * Finds out how far the review of a document is.
 *
 * @param document - The document.
 * @returns The state. A review of older content counts as `open`.
 */
export function getReviewState(document: Content): ReviewState {
	if (getReviewReasons(document).length === 0) {
		return 'notNeeded';
	}
	const { approvedBy, fingerprint, requestedBy } = getReview(document);
	if (requestedBy === undefined || fingerprint !== getFingerprint(document)) {
		return 'open';
	}

	return approvedBy === undefined || approvedBy === requestedBy ? 'requested' : 'approved';
}

/**
 * Checks whether somebody may approve a document: never the person who asked for the review.
 *
 * @param document - The document.
 * @param user - The signed-in user.
 * @returns Whether the user may approve.
 */
export function canApprove(document: Content, user: ReviewUser): boolean {
	return (
		getReviewState(document) === 'requested' &&
		getReview(document).requestedBy !== user.id &&
		user.roles.some(({ name }) => approverRoles.has(name))
	);
}

/**
 * Starts a review and drops an older one.
 *
 * @param document - The document.
 * @param userId - Who asks for the review.
 * @param now - The current time.
 * @returns The new value of the field `review`.
 */
export function requestReview(document: Content, userId: string, now: Date): Review {
	return {
		fingerprint: getFingerprint(document),
		requestedAt: now.toISOString(),
		requestedBy: userId,
	};
}

/**
 * Records the approval for exactly the content the approving person sees.
 *
 * @param document - The document.
 * @param userId - Who approves.
 * @param now - The current time.
 * @returns The new value of the field `review`.
 */
export function approveReview(document: Content, userId: string, now: Date): Partial<Review> {
	return {
		...getReview(document),
		approvedAt: now.toISOString(),
		approvedBy: userId,
		fingerprint: getFingerprint(document),
	};
}

/**
 * Blocks publishing until a second person has approved. Meant for the validation of a document.
 *
 * @param document - The document.
 * @returns `true` or the message for the editor.
 */
export function validateReview(document: Content | undefined): string | true {
	const state = getReviewState(document ?? {});
	if (state === 'approved' || state === 'notNeeded') {
		return true;
	}
	const reasons = getReviewReasons(document ?? {}).map((reason) => reasonTitles[reason]);
	const nextStep =
		state === 'open'
			? 'Bitte über „Freigabe anfragen“ eine zweite Person dazuholen.'
			: 'Die Freigabe ist angefragt, eine zweite Person muss sie noch erteilen.';

	return `Der Inhalt enthält ${reasons.join(' und ')} und braucht eine Freigabe. ${nextStep}`;
}
