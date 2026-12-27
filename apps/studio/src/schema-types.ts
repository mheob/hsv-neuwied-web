import type { SchemaTypeDefinition } from 'sanity';

import { activity } from './documents/activity.ts';
import { applicationPage } from './documents/application-page.ts';
import { clubPage } from './documents/club-page.ts';
import { contactPage } from './documents/contact-page.ts';
import { department } from './documents/department.ts';
import { download } from './documents/download.ts';
import { footer } from './documents/footer.ts';
import { group } from './documents/group.ts';
import { homePage } from './documents/home-page.ts';
import { membershipPage } from './documents/membership-page.ts';
import { navigation } from './documents/navigation.ts';
import { newsArticle } from './documents/news-article.ts';
import { notFoundPage } from './documents/not-found-page.ts';
import { offersPage } from './documents/offers-page.ts';
import { page } from './documents/page.ts';
import { partner } from './documents/partner.ts';
import { person } from './documents/person.ts';
import { ressort } from './documents/ressort.ts';
import { sectionPage } from './documents/section-page.ts';
import { uploadPage } from './documents/upload-page.ts';
import { venue } from './documents/venue.ts';
import { objectTypes } from './object-types.ts';

export const documentTypes = [
	department,
	group,
	venue,
	person,
	ressort,
	activity,
	newsArticle,
	partner,
	download,
	page,
	homePage,
	offersPage,
	sectionPage,
	clubPage,
	membershipPage,
	applicationPage,
	uploadPage,
	contactPage,
	notFoundPage,
	navigation,
	footer,
];

/** The types that can hold photos of children or topics of the board. */
export const reviewedTypes: string[] = documentTypes
	.filter(({ fields }) => fields.some(({ name }) => name === 'review'))
	.map(({ name }) => name);

export const schemaTypes: SchemaTypeDefinition[] = [...documentTypes, ...objectTypes];
