import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import {
	checkStore,
	deleteExpiredApplications,
	getNames,
	storeApplication,
} from './application-store.ts';

const environment = {
	M365_APPLICATIONS_DRIVE: 'b!drive',
	M365_CLIENT_ID: 'client-id',
	M365_CLIENT_SECRET: 'client-secret',
	M365_TENANT: 'hsv-neuwied.de',
};
const drive = 'https://graph.microsoft.com/v1.0/drives/b!drive';
const now = new Date('2027-04-15T02:17:00Z');
const pdf = { content: new Blob(['%PDF-1.7']), type: 'application/pdf' as const };
const jpeg = { content: new Blob(['JPEG']), type: 'image/jpeg' as const };
const application = { files: [pdf], firstName: 'Zoë', lastName: "O'Neil / Şahin" };

const fetchMock = vi.fn<typeof fetch>();

function answer(...responses: Response[]): void {
	for (const response of [Response.json({ access_token: 'token' }), ...responses]) {
		fetchMock.mockResolvedValueOnce(response);
	}
}

function getCalls(): string[] {
	return fetchMock.mock.calls.map(([url, init]) => {
		const request = new Request(url, init);
		return `${request.method} ${request.url}`;
	});
}

beforeEach(() => {
	vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
	vi.unstubAllGlobals();
	fetchMock.mockReset();
});

describe(getNames, () => {
	it('follows the filing policy and the time in Neuwied', () => {
		expect(
			getNames({ files: [pdf], firstName: 'Jörg René', lastName: 'Groß-Müller' }, now),
		).toStrictEqual({
			files: ['2027-04-15_Antrag_Mitgliedschaft-Gross-Mueller-Joerg-Rene.pdf'],
			folder: '2027-04-15_Gross-Mueller-Joerg-Rene_04-17-00',
			photo: '2027-04-15_Foto_Passbild-Gross-Mueller-Joerg-Rene_01.jpg',
		});
	});

	it('never leaves the area', () => {
		const names = getNames({ files: [pdf], firstName: '..', lastName: '../../x:y' }, now);

		expect(names.folder).toBe('2027-04-15_x-y_04-17-00');
		expect(names.files).toStrictEqual(['2027-04-15_Antrag_Mitgliedschaft-x-y.pdf']);
	});
});

describe(storeApplication, () => {
	it('puts the PDF into a folder of its own', async () => {
		const webUrl = 'https://example.sharepoint.com/sites/x/Dokumente/Ordner/Mitgliedsantrag.pdf';
		answer(Response.json({ parentReference: { id: 'folder' }, webUrl }, { status: 201 }));

		await expect(storeApplication(environment, application, now)).resolves.toStrictEqual({
			folderId: 'folder',
			libraryUrl: 'https://example.sharepoint.com/sites/x/Dokumente',
		});

		const [url, init] = fetchMock.mock.calls[1] ?? [];

		expect(decodeURIComponent(typeof url === 'string' ? url : '')).toBe(
			`${drive}/root:/2027-04-15_ONeil-Sahin-Zoe_04-17-00/2027-04-15_Antrag_Mitgliedschaft-ONeil-Sahin-Zoe.pdf:/content?@microsoft.graph.conflictBehavior=fail`,
		);
		expect(init).toMatchObject({ body: pdf.content, method: 'PUT' });
		expect(new Headers(init?.headers).get('authorization')).toBe('Bearer token');
	});

	it('numbers the pages and adds the photo to the same folder', async () => {
		const item = { parentReference: { id: 'folder' } };
		answer(Response.json(item), Response.json(item), Response.json(item));

		await storeApplication(environment, { ...application, files: [jpeg, jpeg], photo: jpeg }, now);

		const paths = getCalls()
			.slice(1)
			.map((call) => decodeURIComponent(call).split('/').at(-2));
		const folders = getCalls()
			.slice(1)
			.map((call) => call.split('/').at(-3));

		expect(paths).toStrictEqual([
			'2027-04-15_Antrag_Mitgliedschaft-ONeil-Sahin-Zoe_01.jpg:',
			'2027-04-15_Antrag_Mitgliedschaft-ONeil-Sahin-Zoe_02.jpg:',
			'2027-04-15_Foto_Passbild-ONeil-Sahin-Zoe_01.jpg:',
		]);
		expect(new Set(folders).size).toBe(1);
	});

	it('removes a folder that is not complete', async () => {
		answer(
			Response.json({ parentReference: { id: 'folder' } }),
			Response.json({ error: { code: 'serviceNotAvailable' } }, { status: 503 }),
			new Response(null, { status: 204 }),
		);

		await expect(
			storeApplication(environment, { ...application, photo: jpeg }, now),
		).rejects.toThrow('storing failed: 503');
		expect(getCalls().at(-1)).toBe(`POST ${drive}/items/folder/permanentDelete`);
	});

	it('names missing settings', async () => {
		await expect(
			storeApplication({ ...environment, M365_APPLICATIONS_DRIVE: '' }, application, now),
		).rejects.toThrow('M365_APPLICATIONS_DRIVE');
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it('reports a refusal without the name of the applicant', async () => {
		answer(Response.json({ error: { code: 'accessDenied', message: 'O’Neil' } }, { status: 403 }));

		await expect(storeApplication(environment, application, now)).rejects.toThrow(
			/^Microsoft 365 storing failed: 403 accessDenied$/u,
		);
	});
});

describe(deleteExpiredApplications, () => {
	it('deletes for good what is 90 days old, on every page of the list', async () => {
		answer(
			Response.json({
				'@odata.nextLink': `${drive}/root/children?$skiptoken=2`,
				value: [
					{ createdDateTime: '2027-01-15T02:17:00Z', id: 'exactly-90-days' },
					{ createdDateTime: '2027-01-15T02:17:01Z', id: 'one-second-less' },
				],
			}),
			Response.json({ value: [{ createdDateTime: '2026-12-01T00:00:00Z', id: 'older' }] }),
			new Response(null, { status: 204 }),
			new Response(null, { status: 204 }),
		);

		await expect(deleteExpiredApplications(environment, now)).resolves.toBe(2);
		expect(getCalls().slice(1)).toStrictEqual([
			`GET ${drive}/root/children?$select=id,createdDateTime&$top=200`,
			`GET ${drive}/root/children?$skiptoken=2`,
			`POST ${drive}/items/exactly-90-days/permanentDelete`,
			`POST ${drive}/items/older/permanentDelete`,
		]);
	});

	it('goes on after a failure and reports it in the end', async () => {
		const createdDateTime = '2026-12-01T00:00:00Z';
		answer(
			Response.json({
				value: [
					{ createdDateTime, id: 'locked' },
					{ createdDateTime, id: 'free' },
				],
			}),
			Response.json({ error: { code: 'resourceLocked' } }, { status: 423 }),
			new Response(null, { status: 204 }),
		);

		await expect(deleteExpiredApplications(environment, now)).rejects.toThrow(
			'1 expired applications are still there. Microsoft 365 deleting failed: 423 resourceLocked',
		);
		expect(getCalls().at(-1)).toContain('/items/free/permanentDelete');
	});

	it('leaves the rest to the next run when there are very many', async () => {
		answer(
			Response.json({
				value: Array.from({ length: 45 }, (_, index) => ({
					createdDateTime: '2026-12-01T00:00:00Z',
					id: String(index),
				})),
			}),
		);
		fetchMock.mockImplementation(async () => new Response(null, { status: 204 }));

		await expect(deleteExpiredApplications(environment, now)).resolves.toBe(40);
	});

	it.each([
		{},
		{ value: [{ id: 'no-date' }] },
		{ value: [{ createdDateTime: '2026-12-01T00:00:00Z' }] },
	])('fails loudly for the unexpected list %o', async (list) => {
		answer(Response.json(list));

		await expect(deleteExpiredApplications(environment, now)).rejects.toThrow('listing failed');
	});

	it('gives the token to nobody but Microsoft Graph', async () => {
		answer(Response.json({ '@odata.nextLink': 'https://example.com/next', value: [] }));

		await expect(deleteExpiredApplications(environment, now)).rejects.toThrow('not one of');
		expect(fetchMock).toHaveBeenCalledTimes(2);
	});
});

describe(checkStore, () => {
	it('deletes only its own folder', async () => {
		const item = { parentReference: { id: 'test-folder' } };
		answer(Response.json(item), Response.json(item));
		answer(
			Response.json({ value: [{ createdDateTime: '2026-12-01T00:00:00Z', id: 'real' }] }),
			new Response(null, { status: 204 }),
		);

		await checkStore(environment, now);

		expect(getCalls().filter((call) => call.includes('permanentDelete'))).toStrictEqual([
			`POST ${drive}/items/test-folder/permanentDelete`,
		]);
	});

	it('fails when Microsoft does not name the folder', async () => {
		answer(Response.json({}), Response.json({}));

		await expect(checkStore(environment, now)).rejects.toThrow('names no folder');
	});
});
