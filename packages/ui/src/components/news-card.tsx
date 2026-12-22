import type { ReactNode } from 'react';

import { CardTitle, type HeadingLevel } from './card-title.tsx';

export interface NewsCardProps {
	/** The topic, e.g. a team. Leave it out for messages about the whole club. */
	category?: string | undefined;
	/** The date as shown, e.g. „1. Januar 2027“. */
	date: string;
	/** The date for machines, e.g. `2027-01-01`. */
	dateTime: string;
	headingLevel?: HeadingLevel;
	/** The full message. Leave it out if the card says it all. */
	href?: string;
	/** An image; without one the area stays light blue. */
	photo?: ReactNode;
	teaser: string;
	title: string;
}

/**
 * The teaser of a message.
 *
 * @param props - The component props.
 * @param props.category - The topic.
 * @param props.date - The date as shown.
 * @param props.dateTime - The date for machines.
 * @param props.headingLevel - The level of the title.
 * @param props.href - The full message.
 * @param props.photo - The image.
 * @param props.teaser - Two or three lines of text.
 * @param props.title - The headline.
 * @returns The rendered card.
 */
export function NewsCard({
	category,
	date,
	dateTime,
	headingLevel = 3,
	href,
	photo,
	teaser,
	title,
}: NewsCardProps) {
	return (
		<article className="relative flex flex-col gap-2.5">
			<div className="bg-surface-photo aspect-video [&_img]:size-full [&_img]:object-cover">
				{photo}
			</div>
			<p className="eyebrow-small text-eyebrow mt-1.5">
				{category === undefined ? null : `${category} · `}
				<time dateTime={dateTime}>{date}</time>
			</p>
			<CardTitle href={href} level={headingLevel}>
				{title}
			</CardTitle>
			<p className="text-foreground-muted">{teaser}</p>
		</article>
	);
}
