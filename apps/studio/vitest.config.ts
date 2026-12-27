import { defineConfig } from 'vite-plus';

export default defineConfig({
	test: {
		coverage: {
			exclude: ['**/*.test.ts', '**/*.config.ts', '**/*.d.ts'],
			// Without `include`, only the files a test happens to import are scored, so an untested
			// file would drop out of the denominator instead of counting as uncovered.
			include: ['migrations/**/*.ts', 'src/**/*.{ts,tsx}'],
			provider: 'v8',
			reporter: ['text', 'lcov'],
			reportsDirectory: './coverage',
		},
		environment: 'node',
		include: ['src/**/*.test.ts'],
	},
});
