import { apiVersion } from '@hsv-web/shared';
import { Text } from '@sanity/ui';
import { type ReactNode, useEffect, useState } from 'react';
import { useDocumentStore, useFormValue } from 'sanity';
import { IntentLink } from 'sanity/router';

import { getRessortHolders, type PersonVersion } from '../lib/ressort-holders.ts';
import { RessortHolderList } from './ressort-holder-list.tsx';

const query =
	'*[_type == "person"]{ _id, "holds": $ressort in coalesce(assignments[].ressort._ref, []), name }';

/**
 * Shows who holds a ressort. The assignment is stored on the person, so nothing is edited here.
 *
 * @returns The persons with the ressort, updated while others edit them.
 */
export function RessortHoldersInput(): ReactNode {
	const id = useFormValue(['_id']);
	const ressort = typeof id === 'string' ? id.replace(/^drafts\./u, '') : '';
	const documentStore = useDocumentStore();
	const [versions, setVersions] = useState<PersonVersion[]>();

	useEffect(() => {
		const subscription = documentStore
			.listenQuery(query, { ressort }, { apiVersion, perspective: 'raw' })
			.subscribe((result: PersonVersion[]) => {
				setVersions(result);
			});

		return () => {
			subscription.unsubscribe();
		};
	}, [documentStore, ressort]);

	if (versions === undefined) {
		return (
			<Text muted size={1}>
				Lädt …
			</Text>
		);
	}

	return (
		<RessortHolderList
			holders={getRessortHolders(versions)}
			renderPerson={(holder, name) => (
				<IntentLink intent="edit" params={{ id: holder.id, type: 'person' }}>
					{name}
				</IntentLink>
			)}
		/>
	);
}
