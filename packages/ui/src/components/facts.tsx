import { TextLink } from './text-link.tsx';

export interface Fact {
	label: string;
	/** A link below the value, e.g. to a map or a fixture list. */
	link?: { href: string; isExternal?: boolean; label: string };
	note?: string;
	value: string;
}

export interface FactsProps {
	items: Fact[];
}

/**
 * The key facts of a team or group at a glance: birth years, training times, place.
 *
 * @param props - The component props.
 * @param props.items - The facts in reading order.
 * @returns The rendered list.
 */
export function Facts({ items }: FactsProps) {
	return (
		<dl className="grid grid-cols-[repeat(auto-fit,minmax(min(15rem,100%),1fr))] gap-6">
			{items.map(({ label, link, note, value }) => (
				<div key={label} className="border-accent border-t-4 pt-4">
					<dt className="eyebrow-small text-eyebrow">{label}</dt>
					<dd className="font-display text-heading-m text-heading mt-2 font-bold">{value}</dd>
					{note === undefined ? null : (
						<dd className="text-small text-foreground-muted mt-1">{note}</dd>
					)}
					{link === undefined ? null : (
						<dd className="text-small mt-1">
							<TextLink href={link.href} isExternal={link.isExternal}>
								{link.label}
							</TextLink>
						</dd>
					)}
				</div>
			))}
		</dl>
	);
}
