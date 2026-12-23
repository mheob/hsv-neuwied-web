export type ButtonVariant = 'filled' | 'outline';

const BASE =
	'button-label inline-flex min-h-13 cursor-pointer items-center justify-center border-2 px-6 py-3 text-center no-underline transition-colors motion-safe:not-disabled:active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60';

const VARIANTS: Record<ButtonVariant, string> = {
	filled:
		'border-primary bg-primary text-primary-foreground not-disabled:hover:border-primary-hover not-disabled:hover:bg-primary-hover not-disabled:focus-visible:border-primary-hover not-disabled:focus-visible:bg-primary-hover',
	outline:
		'border-primary text-heading not-disabled:hover:bg-selected not-disabled:focus-visible:bg-selected',
};

/**
 * The look of a button. The buttons of the forms (React) and the links that look like one (Astro)
 * share it.
 *
 * @param variant - `filled` for the main action, `outline` for the one next to it.
 * @returns The class names.
 */
export function getButtonClasses(variant: ButtonVariant): string {
	return `${BASE} ${VARIANTS[variant]}`;
}
