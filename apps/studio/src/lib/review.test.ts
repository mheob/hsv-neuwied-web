import { describe, expect, it } from 'vite-plus/test';

import {
	approveReview,
	canApprove,
	getReviewReasons,
	getReviewState,
	requestReview,
	type Review,
	validateReview,
} from './review.ts';

const now = new Date('2027-01-15T12:00:00Z');
const childPhoto = { asset: { _ref: 'image-1' }, people: 'children' };
const team = { _id: 'drafts.e1', photo: childPhoto, title: { de: 'E-Jugend' } };
const boardNews = { _id: 'news', isBoardTopic: true, title: { de: 'Neue Satzung' } };

const author = { id: 'author', roles: [{ name: 'editor' }] };
const editor = { id: 'editor', roles: [{ name: 'editor' }] };
const contributor = { id: 'contributor', roles: [{ name: 'contributor' }] };

function requested<T extends object>(document: T): T & { review: Review } {
	return { ...document, review: requestReview(document, author.id, now) };
}

function approved<T extends object>(document: T): T & { review: Partial<Review> } {
	const waiting = requested(document);
	return { ...waiting, review: approveReview(waiting, editor.id, now) };
}

describe('reasons for a review', () => {
	it('finds a photo of children, also deep in a text', () => {
		const body = { de: [{ _type: 'block' }, { _type: 'photo', ...childPhoto }] };

		expect(getReviewReasons(team)).toStrictEqual(['children']);
		expect(getReviewReasons({ body })).toStrictEqual(['children']);
	});

	it('finds a topic of the board', () => {
		expect(getReviewReasons(boardNews)).toStrictEqual(['boardTopic']);
	});

	it.each([
		{},
		{ photo: { ...childPhoto, people: 'adults' } },
		{ photo: { people: 'children' } },
		{ isBoardTopic: false },
	])('finds none in %o', (document) => {
		expect(getReviewState(document)).toBe('notNeeded');
		expect(validateReview(document)).toBe(true);
	});
});

describe('course of a review', () => {
	it('blocks publishing until somebody asks for the approval', () => {
		expect(getReviewState(team)).toBe('open');
		expect(validateReview(team)).toMatch(/Freigabe anfragen/u);
	});

	it('keeps publishing blocked while the approval is missing', () => {
		expect(getReviewState(requested(team))).toBe('requested');
		expect(validateReview(requested(team))).toMatch(/zweite Person muss/u);
	});

	it('allows publishing after the approval', () => {
		expect(getReviewState(approved(team))).toBe('approved');
		expect(validateReview(approved(team))).toBe(true);
	});

	it('does not count an approval by the person who asked', () => {
		const waiting = requested(team);

		expect(getReviewState({ ...waiting, review: approveReview(waiting, author.id, now) })).toBe(
			'requested',
		);
	});

	it('lets only another editor approve', () => {
		expect(canApprove(requested(team), author)).toBe(false);
		expect(canApprove(requested(team), contributor)).toBe(false);
		expect(canApprove(requested(team), editor)).toBe(true);
		expect(canApprove(team, editor)).toBe(false);
	});
});

describe('changes after the approval', () => {
	it('keep it when the photo of a team stays the same', () => {
		expect(getReviewState({ ...approved(team), title: { de: 'E1' } })).toBe('approved');
	});

	it('drop it when the photo changes', () => {
		const photo = { ...childPhoto, asset: { _ref: 'image-2' } };

		expect(getReviewState({ ...approved(team), photo })).toBe('open');
	});

	it('drop it when the text of a board topic changes', () => {
		expect(getReviewState({ ...approved(boardNews), title: { de: 'Anders' } })).toBe('open');
	});

	it('drop it for a copy of the document, but not for its published version', () => {
		expect(getReviewState({ ...approved(team), _id: 'e1' })).toBe('approved');
		expect(getReviewState({ ...approved(team), _id: 'drafts.e2' })).toBe('open');
	});

	it('ignore the order of the fields', () => {
		const { _id, title, ...rest } = approved(boardNews);

		expect(getReviewState({ title, ...rest, _id })).toBe('approved');
	});
});
