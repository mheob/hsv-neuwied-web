export interface Breadcrumb {
	/** Left out for the current page. */
	href?: string | undefined;
	label: string;
}

export interface BreadcrumbsProps {
	/** From the top page down to the current one. */
	items: Breadcrumb[];
	/** The name of the navigation for screen readers. */
	label: string;
}

/**
 * The way to the current page. It sits between the header and the hero, on the same dark blue.
 *
 * @param props - The component props.
 * @param props.items - The pages.
 * @param props.label - The name of the navigation.
 * @returns The rendered navigation.
 */
export function Breadcrumbs({ items, label }: BreadcrumbsProps) {
	return (
		<nav aria-label={label} className="night-area">
			<ol className="page-container text-small text-night-muted flex flex-wrap pt-1 pb-3">
				{items.map(({ href, label: name }, index) => (
					<li key={name}>
						{index === 0 ? null : (
							<span aria-hidden="true" className="px-2">
								/
							</span>
						)}
						{href === undefined ? (
							<span aria-current="page">{name}</span>
						) : (
							<a
								className="text-night-soft underline underline-offset-2 hover:text-white"
								href={href}
							>
								{name}
							</a>
						)}
					</li>
				))}
			</ol>
		</nav>
	);
}
