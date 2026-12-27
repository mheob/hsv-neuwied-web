import { apiVersion } from '@hsv-web/shared';
import { Text } from '@sanity/ui';
import { type ReactNode, useEffect, useState } from 'react';
import { useDocumentStore, useFormValue } from 'sanity';
import { IntentLink } from 'sanity/router';

import { getRoleHolders, type PersonVersion } from '../lib/role-holders.ts';
import { RoleHolderList } from './role-holder-list.tsx';

const query = '*[_type == "person"]{ _id, "holds": $role in coalesce(roles[]._ref, []), name }';

/**
 * Shows who holds a role. The assignment is stored on the person, so nothing is edited here.
 *
 * @returns The persons with the role, updated while others edit them.
 */
export function RoleHoldersInput(): ReactNode {
	const id = useFormValue(['_id']);
	const role = typeof id === 'string' ? id.replace(/^drafts\./u, '') : '';
	const documentStore = useDocumentStore();
	const [versions, setVersions] = useState<PersonVersion[]>();

	useEffect(() => {
		const subscription = documentStore
			.listenQuery(query, { role }, { apiVersion, perspective: 'raw' })
			.subscribe((result: PersonVersion[]) => {
				setVersions(result);
			});

		return () => {
			subscription.unsubscribe();
		};
	}, [documentStore, role]);

	if (versions === undefined) {
		return (
			<Text muted size={1}>
				Lädt …
			</Text>
		);
	}

	return (
		<RoleHolderList
			holders={getRoleHolders(versions)}
			renderPerson={(holder, name) => (
				<IntentLink intent="edit" params={{ id: holder.id, type: 'person' }}>
					{name}
				</IntentLink>
			)}
		/>
	);
}
