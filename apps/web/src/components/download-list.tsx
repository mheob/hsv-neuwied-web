import { TextLink } from '@hsv-web/ui';

import type { Locale } from '../i18n/config.ts';
import { localize } from '../sanity/localize.ts';
import type { TextPagesQueryResult } from '../sanity/types.generated.ts';

export interface DownloadListProps {
	downloads: TextPagesQueryResult[number]['downloads'];
	locale: Locale;
}

/**
 * The files of a page, each with a short explanation.
 *
 * @param props - The component props.
 * @param props.downloads - The downloads from Sanity.
 * @param props.locale - The locale of the current page.
 * @returns The rendered list, or nothing without downloads.
 */
export function DownloadList({ downloads, locale }: Readonly<DownloadListProps>) {
	if (downloads === null || downloads.length === 0) {
		return null;
	}

	return (
		<ul className="flex flex-col gap-4">
			{downloads.map(({ description, id, title, url }) =>
				url === null ? null : (
					<li key={id}>
						<TextLink href={url}>{localize(title, locale)}</TextLink>
						<p className="text-foreground-soft">{localize(description, locale)}</p>
					</li>
				),
			)}
		</ul>
	);
}
