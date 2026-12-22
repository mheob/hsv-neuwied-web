import { FilterChip, OfferCard } from '@hsv-web/ui';
import { useState } from 'react';

import type { Finder } from '../finder.ts';
import type { Locale } from '../i18n/config.ts';
import { fillText, useTranslations } from '../i18n/utils.ts';
import { ResponsivePhoto } from './responsive-photo.tsx';

export interface OfferFinderProps extends Finder {
	/** The id of the text that names the group of buttons. */
	labelledBy: string;
	locale: Locale;
	/** How wide the photo of a card is shown, as the attribute `sizes`. */
	photoSizes: string;
}

/**
 * Shows the teams and groups that fit an age.
 *
 * @param props - The component props.
 * @param props.ages - The ages to choose from.
 * @param props.initialAge - The age that is selected at first.
 * @param props.labelledBy - The id of the text that names the group of buttons.
 * @param props.locale - The locale of the current page.
 * @param props.offers - All offers with the ages they fit.
 * @param props.photoSizes - How wide the photo of a card is shown.
 * @returns The rendered buttons and cards.
 */
export function OfferFinder({
	ages,
	initialAge,
	labelledBy,
	locale,
	offers,
	photoSizes,
}: Readonly<OfferFinderProps>) {
	const t = useTranslations(locale);
	const [selectedAge, setSelectedAge] = useState(initialAge);
	const results = offers.filter((offer) => offer.ages.includes(selectedAge));

	return (
		<>
			<fieldset aria-labelledby={labelledBy} className="flex flex-wrap gap-2.5">
				{ages.map(({ id, label }) => (
					<FilterChip
						isSelected={id === selectedAge}
						key={id}
						onClick={() => {
							setSelectedAge(id);
						}}
					>
						{label}
					</FilterChip>
				))}
			</fieldset>
			{/* Only the number is read aloud after a click, not every card. */}
			<output className="sr-only">
				{fillText(t('offers.finderResult'), { count: results.length })}
			</output>
			<ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
				{results.map(({ category, description, href, id, linkLabel, photo, title }) => (
					<li className="grid" key={id}>
						<OfferCard
							category={category}
							description={description}
							href={href}
							linkLabel={linkLabel}
							title={title}
							photo={
								photo === undefined ? undefined : (
									<ResponsivePhoto image={photo} sizes={photoSizes} />
								)
							}
						/>
					</li>
				))}
			</ul>
		</>
	);
}
