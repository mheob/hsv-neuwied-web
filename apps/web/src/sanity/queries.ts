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

const photoFields = 'alt, asset, crop, hotspot';

const heroFields = `
	buttons[]{ ${linkFields} },
	eyebrow,
	lead,
	photo{ ${photoFields} },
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
	*[_type == "homePage" && _id == "homePage"][0]{
		gallery{ photos[]{ _key, alt, asset, credit, crop, hotspot }, title },
		hero{ ${heroFields} },
		membership{ buttons[]{ ${linkFields} }, lead, photo{ ${photoFields} }, steps, title },
		news{
			links[]{ ${linkFields} },
			socialEyebrow,
			socialLead,
			socialLinks[]{ ${linkFields} },
			socialTitle,
			title
		},
		offers{
			ages[]{ _key, isPreselected, label, maxAge, minAge },
			lead,
			links[]{ ${linkFields} },
			noMatch,
			title
		},
		partners{ links[]{ ${linkFields} }, title },
		search,
		teaser
	}
`);

/**
 * The blocks of one language of a `localeRichText`, for `RichText`: `de[]{ ${richTextFields} }`. A
 * photo between paragraphs needs the same fields as any other photo, a link the address of its page.
 */
export const richTextFields = `
	...,
	_type == "block" => {
		markDefs[]{ ..., page->{ "id": _id, "slug": slug.current, "type": _type } }
	},
	_type == "photo" => { alt, asset, credit, crop, hotspot }
`;

/** Every published page that mostly consists of text, each with an address of its own. */
export const textPagesQuery = defineQuery(`
	*[_type == "page" && defined(slug.current)]{
		body{ de[]{ ${richTextFields} }, en[]{ ${richTextFields} } },
		downloads[]->{ "id": _id, description, title, "url": file.asset->url },
		eyebrow,
		photo{ alt, asset, credit, crop, hotspot },
		questions[]{ _key, answer{ de[]{ ${richTextFields} }, en[]{ ${richTextFields} } }, question },
		"slug": slug.current,
		search,
		teaser,
		title
	}
`);

const localeRichText = `{ de[]{ ${richTextFields} }, en[]{ ${richTextFields} } }`;

const contactFields = `
	_key,
	function,
	person->{ email, name, photo{ ${photoFields} } }
`;

// Entries without a number come last, as in the lists of the Studio.
const sortOrder = 'order(coalesce(sortOrder, 1000000) asc, title.de asc)';

/** The overview of the offers and all profiles below it. */
export const offersQuery = defineQuery(`{
	"departments": *[_type == "department" && defined(slug.current)] | ${sortOrder} {
		contacts[]{ ${contactFields} },
		"groups": *[_type == "group" && department._ref == ^._id && defined(slug.current)] | ${sortOrder} {
			ageClass,
			contacts[]{ ${contactFields} },
			description${localeRichText},
			email,
			fixturesUrl,
			"id": _id,
			kind,
			maxAge,
			minAge,
			partnerClubs[]{ _key, name, url },
			photo{ ${photoFields} },
			"slug": slug.current,
			search,
			teaser,
			title,
			trainingNote,
			trainingTimes[]{
				_key,
				endTime,
				note,
				startTime,
				venue->{ city, directions, "id": _id, mapUrl, photo{ ${photoFields} }, postalCode, street, title },
				weekday
			}
		},
		"id": _id,
		photo{ ${photoFields} },
		"slug": slug.current,
		teaser,
		title
	},
	"page": *[_type == "offersPage" && _id == "offersPage"][0]{
		body${localeRichText},
		hero{ ${heroFields} },
		labels,
		profileButton{ ${linkFields} },
		questions[]{ _key, answer${localeRichText}, question },
		search,
		teaser,
		title
	}
}`);

export const trainingPlanPageQuery = defineQuery(`
	*[_type == "sectionPage" && _id == "trainingPlanPage"][0]{
		body${localeRichText},
		downloads[]->{ "id": _id, description, title, "url": file.asset->url },
		hero{ ${heroFields} },
		questions[]{ _key, answer${localeRichText}, question },
		search,
		teaser,
		title
	}
`);

export const partnersPageQuery = defineQuery(`
	*[_type == "sectionPage" && _id == "partnersPage"][0]{
		body${localeRichText},
		downloads[]->{ "id": _id, description, title, "url": file.asset->url },
		hero{ ${heroFields} },
		questions[]{ _key, answer${localeRichText}, question },
		search,
		teaser,
		title
	}
`);

/** What a visitor sees at an address without a page. */
export const notFoundPageQuery = defineQuery(`
	*[_type == "notFoundPage" && _id == "notFoundPage"][0]{
		eyebrow,
		lead,
		links[]{ ${linkFields} },
		title
	}
`);

/** The contact page and the texts of every contact form. */
export const contactPageQuery = defineQuery(`
	*[_type == "contactPage" && _id == "contactPage"][0]{
		addressesTitle,
		body${localeRichText},
		club{ city, email, foundingYear, postalCode, postOfficeBox },
		form{ button, privacyNote${localeRichText}, success, title },
		hero{ ${heroFields} },
		questions[]{ _key, answer${localeRichText}, question },
		search,
		teaser,
		title,
		topics[]{ _key, asksBirthYear, email, label }
	}
`);

/** The teams and groups that get a contact form in their profile. */
export const contactGroupsQuery = defineQuery(`
	*[_type == "group" && defined(slug.current) && defined(email) && defined(department->slug.current)]{
		email,
		"id": _id,
		"slug": slug.current,
		title
	}
`);

/** Every partner in the order of the editor; a partner without a number comes last. */
export const partnersQuery = defineQuery(`
	*[_type == "partner"] | order(coalesce(sortOrder, 999999) asc, name asc){
		_id,
		description,
		isMainPartner,
		logo{ asset, crop, hotspot },
		name,
		url
	}
`);

/** The page „Aktuelles“ and all published messages, the newest first. */
export const newsQuery = defineQuery(`{
	"articles": *[_type == "newsArticle" && defined(slug.current) && defined(publishedAt)] | order(publishedAt desc) {
		body{ de[]{ ${richTextFields} }, en[]{ ${richTextFields} } },
		"id": _id,
		photo{ alt, asset, credit, crop, hotspot },
		publishedAt,
		"relatedTo": relatedTo[]->{ "id": _id, title },
		"slug": slug.current,
		search,
		teaser,
		title
	},
	"page": *[_type == "sectionPage" && _id == "newsPage"][0]{
		body{ de[]{ ${richTextFields} }, en[]{ ${richTextFields} } },
		downloads[]->{ "id": _id, description, title, "url": file.asset->url },
		hero{ ${heroFields} },
		questions[]{ _key, answer{ de[]{ ${richTextFields} }, en[]{ ${richTextFields} } }, question },
		search,
		teaser,
		title
	}
}`);

/** The application as a form. */
export const applicationPageQuery = defineQuery(`
	*[_type == "applicationPage" && _id == "applicationPage"][0]{
		form{ button, coach{ button, note${localeRichText}, success, title }, privacyNote${localeRichText}, result${localeRichText}, resultTitle, title, uploadButton{ ${linkFields} } },
		help${localeRichText},
		hero{ ${heroFields} },
		labels,
		questions[]{ _key, answer${localeRichText}, question },
		search,
		teaser,
		title
	}
`);

/** The teams and groups whose coach can print an application. */
export const applicationCoachesQuery = defineQuery(`
	*[_type == "group" && defined(slug.current) && defined(department->slug.current)] | ${sortOrder} {
		ageClass,
		"department": department->slug.current,
		email,
		"id": _id,
		kind,
		maxAge,
		minAge,
		"slug": slug.current,
		title
	}
`);

export const uploadPageQuery = defineQuery(`
	*[_type == "uploadPage" && _id == "uploadPage"][0]{
		form{ button, privacyNote${localeRichText}, success${localeRichText}, successTitle, title },
		help${localeRichText},
		hero{ ${heroFields} },
		labels,
		questions[]{ _key, answer${localeRichText}, question },
		search,
		teaser,
		title
	}
`);

export const membershipPageQuery = defineQuery(`
	*[_type == "membershipPage" && _id == "membershipPage"][0]{
		calculator{ note, text, title },
		downloads[]->{ "id": _id, description, title, "url": file.asset->url },
		fees[]{ _key, interval, kind, label, price },
		feesNote,
		handIn${localeRichText},
		handInButton{ ${linkFields} },
		hero{ ${heroFields} },
		labels,
		online{ button{ ${linkFields} }, text, title },
		questions[]{ _key, answer${localeRichText}, question },
		rules[]->{ "id": _id, description, title, "url": file.asset->url },
		steps,
		search,
		teaser,
		title,
		trial${localeRichText}
	}
`);

/** The page about the club, every ressort and the persons with their assignments. */
export const clubQuery = defineQuery(`{
	"page": *[_type == "clubPage" && _id == "clubPage"][0]{
		body${localeRichText},
		downloads[]->{ "id": _id, description, title, "url": file.asset->url },
		hero{ ${heroFields} },
		history{
			stations[]{ _key, photo{ alt, asset, credit, crop, hotspot }, text, title, year },
			title
		},
		labels,
		questions[]{ _key, answer${localeRichText}, question },
		search,
		teaser,
		title
	},
	"ressorts": *[_type == "ressort"] | ${sortOrder} {
		area,
		description,
		email,
		"id": _id,
		title
	},
	"members": *[_type == "person" && count(assignments) > 0] | order(name asc){
		"assignments": assignments[]{
			"activity": activity->{ sortOrder, title },
			"key": _key,
			note,
			"ressortId": ressort._ref
		},
		email,
		"id": _id,
		name,
		photo{ ${photoFields} }
	}
}`);

/** When the documents behind the pages were last changed, for the sitemap. */
export const lastModifiedQuery = defineQuery(`
	*[_type in ["homePage", "offersPage", "membershipPage", "applicationPage", "uploadPage", "sectionPage", "clubPage", "contactPage",
		"page", "department", "group", "newsArticle", "partner", "ressort", "activity", "person"]]{
		"id": _id,
		"slug": slug.current,
		"type": _type,
		"updatedAt": _updatedAt
	}
`);
