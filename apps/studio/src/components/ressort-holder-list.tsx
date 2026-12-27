import { Card, Stack, Text } from '@sanity/ui';
import type { ReactNode } from 'react';

import type { RessortHolder } from '../lib/ressort-holders.ts';

const notes: Record<RessortHolder['state'], string | undefined> = {
	added: 'Noch nicht veröffentlicht',
	published: undefined,
	removed: 'Wird beim Veröffentlichen entfernt',
};

interface Props {
	holders: RessortHolder[];
	/** Wraps the name in a link to the person. */
	renderPerson: (holder: RessortHolder, name: string) => ReactNode;
}

export function RessortHolderList({ holders, renderPerson }: Props): ReactNode {
	if (holders.length === 0) {
		return (
			<Text muted size={1}>
				Nicht besetzt.
			</Text>
		);
	}

	return (
		<Stack gap={2}>
			{holders.map((holder) => (
				<Card border key={holder.id} padding={3} radius={2}>
					<Stack gap={2}>
						<Text size={1}>{renderPerson(holder, holder.name)}</Text>
						{notes[holder.state] === undefined ? null : (
							<Text muted size={1}>
								{notes[holder.state]}
							</Text>
						)}
					</Stack>
				</Card>
			))}
		</Stack>
	);
}
