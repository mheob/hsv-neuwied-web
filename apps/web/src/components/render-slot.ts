import type { AstroGlobal } from 'astro';

/**
 * Renders a slot, so a component can tell whether there is anything in it. `Astro.slots.has` is not
 * enough: it also says yes to a slot whose content renders nothing, such as a photo that is not
 * uploaded.
 *
 * @param slots - The slots of the component, `Astro.slots`.
 * @param name - The name of the slot.
 * @returns The HTML for `set:html`, or `undefined` if the slot is empty.
 */
export async function renderSlot(
	slots: AstroGlobal['slots'],
	name: string,
): Promise<string | undefined> {
	const html = slots.has(name) ? await slots.render(name) : '';

	return html.trim() === '' ? undefined : html;
}
