import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { DocumentActionDescription, DocumentActionProps } from 'sanity';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { requestReview } from './lib/review.ts';
import { useReviewAction } from './review-action.ts';

const mocks = vi.hoisted(() => {
	const commit = vi.fn();
	const patch = vi.fn(() => ({ commit }));
	const createIfNotExists = vi.fn(() => ({ patch }));
	const user = { id: 'author', roles: [{ name: 'editor' }] };
	return { commit, createIfNotExists, patch, push: vi.fn(), user };
});

vi.mock('sanity', async (importOriginal) => ({
	...(await importOriginal<object>()),
	useClient: () => ({ transaction: () => ({ createIfNotExists: mocks.createIfNotExists }) }),
	useCurrentUser: () => mocks.user,
}));
vi.mock('@sanity/ui/toast', () => ({ useToast: () => ({ push: mocks.push }) }));

const team = {
	_id: 'e1',
	_rev: 'rev-1',
	_type: 'group',
	photo: { asset: { _ref: 'image-1' }, people: 'children' },
};

// Reads the button inside a component, because the action uses hooks.
function readAction(published: object): DocumentActionDescription | null {
	let action: DocumentActionDescription | null = null;
	function Probe(): null {
		// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the rest is not read
		action = useReviewAction({ draft: null, id: 'e1', published } as DocumentActionProps);
		return null;
	}
	renderToStaticMarkup(createElement(Probe));
	return action;
}

describe('button of the four-eyes step', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mocks.commit.mockResolvedValue({});
		mocks.user.id = 'author';
	});

	it('stays away from content without a reason for a review', () => {
		expect(readAction({ _id: 'e1', _type: 'group' })).toBeNull();
	});

	it('asks for the approval in a draft and leaves the published version alone', () => {
		const action = readAction(team);
		action?.onHandle?.();

		expect(action?.label).toBe('Freigabe anfragen');
		expect(mocks.createIfNotExists).toHaveBeenCalledWith({
			_id: 'drafts.e1',
			_type: 'group',
			photo: team.photo,
		});
		expect(mocks.patch).toHaveBeenCalledWith('drafts.e1', {
			set: { review: expect.objectContaining({ requestedBy: 'author' }) as unknown },
		});
	});

	it('makes the author wait and lets another editor approve', () => {
		const waiting = { ...team, review: requestReview(team, 'author', new Date()) };

		expect(readAction(waiting)).toMatchObject({ disabled: true, label: 'Wartet auf Freigabe' });

		mocks.user.id = 'editor';
		const action = readAction(waiting);
		action?.onHandle?.();

		expect(action?.label).toBe('Freigeben');
		expect(mocks.patch).toHaveBeenCalledWith('drafts.e1', {
			set: {
				review: expect.objectContaining({
					approvedBy: 'editor',
					requestedBy: 'author',
				}) as unknown,
			},
		});
	});

	it('tells the editor when saving fails', async () => {
		vi.spyOn(console, 'error').mockReturnValue();
		mocks.commit.mockRejectedValue(new Error('offline'));
		readAction(team)?.onHandle?.();

		await vi.waitFor(() => {
			expect(mocks.push).toHaveBeenCalledWith(expect.objectContaining({ status: 'error' }));
		});
	});
});
