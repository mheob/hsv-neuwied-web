/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

/* Through Astro, so the tests can import and render `.astro` files. */
export default getViteConfig({
	test: {
		coverage: {
			exclude: ['**/*.test.ts', '**/*.config.ts', '**/*.d.ts'],
			// Without `include`, only the files a test happens to import are scored, so an untested
			// file would drop out of the denominator instead of counting as uncovered.
			include: ['src/**/*.{ts,tsx}', 'scripts/lighthouse-summary.ts'],
			provider: 'v8',
			reporter: ['text', 'lcov'],
			reportsDirectory: './coverage',
		},
		environment: 'node',
		include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
	},
});
