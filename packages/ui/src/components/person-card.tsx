import type { ReactNode } from 'react';

import { TextLink } from './text-link.tsx';

export interface PersonCardProps {
	/** A role address of the club, never a private one. */
	email?: string | undefined;
	name: string;
	/** A portrait. Without one the card shows the initials. */
	photo?: ReactNode;
	role: string;
}

function getInitials(name: string): string {
	const words = name.split(' ').filter(Boolean);
	const first = words.shift();
	const last = words.pop();

	return [first, last].map((word) => word?.charAt(0) ?? '').join('');
}

/**
 * A contact person. Made for a tinted section.
 *
 * @param props - The component props.
 * @param props.email - The mail address.
 * @param props.name - The name.
 * @param props.photo - The portrait.
 * @param props.role - The role in the club or team.
 * @returns The rendered card.
 */
export function PersonCard({ email, name, photo, role }: PersonCardProps) {
	return (
		<div className="bg-surface-raised flex items-center gap-5 p-5">
			<div className="bg-surface-photo border-line text-heading font-display text-heading-m rounded-round flex size-22 shrink-0 items-center justify-center overflow-hidden border-2 font-bold [&_img]:size-full [&_img]:object-cover">
				{photo ?? <span aria-hidden="true">{getInitials(name)}</span>}
			</div>
			<div className="min-w-0">
				<p className="font-display text-heading-m text-heading font-bold">{name}</p>
				<p className="text-foreground-muted">{role}</p>
				{email === undefined ? null : (
					<p className="mt-1.5 wrap-anywhere">
						<TextLink href={`mailto:${email}`}>{email}</TextLink>
					</p>
				)}
			</div>
		</div>
	);
}
