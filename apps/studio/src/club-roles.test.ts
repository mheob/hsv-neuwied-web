import { describe, expect, it } from 'vite-plus/test';

import { person } from './documents/person.ts';
import { role } from './documents/role.ts';

const getField = (fields: { name: string }[], name: string): { name: string } | undefined =>
	fields.find((field) => field.name === name);

describe('the roles of the club', () => {
	it('are assigned on the person, any number of them, each once', () => {
		expect(getField(person.fields, 'roles')).toMatchObject({
			of: [{ to: [{ type: 'role' }], type: 'reference' }],
			title: 'Vereinsrollen',
			type: 'array',
		});
	});

	it('only show their holders, they store none', () => {
		expect(getField(role.fields, 'persons')).toBeUndefined();
		expect(getField(role.fields, 'holders')).toMatchObject({
			readOnly: true,
			title: 'Besetzt mit',
		});
	});
});
