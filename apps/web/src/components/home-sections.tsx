import { ButtonLink, PartnerTile, TextLink } from '@hsv-web/ui';

import type { Locale } from '../i18n/config.ts';
import type { Article } from '../news.ts';
import { type LinkContent, resolveLinks } from '../sanity/links.ts';
import { localize } from '../sanity/localize.ts';
import { getLogoUrl } from '../sanity/photo.ts';
import type {
	HomePageQueryResult,
	LocaleString,
	PartnersQueryResult,
} from '../sanity/types.generated.ts';
import { ArticleCard } from './article-card.tsx';
import { renderPhoto } from './photo-image.tsx';

type HomeContent = NonNullable<HomePageQueryResult>;

const bandPhotoSizes = '(min-width: 64rem) 55vw, 100vw';
const largePhotoSizes = '(min-width: 80rem) 38rem, (min-width: 64rem) 50vw, 100vw';
const smallPhotoSizes = '(min-width: 80rem) 19rem, (min-width: 64rem) 25vw, 50vw';

/** Beside the card for social media there is room for two messages. */
const maxArticles = 2;

export interface SectionHeadProps {
	/** The section is named by its heading: `aria-labelledby`. */
	id: string;
	links?: readonly LinkContent[] | null;
	locale: Locale;
	title: LocaleString | null;
}

/**
 * The heading of a section with an optional link beside it.
 *
 * @param props - The component props.
 * @param props.id - The id of the heading.
 * @param props.links - The link.
 * @param props.locale - The locale of the current page.
 * @param props.title - The heading.
 * @returns The rendered line.
 */
export function SectionHead({ id, links, locale, title }: Readonly<SectionHeadProps>) {
	return (
		<div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
			<h2 className="headline-section text-heading wrap-break-word hyphens-auto" id={id}>
				{localize(title, locale)}
			</h2>
			{resolveLinks(links, locale).map(({ href, isExternal, label }) => (
				<TextLink href={href} isExternal={isExternal} key={href}>
					{label}
				</TextLink>
			))}
		</div>
	);
}

export interface MembershipBandProps {
	content: HomeContent['membership'];
	locale: Locale;
}

/**
 * The way into the club on a blue band: photo, steps and buttons.
 *
 * @param props - The component props.
 * @param props.content - The section from Sanity.
 * @param props.locale - The locale of the current page.
 * @returns The rendered section, or nothing until it is filled in.
 */
export function MembershipBand({ content, locale }: Readonly<MembershipBandProps>) {
	if (content === null) {
		return null;
	}

	const { buttons, lead, photo, steps, title } = content;
	const image = renderPhoto(photo, locale, { sizes: bandPhotoSizes });
	const links = resolveLinks(buttons, locale);
	const text = localize(lead, locale);

	return (
		<section
			aria-labelledby="mitglied-titel"
			className="text-night-foreground relative overflow-hidden bg-blue-500 scheme-dark"
		>
			{image === undefined ? null : (
				<div className="aspect-4/3 w-full sm:aspect-video lg:absolute lg:inset-y-0 lg:left-0 lg:aspect-auto lg:h-full lg:w-[55%] lg:[clip-path:polygon(0_0,100%_0,calc(100%-var(--spacing-slant-section))_100%,0_100%)] [&_img]:size-full [&_img]:object-cover">
					{image}
				</div>
			)}
			<div className="page-container">
				<div
					className={
						image === undefined
							? 'max-w-180 py-12 md:py-18'
							: 'py-12 lg:ml-auto lg:flex lg:min-h-105 lg:w-[45%] lg:flex-col lg:justify-center lg:py-18 lg:pl-8'
					}
				>
					<h2 className="headline-section wrap-break-word hyphens-auto" id="mitglied-titel">
						{localize(title, locale)}
					</h2>
					{text === undefined ? null : (
						<p className="text-lead text-night-soft mt-4 max-w-130 whitespace-pre-line">{text}</p>
					)}
					{steps === null || steps.length === 0 ? null : (
						<ol className="mt-6 grid gap-2.5">
							{steps.map((step, index) => (
								<li className="flex items-baseline gap-4" key={localize(step, locale)}>
									<span
										aria-hidden="true"
										className="font-display text-heading-m text-night-soft font-extrabold italic"
									>
										{index + 1}
									</span>
									{localize(step, locale)}
								</li>
							))}
						</ol>
					)}
					{links.length === 0 ? null : (
						<div className="mt-7 flex flex-wrap gap-3">
							{links.map(({ href, label }, index) => (
								<ButtonLink href={href} key={href} variant={index === 0 ? 'filled' : 'outline'}>
									{label}
								</ButtonLink>
							))}
						</div>
					)}
				</div>
			</div>
		</section>
	);
}

export interface PhotoGalleryProps {
	content: HomeContent['gallery'];
	locale: Locale;
}

/**
 * Photos of the club, the first one large.
 *
 * @param props - The component props.
 * @param props.content - The section from Sanity.
 * @param props.locale - The locale of the current page.
 * @returns The rendered section, or nothing without photos.
 */
export function PhotoGallery({ content, locale }: Readonly<PhotoGalleryProps>) {
	const photos = (content?.photos ?? []).filter(({ asset }) => asset !== null);
	if (content === null || photos.length === 0) {
		return null;
	}

	return (
		<section aria-labelledby="fotos-titel" className="page-container pt-12 md:pt-18">
			<SectionHead id="fotos-titel" locale={locale} title={content.title} />
			<ul className="grid auto-rows-[10rem] grid-cols-2 gap-3 sm:auto-rows-[15rem] lg:grid-cols-4">
				{photos.map(({ _key, ...photo }, index) => (
					<li className={index === 0 ? 'col-span-2 row-span-2' : undefined} key={_key}>
						<figure className="bg-surface-photo relative size-full [&_img]:size-full [&_img]:object-cover">
							{renderPhoto(photo, locale, {
								sizes: index === 0 ? largePhotoSizes : smallPhotoSizes,
							})}
							{photo.credit ? (
								<figcaption className="bg-night text-night-soft text-small absolute right-0 bottom-0 px-2">
									{`© ${photo.credit}`}
								</figcaption>
							) : null}
						</figure>
					</li>
				))}
			</ul>
		</section>
	);
}

export interface NewsTeaserProps {
	articles: readonly Article[];
	content: HomeContent['news'];
	locale: Locale;
}

/**
 * The latest messages beside a card that leads to social media.
 *
 * @param props - The component props.
 * @param props.articles - All messages, the newest first.
 * @param props.content - The section from Sanity.
 * @param props.locale - The locale of the current page.
 * @returns The rendered section, or nothing without messages and card.
 */
export function NewsTeaser({ articles, content, locale }: Readonly<NewsTeaserProps>) {
	const socialTitle = localize(content?.socialTitle, locale);
	if (content === null || (articles.length === 0 && socialTitle === undefined)) {
		return null;
	}

	const { links, socialEyebrow, socialLead, socialLinks, title } = content;
	const eyebrow = localize(socialEyebrow, locale);

	return (
		<section aria-labelledby="aktuelles-titel" className="page-container py-12 md:py-18">
			<SectionHead id="aktuelles-titel" links={links} locale={locale} title={title} />
			<div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
				{articles.slice(0, maxArticles).map((article) => (
					<ArticleCard article={article} key={article.id} locale={locale} />
				))}
				{socialTitle === undefined ? null : (
					<div className="night-area flex flex-col items-start gap-2.5 p-6">
						{eyebrow === undefined ? null : (
							<p className="eyebrow-small text-night-muted">{eyebrow}</p>
						)}
						<h3 className="headline-block">{socialTitle}</h3>
						<p className="text-night-soft whitespace-pre-line">{localize(socialLead, locale)}</p>
						{resolveLinks(socialLinks, locale).map(({ href, isExternal, label }) => (
							<TextLink href={href} isExternal={isExternal} key={href}>
								{label}
							</TextLink>
						))}
					</div>
				)}
			</div>
		</section>
	);
}

export interface PartnerTeaserProps {
	content: HomeContent['partners'];
	locale: Locale;
	partners: PartnersQueryResult;
}

/**
 * The logos of all partners, the main partners first and larger.
 *
 * @param props - The component props.
 * @param props.content - The section from Sanity.
 * @param props.locale - The locale of the current page.
 * @param props.partners - The partners in their order.
 * @returns The rendered section, or nothing without partners.
 */
export function PartnerTeaser({ content, locale, partners }: Readonly<PartnerTeaserProps>) {
	if (content === null || partners.length === 0) {
		return null;
	}

	const sorted = partners.toSorted(
		(first, second) => Number(second.isMainPartner === true) - Number(first.isMainPartner === true),
	);

	return (
		<section aria-labelledby="partner-titel" className="bg-surface-subtle">
			<div className="page-container py-12 md:py-16">
				<SectionHead
					id="partner-titel"
					links={content.links}
					locale={locale}
					title={content.title}
				/>
				<ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
					{sorted.map(({ _id, isMainPartner, logo, name, url }) => {
						const src = getLogoUrl(logo);
						return (
							<li className={isMainPartner === true ? 'col-span-2' : undefined} key={_id}>
								<PartnerTile
									{...(url === null ? {} : { href: url })}
									logo={src === undefined ? undefined : <img alt="" loading="lazy" src={src} />}
									name={name ?? ''}
								/>
							</li>
						);
					})}
				</ul>
			</div>
		</section>
	);
}
