import type { ContactFormGroup, ContactFormTexts } from '#/components/forms/contact-form.tsx';
import { defaultLocale, type Locale } from '#/i18n/config.ts';
import { getOfferPath, getPagePath } from '#/sanity/links.ts';
import { localize } from '#/sanity/localize.ts';
import { requireContent } from '#/sanity/require-content.ts';
import type { ContactGroupsQueryResult, ContactPageQueryResult } from '#/sanity/types.generated.ts';
import type { Recipient } from '#/server/recipients.ts';

import type { Group } from './offers.ts';

export type ContactPage = NonNullable<ContactPageQueryResult>;
type ContactGroup = ContactGroupsQueryResult[number];

/** A topic that visitors can choose on the contact page. */
export interface Topic {
	asksBirthYear: boolean;
	email: string;
	/** Tells the server where the message goes. */
	id: string;
	label: string;
}

const adultAge = 18;

/** Where editors find the page in the Studio. */
export const contactPlace = '„Startseite und Hauptseiten“ → „Kontakt“';

/** The path of the contact page. */
export const contactPath =
	getPagePath({ id: 'contactPage', slug: null, type: 'contactPage' }) ?? '/';

/**
 * Builds the value that tells the server that a message is for a team or group.
 *
 * @param groupId - The id of the group in Sanity.
 * @returns The id of the recipient.
 */
export function getGroupRecipientId(groupId: string): string {
	return `group-${groupId}`;
}

/**
 * Collects the topics of the contact page. An incomplete topic is left out.
 *
 * @param page - The contact page.
 * @param locale - The locale of the current page.
 * @returns The topics in the order of the editor.
 */
export function getTopics(page: ContactPage, locale: Locale): Topic[] {
	return (page.topics ?? []).flatMap(({ _key, asksBirthYear, email, label }) => {
		const text = localize(label, locale);

		return email === null || text === undefined
			? []
			: { asksBirthYear: asksBirthYear === true, email, id: `topic-${_key}`, label: text };
	});
}

/**
 * Collects who gets the messages of the forms. The server only sends to these addresses, so a form
 * cannot be turned into a way to write to anybody else.
 *
 * @param page - The contact page. Without it there are no forms.
 * @param groups - The teams and groups with an address.
 * @returns The recipient for each value of the field `recipient`.
 */
export function getRecipients(
	page: ContactPage | null,
	groups: readonly ContactGroup[],
): Record<string, Recipient> {
	if (page === null) {
		return {};
	}

	const recipients: Record<string, Recipient> = {};
	for (const { email, id, label } of getTopics(page, defaultLocale)) {
		recipients[id] = { email, label, path: contactPath };
	}
	for (const { email, id, slug, title } of groups) {
		recipients[getGroupRecipientId(id)] = {
			email,
			label: localize(title, defaultLocale) ?? slug,
			path: getOfferPath(slug, defaultLocale),
		};
	}

	return recipients;
}

/**
 * Reads the texts that all contact forms share.
 *
 * @param page - The contact page.
 * @param locale - The locale of the current page.
 * @returns The texts.
 * @throws {Error} When a text is missing.
 */
export function getContactFormTexts(page: ContactPage, locale: Locale): ContactFormTexts {
	const place = `${contactPlace} → „Formular“`;
	const { button, success, title } = requireContent(page.form, place);

	return {
		button: requireContent(localize(button, locale), `${place} → „Button“`),
		success: requireContent(localize(success, locale), `${place} → „Bestätigung“`),
		title: requireContent(localize(title, locale), `${place} → „Überschrift“`),
	};
}

/**
 * Tells who gets the messages of the form on a profile.
 *
 * @param group - The team or group.
 * @returns The recipient, or `undefined` if the group has no address.
 */
export function getContactFormGroup(
	group: Pick<Group, 'email' | 'id' | 'kind' | 'maxAge'>,
): ContactFormGroup | undefined {
	const { email, id, kind, maxAge } = group;
	const isForChildren = kind === 'youthTeam' || (maxAge !== null && maxAge < adultAge);

	return email === null ? undefined : { asksBirthYear: isForChildren, id: getGroupRecipientId(id) };
}
