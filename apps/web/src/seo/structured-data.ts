/*
 * Describes the club and its pages for search engines, in the vocabulary of schema.org. Only facts
 * that a visitor can read on the website, and never a person: no coaches, contacts or children.
 */
import { siteUrl } from './site.ts';
import { getCanonicalUrl } from './urls.ts';

/** One entry of the graph of a page. */
export type Node = Record<string, unknown>;

/** A step of the way to a page. */
export interface Crumb {
	name: string;
	/** The path of the page, possibly with an anchor. */
	path: string;
}

/** Where a team or group trains. */
export interface TrainingPlace {
	city: string | null;
	postalCode: string | null;
	street: string | null;
	title: string | null;
}

const clubId = `${siteUrl}/#verein`;

function getUrl(path: string): string {
	return getCanonicalUrl(path, siteUrl);
}

/** Drops what nobody has entered. */
function compact(node: Node): Node {
	return Object.fromEntries(
		Object.entries(node).filter(
			([, value]) =>
				value !== undefined &&
				value !== null &&
				value !== '' &&
				!(Array.isArray(value) && value.length === 0),
		),
	);
}

function getAddress(
	fields: Partial<Record<'city' | 'postalCode' | 'postOfficeBox' | 'street', string | null>>,
): Node | undefined {
	const address = compact({
		addressLocality: fields.city,
		postOfficeBoxNumber: fields.postOfficeBox,
		postalCode: fields.postalCode,
		streetAddress: fields.street,
	});

	return Object.keys(address).length === 0
		? undefined
		: { '@type': 'PostalAddress', ...address, addressCountry: 'DE' };
}

/**
 * Points to the club from another entry.
 *
 * @param name - The short name of the club.
 * @returns The reference, named, so that it also reads on its own.
 */
export function getClubReference(name: string): Node {
	return { '@id': clubId, '@type': 'SportsOrganization', name, url: getUrl('/') };
}

export interface ClubFacts {
	city?: string | null;
	email?: string | null;
	foundingYear?: number | null;
	/** The full name of the club. */
	name: string;
	postalCode?: string | null;
	postOfficeBox?: string | null;
	/** The social media channels of the club. */
	profiles: readonly string[];
	shortName: string;
}

const socialHosts = new Set(['facebook.com', 'instagram.com', 'youtube.com']);

/**
 * Picks the social media channels out of the links of a page.
 *
 * @param urls - Any links.
 * @returns The channels, each once.
 */
export function getSocialProfiles(urls: readonly string[]): string[] {
	return [
		...new Set(
			urls.filter((url) => {
				const host = URL.parse(url)?.hostname.replace(/^www\./u, '');
				return host !== undefined && socialHosts.has(host);
			}),
		),
	];
}

/**
 * Describes the club itself. Other entries point to it with `getClubReference`.
 *
 * @param facts - What the website says about the club.
 * @returns The entry.
 */
export function getClubNode(facts: ClubFacts): Node {
	const { email, foundingYear, name, profiles, shortName } = facts;

	return compact({
		'@id': clubId,
		'@type': 'SportsOrganization',
		address: getAddress(facts),
		alternateName: shortName,
		email,
		foundingDate: foundingYear?.toString(),
		logo: getUrl('/apple-touch-icon.png'),
		name,
		sameAs: profiles,
		url: getUrl('/'),
	});
}

/**
 * Names the website, which search engines show above its results. It belongs on the home page.
 *
 * @param name - The short name of the club.
 * @param fullName - The full name of the club.
 * @returns The entry.
 */
export function getWebsiteNode(name: string, fullName: string): Node {
	return {
		'@id': `${siteUrl}/#website`,
		'@type': 'WebSite',
		alternateName: fullName,
		name,
		publisher: getClubReference(name),
		url: getUrl('/'),
	};
}

/**
 * Lists the way from the home page to the current page.
 *
 * @param siteName - The name of the home page.
 * @param crumbs - The steps below the home page, down to the current page.
 * @returns The entry.
 */
export function getBreadcrumbNode(siteName: string, crumbs: readonly Crumb[]): Node {
	return {
		'@type': 'BreadcrumbList',
		itemListElement: [{ name: siteName, path: '/' }, ...crumbs].map(({ name, path }, index) => ({
			'@type': 'ListItem',
			item: getUrl(path),
			name,
			position: index + 1,
		})),
	};
}

export interface ArticleFacts {
	description?: string | undefined;
	headline: string;
	image?: string | undefined;
	path: string;
	publishedAt: string;
}

/**
 * Describes a message. The club is its author; no person is named.
 *
 * @param article - The message.
 * @param siteName - The short name of the club.
 * @returns The entry.
 */
export function getNewsArticleNode(article: ArticleFacts, siteName: string): Node {
	const { description, headline, image, path, publishedAt } = article;

	return compact({
		'@type': 'NewsArticle',
		author: getClubReference(siteName),
		datePublished: publishedAt,
		description,
		headline,
		image,
		mainEntityOfPage: getUrl(path),
		publisher: getClubReference(siteName),
	});
}

export interface OfferFacts {
	description?: string | undefined;
	maxAge?: number | null;
	minAge?: number | null;
	name: string;
	path: string;
	places: readonly TrainingPlace[];
	/** The name of the department. */
	sport: string;
}

function getPlaces(places: readonly TrainingPlace[]): Node[] {
	const nodes = places.flatMap(({ city, postalCode, street, title }) =>
		title === null
			? []
			: [
					compact({
						'@type': 'Place',
						address: getAddress({ city, postalCode, street }),
						name: title,
					}),
				],
	);

	return [...new Map(nodes.map((node) => [JSON.stringify(node), node])).values()];
}

/**
 * Describes a team of the club.
 *
 * @param team - The team. Its age is part of its name, schema.org has no field for it.
 * @param siteName - The short name of the club.
 * @returns The entry.
 */
export function getTeamNode(team: OfferFacts, siteName: string): Node {
	const { description, name, path, places, sport } = team;

	return compact({
		'@type': 'SportsTeam',
		description,
		location: getPlaces(places),
		memberOf: getClubReference(siteName),
		name,
		sport,
		url: getUrl(path),
	});
}

/**
 * Describes a course, which is open to an age range and is no team.
 *
 * @param course - The course.
 * @param siteName - The short name of the club.
 * @returns The entry.
 */
export function getCourseNode(course: OfferFacts, siteName: string): Node {
	const { description, maxAge = null, minAge = null, name, path, sport } = course;

	return compact({
		'@type': 'Service',
		audience:
			minAge === null && maxAge === null
				? undefined
				: compact({ '@type': 'PeopleAudience', suggestedMaxAge: maxAge, suggestedMinAge: minAge }),
		description,
		name,
		provider: getClubReference(siteName),
		serviceType: sport,
		url: getUrl(path),
	});
}

/**
 * Writes the entries of a page as JSON-LD.
 *
 * @param nodes - The entries.
 * @returns The content of the script element. No text in it can end the element.
 */
export function serializeGraph(nodes: readonly Node[]): string {
	return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replaceAll(
		'<',
		String.raw`\u003c`,
	);
}
