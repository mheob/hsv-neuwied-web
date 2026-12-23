import condensed600 from '@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2?url';
import condensed700Italic from '@fontsource/barlow-condensed/files/barlow-condensed-latin-700-italic.woff2?url';
import condensed700 from '@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2?url';
import condensed800Italic from '@fontsource/barlow-condensed/files/barlow-condensed-latin-800-italic.woff2?url';
/* The font files that text above the fold needs on nearly every page. A page preloads them, so they
   are there for the first paint and the text does not move when they replace the fallback. Only the
   Latin files: the other ones load for names that need them. */
import barlow400 from '@fontsource/barlow/files/barlow-latin-400-normal.woff2?url';
import barlow500 from '@fontsource/barlow/files/barlow-latin-500-normal.woff2?url';

export const fontPreloads: readonly string[] = [
	barlow400,
	barlow500,
	condensed600,
	condensed700,
	condensed700Italic,
	condensed800Italic,
];
