import { defineQuery } from 'groq';

// `page` is empty when the page is not published.
const linkFields = `
	_key,
	anchor,
	kind,
	label,
	page->{ "id": _id, "slug": slug.current, "type": _type },
	url
`;

const heroFields = `
	buttons[]{ ${linkFields} },
	eyebrow,
	lead,
	photo{ alt, asset, crop, hotspot },
	title
`;

/** The header and the footer of every page. */
export const frameQuery = defineQuery(`{
	"footer": *[_type == "footer" && _id == "footer"][0]{
		claim,
		columns[]{ _key, links[]{ ${linkFields} }, title },
		copyright
	},
	"navigation": *[_type == "navigation" && _id == "navigation"][0]{
		button{ ${linkFields} },
		mainMenu[]{ ${linkFields} }
	}
}`);

export const homePageQuery = defineQuery(`
	*[_type == "homePage" && _id == "homePage"][0]{ hero{ ${heroFields} }, teaser }
`);

/**
 * The blocks of one language of a `localeRichText`, for `RichText`: `de[]{ ${richTextFields} }`. A
 * photo between paragraphs needs the same fields as any other photo.
 */
export const richTextFields = `
	...,
	_type == "photo" => { alt, asset, credit, crop, hotspot }
`;

/** Every published page that mostly consists of text, each with an address of its own. */
export const textPagesQuery = defineQuery(`
	*[_type == "page" && defined(slug.current)]{
		body{ de[]{ ${richTextFields} }, en[]{ ${richTextFields} } },
		downloads[]->{ "id": _id, description, title, "url": file.asset->url },
		photo{ alt, asset, credit, crop, hotspot },
		questions[]{ _key, answer{ de[]{ ${richTextFields} }, en[]{ ${richTextFields} } }, question },
		"slug": slug.current,
		teaser,
		title
	}
`);
