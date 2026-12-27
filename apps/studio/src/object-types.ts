import { assignment } from './objects/assignment.ts';
import { contact } from './objects/contact.ts';
import { hero } from './objects/hero.ts';
import { localeRichText, localeString, localeText } from './objects/locale.ts';
import { photo } from './objects/photo.ts';
import { question } from './objects/question.ts';
import { richText } from './objects/rich-text.ts';
import { search } from './objects/search.ts';
import { siteLink } from './objects/site-link.ts';
import { trainingTime } from './objects/training-time.ts';

/** The building blocks the documents share. */
export const objectTypes = [
	localeString,
	localeText,
	localeRichText,
	richText,
	photo,
	trainingTime,
	contact,
	assignment,
	question,
	siteLink,
	hero,
	search,
];
