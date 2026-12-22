export type HeadingLevel = 2 | 3 | 4;

export interface CardTitleProps {
	children: string;
	/** Makes the whole card clickable. The card has to be `relative`. */
	href?: string | undefined;
	/** The level that fits the headings around the card. */
	level: HeadingLevel;
}

/**
 * The heading of a card. Its link covers the whole card, but only the heading is read as link text.
 *
 * @param props - The component props.
 * @param props.children - The text.
 * @param props.href - The target of the card.
 * @param props.level - The heading level.
 * @returns The rendered heading.
 */
export function CardTitle({ children, href, level }: CardTitleProps) {
	const Heading = `h${level}` as const;

	// `Heading` is a native element, not a component.
	// oxlint-disable react/forbid-component-props
	return (
		<Heading className="font-display text-heading-m text-heading font-bold">
			{href === undefined ? (
				children
			) : (
				<a
					className="after:outline-focus after:absolute after:inset-0 after:outline-offset-3 focus-visible:outline-none focus-visible:after:outline-3"
					href={href}
				>
					{children}
				</a>
			)}
		</Heading>
	);
}
