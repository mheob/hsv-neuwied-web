// oxlint-disable no-underscore-dangle -- the ids of Sanity documents
import { sitePages } from '@hsv-web/shared';

/** A document that can be the target of a link. */
export interface LinkTarget {
	_id: string;
	_type: string;
	slug?: string | null;
}

export interface Conversion {
	/** The changed top-level fields of the document. */
	changes: Record<string, unknown>;
	/** The addresses no document belongs to; their links stay as they are. */
	unresolved: string[];
}

interface OldLink {
	_key: string;
	_type: 'link';
	href: string;
}

const pageIds = new Map<string, string>(sitePages.map(({ id, path }) => [path, id]));

const slugTypes = [
	{ prefix: '/angebote/', type: 'group' },
	{ prefix: '/aktuelles/', type: 'newsArticle' },
	{ prefix: '/', type: 'page' },
];

function isOldLink(value: object): value is OldLink {
	return (
		'_type' in value && value._type === 'link' && 'href' in value && typeof value.href === 'string'
	);
}

function findBySlug(path: string, documents: readonly LinkTarget[]): string | undefined {
	for (const { prefix, type } of slugTypes) {
		const slug = path.startsWith(prefix) ? path.slice(prefix.length) : undefined;
		const found = documents.find((document) => document._type === type && document.slug === slug);
		if (found !== undefined) {
			return found._id;
		}
	}

	return undefined;
}

/**
 * Turns a link with its address as text into one that names its page.
 *
 * @param link - The old link.
 * @param link._key - Its key.
 * @param link._type - Its type.
 * @param link.href - Its address.
 * @param documents - The documents a link can lead to.
 * @returns The new link, or `undefined` if no document has the address.
 */
export function convertLink(
	{ _key, _type, href }: OldLink,
	documents: readonly LinkTarget[],
): object | undefined {
	if (!href.startsWith('/')) {
		return { _key, _type, kind: 'external', url: href };
	}

	const [path = '', anchor] = href.split('#');
	// A department is a section of the offers page.
	const department =
		path === '/angebote'
			? documents.find((document) => document._type === 'department' && document.slug === anchor)
			: undefined;
	const id = department?._id ?? pageIds.get(path) ?? findBySlug(path, documents);
	if (id === undefined) {
		return undefined;
	}

	return {
		_key,
		_type,
		...(anchor === undefined || department !== undefined ? {} : { anchor }),
		kind: 'internal',
		page: { _ref: id, _type: 'reference', _weak: true },
	};
}

function convertObject(
	value: object,
	documents: readonly LinkTarget[],
	unresolved: string[],
): object {
	if (isOldLink(value)) {
		const link = convertLink(value, documents);
		if (link === undefined) {
			unresolved.push(value.href);
		}
		return link ?? value;
	}

	const entries = Object.entries(value).map(
		([key, entry]) => [key, entry, convertValue(entry, documents, unresolved)] as const,
	);
	return entries.some(([, before, after]) => before !== after)
		? Object.fromEntries(entries.map(([key, , after]) => [key, after]))
		: value;
}

function convertValue(
	value: unknown,
	documents: readonly LinkTarget[],
	unresolved: string[],
): unknown {
	if (Array.isArray(value)) {
		const items = value.map((item) => convertValue(item, documents, unresolved));
		return items.some((item, index) => item !== value[index]) ? items : value;
	}

	return typeof value === 'object' && value !== null
		? convertObject(value, documents, unresolved)
		: value;
}

/**
 * Converts every link of a document.
 *
 * @param document - The document.
 * @param documents - The documents a link can lead to.
 * @returns The changed fields and the addresses left as they are.
 */
export function convertLinks(
	document: Record<string, unknown>,
	documents: readonly LinkTarget[],
): Conversion {
	const unresolved: string[] = [];
	const changes: Record<string, unknown> = {};
	for (const [key, value] of Object.entries(document)) {
		const converted = convertValue(value, documents, unresolved);
		if (converted !== value) {
			changes[key] = converted;
		}
	}

	return { changes, unresolved };
}
