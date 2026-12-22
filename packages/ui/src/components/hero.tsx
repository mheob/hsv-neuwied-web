import type { ReactNode } from 'react';

import { Eyebrow } from './eyebrow.tsx';

export interface HeroProps {
	/** Buttons below the text. */
	children?: ReactNode;
	eyebrow?: string | undefined;
	lead: string;
	/** An image; it is cropped to fill its area. Without one the area stays blue. */
	photo?: ReactNode;
	/** The main heading of the page. A line break in the text is kept. */
	title: string;
}

/**
 * The opening of a page: a photo, cut by the slanted blue panel with the main heading. On small
 * screens the photo sits above the panel.
 *
 * @param props - The component props.
 * @param props.children - Buttons below the text.
 * @param props.eyebrow - The line above the heading.
 * @param props.lead - The text below the heading.
 * @param props.photo - The image.
 * @param props.title - The main heading.
 * @returns The rendered section.
 */
export function Hero({ children, eyebrow, lead, photo, title }: HeroProps) {
	return (
		<section className="night-area relative overflow-hidden">
			<div className="bg-night-raised aspect-4/3 w-full lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:h-full lg:w-[62%] [&_img]:size-full [&_img]:object-cover">
				{photo}
			</div>
			<div className="bg-night relative -mt-(--spacing-slant-card) flex flex-col justify-center px-6 pt-18 pb-12 [clip-path:polygon(0_var(--spacing-slant-card),100%_0,100%_100%,0_100%)] md:px-8 lg:mt-0 lg:min-h-155 lg:w-[52%] lg:py-18 lg:pr-35 lg:pl-[max(2rem,calc(50%-38rem))] lg:[clip-path:polygon(0_0,100%_0,calc(100%-var(--spacing-slant-section))_100%,0_100%)]">
				{eyebrow === undefined ? null : <Eyebrow>{eyebrow}</Eyebrow>}
				<h1 className="headline-hero mt-5 whitespace-pre-line">{title}</h1>
				<p className="text-lead text-night-soft mt-6 max-w-120">{lead}</p>
				{children === undefined ? null : (
					<div className="mt-7 flex flex-wrap gap-3">{children}</div>
				)}
			</div>
		</section>
	);
}
