import { describe, expect, it } from 'vite-plus/test';

import { getCopyrightName } from './copyright-line.ts';

describe('getCopyrightName', () => {
	it('drops the leading sign', () => {
		expect(getCopyrightName('© Verein e. V.')).toBe('Verein e. V.');
	});

	it('keeps a text without the sign', () => {
		expect(getCopyrightName('Verein e. V.')).toBe('Verein e. V.');
	});
});
