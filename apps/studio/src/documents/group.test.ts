import { createSchema, type ObjectSchemaType, type SanityDocument, type SchemaType } from 'sanity';
import { describe, expect, it } from 'vite-plus/test';

import { schemaTypes } from '../schema-types.ts';
import { validateAgeClass, validateGroupPhoto, validateMaxAge } from './group.ts';

function contextWith(fields: Record<string, unknown>): { document: Partial<SanityDocument> } {
	return { document: fields };
}

describe('age class', () => {
	it('requires the age class of a youth team', () => {
		const context = contextWith({ kind: 'youthTeam' });

		expect(validateAgeClass(undefined, context)).toMatch(/Altersklasse/u);
		expect(validateAgeClass('E', context)).toBe(true);
	});

	it.each(['seniorTeam', 'course'])('does not ask a %s for it', (kind) => {
		expect(validateAgeClass(undefined, contextWith({ kind }))).toBe(true);
	});
});

describe('upper age', () => {
	it('rejects an upper age below the lower one', () => {
		expect(validateMaxAge(3, contextWith({ minAge: 4 }))).toMatch(/Mindestalter/u);
	});

	it('accepts an open or matching range', () => {
		expect(validateMaxAge(undefined, contextWith({ minAge: 4 }))).toBe(true);
		expect(validateMaxAge(6, contextWith({}))).toBe(true);
		expect(validateMaxAge(4, contextWith({ minAge: 4 }))).toBe(true);
	});
});

function photoOf(
	size: string,
	crop?: Record<string, number>,
): Parameters<typeof validateGroupPhoto>[0] {
	return { asset: { _ref: `image-abc123-${size}-jpg` }, crop };
}

describe('group photo', () => {
	it.each(['1920x1080', '2560x1440', '1366x768', '4000x2250'])('accepts %s as 16:9', (size) => {
		expect(validateGroupPhoto(photoOf(size))).toBe(true);
	});

	it.each(['4000x3000', '1080x1920', '2000x1000', '1920x1100'])('rejects %s', (size) => {
		expect(validateGroupPhoto(photoOf(size))).toMatch(/16:9/u);
	});

	it('names the current size', () => {
		expect(validateGroupPhoto(photoOf('4000x3000'))).toBe(
			'Das Gruppenfoto braucht das Format 16:9, zum Beispiel 2560 × 1440 Pixel. Dieses Foto hat 4000 × 3000 Pixel.',
		);
	});

	it('accepts another format that the crop turns into 16:9', () => {
		const crop = { bottom: 0.125, left: 0, right: 0, top: 0.125 };

		expect(validateGroupPhoto(photoOf('4000x3000', crop))).toBe(true);
	});

	it('rejects a 16:9 file that the crop turns into another format', () => {
		const crop = { bottom: 0, left: 0.1, right: 0.15, top: 0 };

		expect(validateGroupPhoto(photoOf('1920x1080', crop))).toMatch(
			/Nach dem Zuschnitt sind es 1440 × 1080 Pixel/u,
		);
	});

	it.each([undefined, {}, { asset: {} }])('passes without a photo: %o', (value) => {
		expect(validateGroupPhoto(value)).toBe(true);
	});
});

function fieldsOf(type: SchemaType | undefined): ObjectSchemaType['fields'] {
	return type?.jsonType === 'object' ? type.fields : [];
}

describe('group photo field', () => {
	it('keeps the checks of the photo type next to its own', () => {
		const schema = createSchema({ name: 'default', types: schemaTypes });
		const photoType = fieldsOf(schema.get('group')).find(({ name }) => name === 'photo')?.type;
		const checked = fieldsOf(photoType)
			.filter(({ type }) => type.validation !== undefined)
			.map(({ name }) => name);

		expect(photoType?.validation).toBeDefined();
		expect(checked).toStrictEqual(expect.arrayContaining(['alt', 'people', 'hasConsent']));
	});
});
