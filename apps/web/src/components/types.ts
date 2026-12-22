import type { PhotoContent } from '../sanity/photo.ts';
import type {
	ClubQueryResult,
	HomePageQueryResult,
	MembershipPageQueryResult,
	TextPagesQueryResult,
} from '../sanity/types.generated.ts';

export type HeadingLevel = 2 | 3 | 4;

export interface Breadcrumb {
	/** Left out for the current page. */
	href?: string | undefined;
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

export type HomeContent = NonNullable<HomePageQueryResult>;
export type HeroContent = HomeContent['hero'];

type LocalizedBody = NonNullable<TextPagesQueryResult[number]['body']>;

/** A formatted text in one language, as the queries load it. */
export type RichTextContent = NonNullable<LocalizedBody['de']>;

/** A photo in or above a text. */
export type TextPhoto = PhotoContent & { credit: string | null };

export type TextPageContent = TextPagesQueryResult[number];

export type ClubPageContent = NonNullable<ClubQueryResult['page']>;

export type ClubRole = ClubQueryResult['roles'][number];

export type MembershipContent = NonNullable<MembershipPageQueryResult>;
