import type { RichTextContent, TextPhoto } from '#/components/types.ts';

export const photo: TextPhoto = {
	alt: { _type: 'localeString', de: 'Der Platz' },
	asset: { _ref: 'image-abc-40x30-jpg', _type: 'reference' },
	credit: 'Erika Muster',
	crop: null,
	hotspot: null,
};

export type TextBlock = Extract<RichTextContent[number], { _type: 'block' }>;

export function block(text: string, options: Partial<TextBlock> = {}): TextBlock {
	return {
		_key: text,
		_type: 'block',
		children: [{ _key: 'a', _type: 'span', marks: [], text }],
		markDefs: null,
		style: 'normal',
		...options,
	};
}
