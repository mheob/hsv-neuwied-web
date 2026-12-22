import type { SchemaTypeDefinition } from 'sanity';

import { department } from './documents/department.ts';
import { download } from './documents/download.ts';
import { group } from './documents/group.ts';
import { newsArticle } from './documents/news-article.ts';
import { page } from './documents/page.ts';
import { partner } from './documents/partner.ts';
import { person } from './documents/person.ts';
import { role } from './documents/role.ts';
import { venue } from './documents/venue.ts';
import { contact } from './objects/contact.ts';
import { localeRichText, localeString, localeText } from './objects/locale.ts';
import { photo } from './objects/photo.ts';
import { question } from './objects/question.ts';
import { richText } from './objects/rich-text.ts';
import { trainingTime } from './objects/training-time.ts';

export const documentTypes = [
	department,
	group,
	venue,
	person,
	role,
	newsArticle,
	partner,
	download,
	page,
];

/** The types that can hold photos of children or topics of the board. */
export const reviewedTypes: string[] = documentTypes
	.filter(({ fields }) => fields.some(({ name }) => name === 'review'))
	.map(({ name }) => name);

const objectTypes = [
	localeString,
	localeText,
	localeRichText,
	richText,
	photo,
	trainingTime,
	contact,
	question,
];

export const schemaTypes: SchemaTypeDefinition[] = [...documentTypes, ...objectTypes];
