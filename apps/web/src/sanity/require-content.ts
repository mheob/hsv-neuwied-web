/**
 * Stops the build when content is missing that no page works without.
 *
 * @param content - The content from Sanity.
 * @param place - Where editors find it in the Studio.
 * @returns The content.
 * @throws {Error} When the content is missing.
 */
export function requireContent<T>(content: T, place: string): NonNullable<T> {
	if (content === null || content === undefined) {
		throw new Error(
			`Sanity has no published content for ${place}. Fill it in and publish it in the Studio (https://hsv-neuwied.sanity.studio), then build again.`,
		);
	}

	return content;
}
