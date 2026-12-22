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
