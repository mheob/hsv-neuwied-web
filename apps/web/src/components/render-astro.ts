import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import type { AstroComponentFactory } from 'astro/runtime/server/index.js';

/**
 * Renders an Astro component to HTML, for tests. The Container API of Astro is experimental, so only
 * this file uses it.
 *
 * @param component - The default export of the `.astro` file.
 * @param props - The props.
 * @param slots - The HTML for the slots by name; `default` is the one without a name.
 * @returns The HTML.
 */
export async function renderAstro(
	component: AstroComponentFactory,
	props: Record<string, unknown> = {},
	slots: Record<string, string> = {},
): Promise<string> {
	const container = await AstroContainer.create();

	return container.renderToString(component, { props, slots });
}
