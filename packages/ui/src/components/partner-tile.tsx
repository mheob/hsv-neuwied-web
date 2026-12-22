import type { ReactNode } from 'react';

export interface PartnerTileProps {
	href?: string;
	/** The logo as an image with an empty `alt`: the tile already carries the name. */
	logo?: ReactNode;
	name: string;
}

/**
 * The logo of a partner. The tile is white in both themes, because the logos are made for white.
 * Without a logo it shows the name.
 *
 * @param props - The component props.
 * @param props.href - The website of the partner.
 * @param props.logo - The logo.
 * @param props.name - The name of the partner.
 * @returns The rendered tile.
 */
export function PartnerTile({ href, logo, name }: PartnerTileProps) {
	const className =
		'border-line flex h-24 items-center justify-center border bg-white p-4 text-center font-medium text-blue-700 [&_img]:max-h-full [&_img]:max-w-full [&_img]:object-contain';
	const content =
		logo === undefined ? (
			name
		) : (
			<>
				{logo}
				<span className="sr-only">{name}</span>
			</>
		);

	return href === undefined ? (
		<div className={className}>{content}</div>
	) : (
		<a className={className} href={href}>
			{content}
		</a>
	);
}
