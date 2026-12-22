import { apiVersion } from '@hsv-web/shared';
import { CheckmarkCircleIcon } from '@sanity/icons/CheckmarkCircle';
import { ClockIcon } from '@sanity/icons/Clock';
import { UsersIcon } from '@sanity/icons/Users';
import { useToast } from '@sanity/ui/toast';
import { useState } from 'react';
import type { DocumentActionComponent, SanityDocument } from 'sanity';
import { useClient, useCurrentUser } from 'sanity';

import {
	approveReview,
	canApprove,
	getReviewState,
	requestReview,
	type Review,
} from './lib/review.ts';

/**
 * Builds the function that saves the review in the draft and creates the draft if there is none.
 *
 * @param id - The id of the published document.
 * @param document - The document as the editor sees it.
 * @returns Whether it is saving, and the function to save.
 */
function useSaveReview(
	id: string,
	document: SanityDocument | null,
): { isSaving: boolean; save: (review: Partial<Review>) => Promise<void> } {
	const client = useClient({ apiVersion });
	const toast = useToast();
	const [isSaving, setIsSaving] = useState(false);

	async function save(review: Partial<Review>): Promise<void> {
		if (document === null) {
			return;
		}
		const { _createdAt, _rev, _updatedAt, ...content } = document;
		const draftId = `drafts.${id}`;
		setIsSaving(true);
		try {
			await client
				.transaction()
				.createIfNotExists({ ...content, _id: draftId })
				.patch(draftId, { set: { review } })
				.commit();
		} catch (error) {
			console.error(error);
			toast.push({ status: 'error', title: 'Die Freigabe ließ sich nicht speichern.' });
		} finally {
			setIsSaving(false);
		}
	}

	return { isSaving, save };
}

/**
 * The button of the four-eyes step. It stands in front of „Veröffentlichen“ and only appears while a
 * document needs a review.
 *
 * @param props - The state of the document.
 * @returns The button, or `null` when there is nothing to review.
 */
export const useReviewAction: DocumentActionComponent = (props) => {
	const user = useCurrentUser();
	const document = props.draft ?? props.published;
	const { isSaving, save } = useSaveReview(props.id, document);
	const state = document === null ? 'notNeeded' : getReviewState(document);
	if (document === null || user === null || state === 'notNeeded' || state === 'approved') {
		return null;
	}

	if (state === 'open') {
		return {
			disabled: isSaving,
			icon: UsersIcon,
			label: 'Freigabe anfragen',
			onHandle: async () => {
				await save(requestReview(document, user.id, new Date()));
			},
			title: 'Eine zweite Person aus der Redaktion muss den Inhalt freigeben.',
		};
	}

	return canApprove(document, user)
		? {
				disabled: isSaving,
				icon: CheckmarkCircleIcon,
				label: 'Freigeben',
				onHandle: async () => {
					await save(approveReview(document, user.id, new Date()));
				},
				title: 'Danach lässt sich der Inhalt veröffentlichen.',
			}
		: {
				disabled: true,
				icon: ClockIcon,
				label: 'Wartet auf Freigabe',
				title: 'Eine andere Person aus der Redaktion muss den Inhalt freigeben.',
			};
};
