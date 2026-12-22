import { PartnerCard } from '@hsv-web/ui';

import type { Locale } from '../i18n/config.ts';
import { useTranslations } from '../i18n/utils.ts';
import { localize } from '../sanity/localize.ts';
import { getLogoUrl } from '../sanity/photo.ts';
import type { PartnersQueryResult } from '../sanity/types.generated.ts';

export interface PartnerListProps {
	locale: Locale;
	partners: PartnersQueryResult;
}

/**
 * The partners of the club, the main partners first and larger. The headings of the groups are only
 * read aloud; the size of the cards shows the groups.
 *
 * @param props - The component props.
 * @param props.locale - The locale of the current page.
 * @param props.partners - The partners in their order.
 * @returns The rendered sections, or nothing without partners.
 */
export function PartnerList({ locale, partners }: Readonly<PartnerListProps>) {
	const t = useTranslations(locale);
	if (partners.length === 0) {
		return null;
	}

	const main = partners.filter(({ isMainPartner }) => isMainPartner === true);
	const others = partners.filter(({ isMainPartner }) => isMainPartner !== true);
	const groups = [
		{ isMain: true, list: main, title: t('partners.mainList') },
		{
			isMain: false,
			list: others,
			title: t(main.length === 0 ? 'partners.singleList' : 'partners.otherList'),
		},
	].filter(({ list }) => list.length > 0);

	return (
		<div className="page-container grid gap-10 py-18">
			{groups.map(({ isMain, list, title }) => (
				<section key={title}>
					<h2 className="sr-only">{title}</h2>
					<ul
						className={
							isMain ? 'grid gap-6 md:grid-cols-2' : 'grid gap-6 sm:grid-cols-2 lg:grid-cols-4'
						}
					>
						{list.map(({ _id, description, logo, name, url }) => {
							const src = getLogoUrl(logo);
							return (
								<li className="grid" key={_id}>
									<PartnerCard
										description={localize(description, locale)}
										href={url ?? undefined}
										isMain={isMain}
										logo={src === undefined ? undefined : <img alt="" loading="lazy" src={src} />}
										name={name ?? ''}
									/>
								</li>
							);
						})}
					</ul>
				</section>
			))}
		</div>
	);
}
