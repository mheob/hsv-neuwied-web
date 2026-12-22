import type { ReactNode } from 'react';

import { CardTitle, type HeadingLevel } from './card-title.tsx';

export interface OfferCardProps {
	/** The department, e.g. „Fußball · Jugend“. */
	category: string;
	/** Who the offer is for. */
	description: string;
	headingLevel?: HeadingLevel;
	href: string;
	/** The hint at the bottom, e.g. „Zum Steckbrief“. */
	linkLabel: string;
	/** An image; without one the area stays light blue. */
	photo?: ReactNode;
	title: string;
}

/**
 * The card of a team or group. The whole card is the link.
 *
 * @param props - The component props.
 * @param props.category - The department.
 * @param props.description - Who the offer is for.
 * @param props.headingLevel - The level of the title.
 * @param props.href - The profile of the offer.
 * @param props.linkLabel - The hint at the bottom.
 * @param props.photo - The image.
 * @param props.title - The name of the offer.
 * @returns The rendered card.
 */
export function OfferCard({
	category,
	description,
	headingLevel = 3,
	href,
	linkLabel,
	photo,
	title,
}: OfferCardProps) {
	return (
		<article className="group bg-surface border-line relative flex flex-col border">
			<div className="bg-surface-photo aspect-4/3 [clip-path:polygon(0_0,100%_0,100%_calc(100%-var(--spacing-slant-card)),0_100%)] [&_img]:size-full [&_img]:object-cover">
				{photo}
			</div>
			<div className="flex grow flex-col gap-1.5 px-6 pt-1 pb-6">
				<p className="eyebrow-small text-eyebrow">{category}</p>
				<CardTitle href={href} level={headingLevel}>
					{title}
				</CardTitle>
				<p className="text-foreground-muted">{description}</p>
				<p
					aria-hidden="true"
					className="text-link mt-auto pt-1.5 font-medium group-hover:underline"
				>
					{`${linkLabel} →`}
				</p>
			</div>
		</article>
	);
}
