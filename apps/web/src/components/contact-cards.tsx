import { PersonCard } from '@hsv-web/ui';

import type { Locale } from '../i18n/config.ts';
import type { Group } from '../offers.ts';
import { localize } from '../sanity/localize.ts';
import { renderPhoto } from './photo-image.tsx';

export interface ContactCardsProps {
	contacts: Group['contacts'];
	/** The address of the group, for persons without one of their own. */
	fallbackEmail?: string | null;
	locale: Locale;
}

/**
 * The contact persons of a department, team or group.
 *
 * @param props - The component props.
 * @param props.contacts - The contacts from Sanity.
 * @param props.fallbackEmail - The address for persons without one.
 * @param props.locale - The locale of the current page.
 * @returns The rendered cards.
 */
export function ContactCards({
	contacts,
	fallbackEmail = null,
	locale,
}: Readonly<ContactCardsProps>) {
	return (contacts ?? []).map(({ _key, function: role, person }) => {
		if (typeof person?.name !== 'string') {
			return null;
		}

		return (
			<PersonCard
				key={_key}
				email={person.email ?? fallbackEmail ?? undefined}
				name={person.name}
				photo={renderPhoto(person.photo, locale, { sizes: '5.5rem' })}
				role={localize(role, locale) ?? ''}
			/>
		);
	});
}
