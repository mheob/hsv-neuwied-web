import { describe, expect, it } from 'vite-plus/test';

import { requireContent } from './require-content.ts';

describe(requireContent, () => {
	it('returns the content', () => {
		expect(requireContent('Text', '„Kopfzeile“')).toBe('Text');
	});

	it('says what is missing and where to add it', () => {
		expect(() => requireContent(null, '„Kopfzeile“')).toThrow(
			/no published content for „Kopfzeile“.*hsv-neuwied\.sanity\.studio/u,
		);
	});
});
