import { TextLink } from './text-link.tsx';

export interface FactEntry {
	/** A link below the value, e.g. to a map or a fixture list. */
	link?: { href: string; isExternal?: boolean; label: string } | undefined;
	/** Small lines below the value. */
	notes?: string[];
	value?: string;
}

export interface Fact {
	/** More than one for several training times or places. */
	entries: FactEntry[];
	label: string;
}

export interface FactsProps {
	items: Fact[];
}

function getKey({ link, notes = [], value }: FactEntry): string {
	return [value, ...notes, link?.href].join('|');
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
			{items.map(({ entries, label }) => (
				<div key={label} className="border-accent border-t-4 pt-4">
					<dt className="eyebrow-small text-eyebrow">{label}</dt>
					{entries.map((entry) => (
						<dd key={getKey(entry)} className="mt-2 not-first-of-type:mt-4">
							{entry.value === undefined ? null : (
								<p className="font-display text-heading-m text-heading font-bold">{entry.value}</p>
							)}
							{entry.notes?.map((note) => (
								<p key={note} className="text-small text-foreground-muted mt-1 whitespace-pre-line">
									{note}
								</p>
							))}
							{entry.link === undefined ? null : (
								<p className="text-small mt-1">
									<TextLink href={entry.link.href} isExternal={entry.link.isExternal}>
										{entry.link.label}
									</TextLink>
								</p>
							)}
						</dd>
					))}
				</div>
			))}
		</dl>
	);
}
