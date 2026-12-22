import type { ReactNode } from 'react';

import { joinClassNames } from '../lib/class-names.ts';
import { CardTitle, type HeadingLevel } from './card-title.tsx';

export interface PartnerCardProps {
	/** A short introduction of the partner. */
	description?: string | undefined;
	headingLevel?: HeadingLevel;
	/** The website of the partner; the whole card leads there. */
	href?: string | undefined;
	/** Gives a main partner more room for the logo. */
	isMain?: boolean;
	/** The logo as an image with an empty `alt`: the card already carries the name. */
	logo?: ReactNode;
	name: string;
}

/**
 * The card of a partner: the logo on white in both themes, because the logos are made for white,
 * then the name and the introduction.
 *
 * @param props - The component props.
 * @param props.description - A short introduction.
 * @param props.headingLevel - The level of the name.
 * @param props.href - The website of the partner.
 * @param props.isMain - Whether it is a main partner.
 * @param props.logo - The logo.
 * @param props.name - The name of the partner.
 * @returns The rendered card.
 */
export function PartnerCard({
	description,
	headingLevel = 3,
	href,
	isMain = false,
	logo,
	name,
}: Readonly<PartnerCardProps>) {
	return (
		<article className="bg-surface border-line relative flex flex-col border">
			<div
				className={joinClassNames(
					'border-line flex items-center justify-center border-b bg-white [&_img]:max-h-full [&_img]:max-w-full [&_img]:object-contain',
					isMain ? 'h-48 p-8' : 'h-32 p-6',
				)}
			>
				{logo}
			</div>
			<div className="flex grow flex-col gap-1.5 px-6 py-5">
				<CardTitle href={href} level={headingLevel}>
					{name}
				</CardTitle>
				{description === undefined ? null : (
					<p className="text-foreground-muted whitespace-pre-line">{description}</p>
				)}
			</div>
		</article>
	);
}
