import type { PhotoContent } from '#/sanity/photo.ts';
import type {
	ClubQueryResult,
	HomePageQueryResult,
	MembershipPageQueryResult,
	TextPagesQueryResult,
} from '#/sanity/types.generated.ts';

export type HeadingLevel = 2 | 3 | 4;

export interface Breadcrumb {
	/** Left out for the current page. */
	href?: string | undefined;
	label: string;
}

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

export interface LanguageItem {
	/** The short form, e.g. `DE`. */
	code: string;
	/** The page in this language. Leave it out for the current language. */
	href?: string;
	/** The name in the language itself, e.g. „Deutsch“. */
	name: string;
}

export interface NavigationItem {
	href: string;
	/** The page the visitor is on, or the section it belongs to. */
	isCurrent?: boolean;
	label: string;
}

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

/** What the card of a team or group shows. */
export interface OfferCardContent {
	/** The department, e.g. „Fußball · Jugend“. */
	category: string;
	/** Who the offer is for. */
	description: string;
	href: string;
	/** The hint at the bottom, e.g. „Zum Steckbrief“. */
	linkLabel: string;
	title: string;
}

export type HomeContent = NonNullable<HomePageQueryResult>;
export type HeroContent = HomeContent['hero'];

type LocalizedBody = NonNullable<TextPagesQueryResult[number]['body']>;

/** A formatted text in one language, as the queries load it. */
export type RichTextContent = NonNullable<LocalizedBody['de']>;

/** A photo in or above a text. */
export type TextPhoto = PhotoContent & { credit: string | null };

export type TextPageContent = TextPagesQueryResult[number];

export type ClubPageContent = NonNullable<ClubQueryResult['page']>;

export type ClubRessort = ClubQueryResult['ressorts'][number];

export type ClubMember = ClubQueryResult['members'][number];

export type MembershipContent = NonNullable<MembershipPageQueryResult>;
