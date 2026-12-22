import logo from '../assets/logo-white-border.svg?url';
import bridge from '../assets/raiffeisen-bridge.svg?url';

export interface FooterLink {
	href: string;
	/** Marks a link that leaves the site with an arrow. */
	isExternal?: boolean;
	label: string;
}

export interface FooterColumn {
	links: FooterLink[];
	title: string;
}

export interface SiteFooterProps {
	claim?: string | undefined;
	/** The groups of links. A group without links is left out. */
	columns: FooterColumn[];
	copyright?: string | undefined;
	logoAlt: string;
}

const BRIDGE_MASK = { maskImage: `url("${bridge}")` };

/**
 * The footer of every page, with the Raiffeisen bridge tone on tone behind the text.
 *
 * @param props - The component props.
 * @param props.claim - The claim of the club.
 * @param props.columns - The groups of links.
 * @param props.copyright - The last line.
 * @param props.logoAlt - The alternative text of the logo.
 * @returns The rendered footer.
 */
export function SiteFooter({ claim, columns, copyright, logoAlt }: SiteFooterProps) {
	return (
		<footer className="night-area relative overflow-hidden">
			{/* The mask gives the bridge its color from the tokens. */}
			<div
				aria-hidden="true"
				className="bg-night-raised absolute bottom-0 -left-[8%] aspect-3/1 w-[116%] mask-contain mask-bottom mask-no-repeat"
				style={BRIDGE_MASK}
			/>
			<div className="page-container relative grid grid-cols-[repeat(auto-fit,minmax(min(12.5rem,100%),1fr))] gap-8 pt-16 pb-8">
				<div>
					<img
						alt={logoAlt}
						className="h-22 w-auto"
						height="1118"
						loading="lazy"
						src={logo}
						width="923"
					/>
					{claim === undefined ? null : (
						<p className="font-display text-heading-m mt-3 font-extrabold uppercase italic">
							{claim}
						</p>
					)}
				</div>
				{columns
					.filter(({ links }) => links.length > 0)
					.map(({ links, title }) => (
						<div key={title}>
							<h2 className="eyebrow-small mb-1">{title}</h2>
							<ul>
								{links.map(({ href, isExternal = false, label }) => (
									<li key={href}>
										<a
											className="text-night-muted hover:text-night-foreground inline-block py-1 hover:underline"
											href={href}
										>
											{label}
											{isExternal ? <span aria-hidden="true">{' ↗'}</span> : null}
										</a>
									</li>
								))}
							</ul>
						</div>
					))}
			</div>
			<p className="page-container text-small text-night-muted relative pt-30 pb-7">{copyright}</p>
		</footer>
	);
}
