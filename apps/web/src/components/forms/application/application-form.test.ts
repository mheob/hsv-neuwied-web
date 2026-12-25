// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { adultEntries, childEntries, without } from '#/application/application.samples.ts';
import type { Entries } from '#/application/entries.ts';

import { ApplicationForm } from './application-form.tsx';

const createApplicationPdf = vi.hoisted(() => vi.fn<() => Promise<Blob>>());

vi.mock(import('#/application/create-application-pdf.ts'), () => ({ createApplicationPdf }));

let container: HTMLDivElement;
let root: Root;

// Runs a step and lets React and the pending promises of the form finish.
async function step(run: () => void): Promise<void> {
	await act(async () => {
		run();
		await vi.dynamicImportSettled();
	});
}

function getFields(name: string): HTMLInputElement[] {
	return [...container.querySelectorAll<HTMLInputElement>(`[name="${name}"]`)];
}

// React only notices a change that goes past its own setter for the value.
function setValue(field: Element, value: string): void {
	const { prototype } = field instanceof HTMLSelectElement ? HTMLSelectElement : HTMLInputElement;
	Object.getOwnPropertyDescriptor(prototype, 'value')?.set?.call(field, value);
	field.dispatchEvent(new Event('change', { bubbles: true }));
	field.dispatchEvent(new Event('input', { bubbles: true }));
}

async function fillIn(entries: Entries): Promise<void> {
	// Some fields only appear after others, so go through the entries until all are there.
	for (let round = 0; round < 5; round += 1) {
		for (const [name, value] of Object.entries(entries)) {
			for (const field of getFields(name)) {
				if (field.type === 'checkbox' || field.type === 'radio') {
					if (!field.checked && (field.type === 'checkbox' || field.value === value)) {
						// oxlint-disable-next-line no-await-in-loop -- one after the other, like a person
						await step(() => {
							field.click();
						});
					}
				} else if (field.value !== value) {
					// oxlint-disable-next-line no-await-in-loop -- one after the other, like a person
					await step(() => {
						setValue(field, value);
					});
				}
			}
		}
	}
}

async function submit(): Promise<void> {
	await step(() => {
		container
			.querySelector('form')
			?.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true }));
	});
}

function getStep(): string | null | undefined {
	return container.querySelector<HTMLElement>('[data-step]:not([hidden])')?.dataset.step;
}

async function submitAll(): Promise<void> {
	let last: string | null | undefined;
	while (last !== getStep()) {
		last = getStep();
		// oxlint-disable-next-line no-await-in-loop -- one step after the other
		await submit();
	}
}

async function sendToCoach(): Promise<void> {
	await step(() => {
		container
			.querySelector('section form')
			?.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true }));
	});
}

async function clickButton(label: string): Promise<void> {
	const button = [...container.querySelectorAll('button')].find(
		({ textContent }) => textContent === label,
	);
	await step(() => {
		button?.click();
	});
}

beforeEach(async () => {
	vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
	vi.useFakeTimers({ now: new Date('2027-01-15T12:00:00Z'), toFake: ['Date'] });
	URL.createObjectURL = () => 'blob:antrag';
	URL.revokeObjectURL = () => {};
	Element.prototype.scrollIntoView = () => {};
	createApplicationPdf.mockReset().mockResolvedValue(new Blob());
	container = document.createElement('div');
	document.body.append(container);
	root = createRoot(container);
	await step(() => {
		root.render(
			createElement(
				ApplicationForm,
				{
					children: 'Hinweis',
					coach: {
						options: [
							{
								department: 'dance',
								id: 'coach-tanz',
								label: 'Danceaerobic',
								years: { oldest: null, youngest: 2011 },
							},
							{
								department: 'football',
								id: 'coach-erste',
								label: 'Erste Mannschaft',
								years: { oldest: null, youngest: 2009 },
							},
						],
						texts: { button: 'An den Trainer', success: 'Unterwegs', title: 'Kein Drucker?' },
					},
					coachNote: 'Mit Bankverbindung',
					locale: 'de',
					result: 'Bitte unterschreiben',
					texts: { button: 'Erstellen', resultTitle: 'Fertig', title: 'Dein Antrag' },
					upload: { href: '/mitglied-werden/hochladen', label: 'Antrag hochladen' },
				},
				'Hinweis',
			),
		);
	});
});

afterEach(async () => {
	await step(() => {
		root.unmount();
	});
	container.remove();
	vi.useRealTimers();
	vi.unstubAllGlobals();
});

describe('the application form in the browser', () => {
	it('starts without any consent', async () => {
		await fillIn({
			birthDate: childEntries.birthDate ?? '',
			department: 'football',
			status: 'active',
			wantsPass: 'yes',
		});
		const checked = [
			...container.querySelectorAll<HTMLInputElement>('[type="checkbox"]:checked'),
		].map(({ name }) => name);

		expect(getFields('consentChildName')).toHaveLength(1);
		expect(getFields('passNamePublic')).toHaveLength(1);
		expect(checked).toStrictEqual(['holderHasSameAddress']);
	});

	it('shows what is missing and focuses the first field', async () => {
		await submit();

		expect(document.activeElement).toBe(getFields('firstName')[0]);
		expect(getFields('firstName')[0]?.getAttribute('aria-invalid')).toBe('true');
		expect(container.querySelector('[role="alert"]')).not.toBeNull();
		expect(createApplicationPdf).not.toHaveBeenCalled();

		await fillIn({ firstName: 'Erika' });

		expect(getFields('firstName')[0]?.getAttribute('aria-invalid')).toBe('false');
	});

	it('asks a guardian to fill in the form for a child', async () => {
		expect(getFields('isGuardian')).toHaveLength(0);

		await fillIn(without(childEntries, 'isGuardian'));
		await submitAll();

		expect(getStep()).toBe('guardians');
		expect(document.activeElement).toBe(getFields('isGuardian')[0]);
		expect(createApplicationPdf).not.toHaveBeenCalled();
	});

	it('offers the PDF and keeps the entries for a correction', async () => {
		const fetchMock = vi.fn();
		vi.stubGlobal('fetch', fetchMock);
		await fillIn(adultEntries);
		await submitAll();

		expect(createApplicationPdf).toHaveBeenCalledWith(
			expect.objectContaining(adultEntries),
			'2027-01-15',
		);
		expect(container.querySelector('a[download]')?.getAttribute('href')).toBe('blob:antrag');
		expect(document.activeElement?.textContent).toBe('Fertig');
		expect(container.querySelector<HTMLElement>('form[aria-labelledby]')?.hidden).toBe(true);
		expect(fetchMock).not.toHaveBeenCalled();

		await clickButton('Angaben ändern');

		expect(container.querySelector<HTMLElement>('form[aria-labelledby]')?.hidden).toBe(false);
		expect(getFields('firstName')[0]?.value).toBe('Erika');
	});

	it('sends the PDF to the coach only when asked', async () => {
		const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ result: 'sent' }));
		vi.stubGlobal('fetch', fetchMock);
		await fillIn(adultEntries);
		await submitAll();

		expect(container.textContent).toContain('Mit Bankverbindung');
		expect(container.querySelector<HTMLSelectElement>('[name="recipient"]')?.value).toBe(
			'coach-tanz',
		);
		expect(fetchMock).not.toHaveBeenCalled();

		await sendToCoach();
		const [url, init] = fetchMock.mock.calls[0] ?? [];
		const body = init?.body;

		expect(url).toBe('/api/application/coach');
		expect(body instanceof FormData ? body.get('recipient') : undefined).toBe('coach-tanz');
		expect(body instanceof FormData ? body.get('application') : undefined).toBeInstanceOf(Blob);
		expect(container.querySelector('output')?.textContent).toBe('Unterwegs');
		expect(container.querySelector('[name="recipient"]')).toBeNull();
	});

	it('asks for the team when none is clear', async () => {
		const fetchMock = vi.fn<typeof fetch>();
		vi.stubGlobal('fetch', fetchMock);
		await fillIn({ ...adultEntries, status: 'passive' });
		await submitAll();
		await sendToCoach();

		expect(fetchMock).not.toHaveBeenCalled();
		expect(document.activeElement?.getAttribute('name')).toBe('recipient');
		expect(document.activeElement?.getAttribute('aria-invalid')).toBe('true');
	});

	it('tells when the mail to the coach fails', async () => {
		vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockRejectedValue(new Error('offline')));
		await fillIn(adultEntries);
		await submitAll();
		await sendToCoach();

		expect(container.querySelector('[role="alert"]')?.textContent).toContain(
			'Das Senden hat leider nicht geklappt',
		);
		expect(container.querySelector('[name="recipient"]')).not.toBeNull();
	});

	it('goes through the steps and back without losing an entry', async () => {
		await fillIn(adultEntries);
		await submit();

		expect(getStep()).toBe('membership');
		expect(document.activeElement?.textContent).toBe('Abteilung und Mitgliedschaft');
		expect(container.textContent).toContain('Schritt 3 von 7');

		await clickButton('Zurück');

		expect(getStep()).toBe('member');
		expect(getFields('firstName')[0]?.value).toBe('Erika');
	});

	it('follows the back button of the browser', async () => {
		await fillIn(adultEntries);
		await submit();
		await submit();

		expect(getStep()).toBe('account');

		await step(() => {
			globalThis.dispatchEvent(
				new PopStateEvent('popstate', { state: { applicationStep: 'membership' } }),
			);
		});

		expect(getStep()).toBe('membership');

		await step(() => {
			globalThis.dispatchEvent(new PopStateEvent('popstate', { state: null }));
		});

		expect(getStep()).toBe('member');
	});

	it('leaves out the account when a voucher pays the fee', async () => {
		await fillIn({ ...without(adultEntries, 'bank', 'holder', 'iban'), discountVoucher: 'on' });
		await submitAll();

		expect(container.querySelector('nav')?.textContent).toContain('Bank (entfällt)');
		expect(createApplicationPdf).toHaveBeenCalledOnce();
	});

	it('writes an IBAN in capital letters and groups of four', async () => {
		await fillIn({ iban: 'de893704004405' });

		expect(getFields('iban')[0]?.value).toBe('DE89 3704 0044 05');
	});

	it('removes a person of the family again', async () => {
		await fillIn({ ...adultEntries, kind: 'family', relative1Name: 'Mustermann, Mia' });
		await submit();

		expect(container.querySelector('[aria-label="Person 1 entfernen"]')).toBeNull();

		await clickButton('Weitere Person hinzufügen');
		await fillIn({ relative2Name: 'Mustermann, Tom' });
		await step(() => {
			container.querySelector<HTMLButtonElement>('[aria-label="Person 1 entfernen"]')?.click();
		});

		expect(getFields('relative1Name')).toHaveLength(0);
		expect(getFields('relative2Name')[0]?.value).toBe('Mustermann, Tom');
		expect(document.activeElement?.textContent).toBe('Weitere Person hinzufügen');
	});

	it('sends new football players of the family to an application of their own', async () => {
		await fillIn({ kind: 'family', relative1Department: 'football' });

		expect(container.textContent).toContain('brauchen einen eigenen Antrag');

		await fillIn({ relative1IsMember: 'on' });

		expect(container.textContent).not.toContain('brauchen einen eigenen Antrag');
	});

	it('asks for the place of birth once somebody is not German', async () => {
		await fillIn({ department: 'football', status: 'active', wantsPass: 'yes' });
		const search = container.querySelector<HTMLInputElement>('[role="combobox"]');

		expect(search?.value).toBe('Deutschland');
		expect(getFields('birthPlace')[0]?.required).toBe(false);

		await step(() => {
			if (search !== null) {
				setValue(search, 'turk');
			}
		});
		await step(() => {
			search?.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }));
		});

		expect(search?.value).toBe('Türkei');
		expect(getFields('nationality')[0]?.value).toBe('Türkei');
		expect(getFields('birthPlace')[0]?.required).toBe(true);
	});

	it('suggests the association most former clubs belong to', async () => {
		await fillIn({
			department: 'football',
			passKind: 'transfer',
			status: 'active',
			wantsPass: 'yes',
		});

		expect(getFields('formerAssociation')[0]?.value).toBe('Rheinland');
	});

	it('names the bank of a German IBAN', async () => {
		await fillIn(without(adultEntries, 'bank', 'iban'));
		await submitAll();

		expect(getStep()).toBe('account');
		expect(getFields('bank')[0]?.getAttribute('aria-invalid')).toBe('true');

		await fillIn({ iban: 'DE89 3704 0044 0532 0130 00' });

		expect(getFields('bank')[0]).toMatchObject({ readOnly: true, value: 'Commerzbank' });
		expect(getFields('bank')[0]?.getAttribute('aria-invalid')).toBe('false');
	});

	it('fills in the place of a postal code and never replaces a typed one', async () => {
		await fillIn({ postalCode: '56564' });

		expect(getFields('city')[0]?.value).toBe('Neuwied');

		await fillIn({ city: 'Neuwied-Engers' });
		await fillIn({ postalCode: '56073' });

		expect(getFields('city')[0]?.value).toBe('Neuwied-Engers');
	});

	it('offers the places when a postal code has several', async () => {
		await fillIn({ postalCode: '56581' });

		expect(getFields('city')[0]?.value).toBe('');
		expect(
			[...container.querySelectorAll('datalist option')].map(({ textContent }) => textContent),
		).toStrictEqual(['Ehlscheid', 'Kurtscheid', 'Melsbach']);
	});

	it('leaves the bank of an account abroad to the visitor', async () => {
		await fillIn({ bank: 'Banque Exemple', iban: 'FR14 2004 1010 0505 0001 3M02 606' });

		expect(getFields('bank')[0]).toMatchObject({ readOnly: false, value: 'Banque Exemple' });
	});

	it('points out a wrong IBAN as soon as somebody leaves the field', async () => {
		await fillIn({ iban: 'DE89 3704 0044 0532 0130 01' });

		expect(getFields('iban')[0]?.getAttribute('aria-invalid')).toBe('false');

		await step(() => {
			getFields('iban')[0]?.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
		});

		expect(getFields('iban')[0]?.getAttribute('aria-invalid')).toBe('true');

		await fillIn({ iban: 'DE89 3704 0044 0532 0130 00' });

		expect(getFields('iban')[0]?.getAttribute('aria-invalid')).toBe('false');
	});

	it('keeps the finished application in the browser and leads to the upload', async () => {
		const fetchMock = vi.fn<typeof fetch>().mockRejectedValue(new TypeError('offline'));
		vi.stubGlobal('fetch', fetchMock);
		await fillIn(adultEntries);
		await submitAll();

		const link = container.querySelector('a[href="/mitglied-werden/hochladen"]');

		expect(link?.textContent).toBe('Antrag hochladen');
		expect(fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST')).toStrictEqual([]);
	});

	it('says when the PDF could not be created', async () => {
		createApplicationPdf.mockRejectedValue(new Error('offline'));
		await fillIn(adultEntries);
		await submitAll();

		expect(container.querySelector('[role="alert"]')?.textContent).toContain('nicht erstellen');
	});
});
