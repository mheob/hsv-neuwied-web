/* The protected SharePoint area for the applications. Each application is a folder of its own at the
   top of the library, so everything that belongs to it is deleted together. */
import {
	callGraph,
	getAccessToken,
	getProperty,
	type GraphEnvironment,
	graphSettingNames,
	type GraphSettings,
	graphUrl,
} from './microsoft-graph.ts';

export interface StoreEnvironment extends GraphEnvironment {
	/** ID of the document library that holds nothing but applications. */
	M365_APPLICATIONS_DRIVE?: string | undefined;
}

export type StoredFileType = 'image/jpeg' | 'application/pdf';

export interface StoredFile {
	content: Blob;
	type: StoredFileType;
}

export interface StoredApplication {
	/** The signed application: one file, or a photo of each page. */
	files: readonly StoredFile[];
	firstName: string;
	lastName: string;
	/** The passport photo for the player pass. */
	photo?: StoredFile | undefined;
}

/** Where an application ended up, as far as Microsoft names it. */
export interface StoredPlace {
	folderId: string | undefined;
	/** The address of the library. The one of the folder would contain the name of the member. */
	libraryUrl: string | undefined;
}

type Settings = GraphSettings & { M365_APPLICATIONS_DRIVE: string };

const settingNames = [...graphSettingNames, 'M365_APPLICATIONS_DRIVE'] as const;

/** How long an application stays, decided in #36 and promised in the privacy policy. */
export const retentionInDays = 90;

/** A run of the Worker may only send 50 requests. The next run deletes the rest. */
const maxDeletions = 40;

const applicationName = 'Mitgliedsantrag';
const photoName = 'Passbild';
const extensions: Record<StoredFileType, string> = {
	'application/pdf': 'pdf',
	'image/jpeg': 'jpg',
};
const maxNameLength = 80;
const millisecondsPerDay = 86_400_000;

function getMissingSettings(environment: StoreEnvironment): string[] {
	return settingNames.filter((name) => (environment[name] ?? '') === '');
}

function hasSettings(environment: StoreEnvironment): environment is Settings {
	return getMissingSettings(environment).length === 0;
}

function requireSettings(environment: StoreEnvironment): Settings {
	if (!hasSettings(environment)) {
		throw new Error(
			`Settings for the applications are missing: ${getMissingSettings(environment).join(', ')}`,
		);
	}
	return environment;
}

function getDriveUrl({ M365_APPLICATIONS_DRIVE: drive }: Settings): string {
	return `${graphUrl}/drives/${encodeURIComponent(drive)}`;
}

// Keeps what SharePoint accepts in the name of a folder: letters, digits and a few signs.
function cleanName(name: string): string {
	return name
		.normalize('NFC')
		.replaceAll("'", '’')
		.replaceAll(/[^\p{L}\p{M}\p{N} ’-]+/gu, ' ')
		.replaceAll(/\s+/gu, ' ')
		.slice(0, maxNameLength)
		.trim();
}

/**
 * Names the folder of an application: day and time in Neuwied, the name of the member and a few
 * random characters, so two applications never share a folder.
 *
 * @param application - Whose application it is
 * @param now - When it was received
 * @returns The name, e.g. `2027-01-31 18-05 Mustermann, Erika (1a2b3c4d)`
 */
export function getFolderName(
	{ firstName, lastName }: Pick<StoredApplication, 'firstName' | 'lastName'>,
	now: Date,
): string {
	// Swedish dates look like `2027-01-31 18:05`, so the folders sort by time.
	const received = new Intl.DateTimeFormat('sv-SE', {
		dateStyle: 'short',
		timeStyle: 'short',
		timeZone: 'Europe/Berlin',
	})
		.format(now)
		.replace(':', '-');

	return `${received} ${cleanName(lastName)}, ${cleanName(firstName)} (${crypto.randomUUID().slice(0, 8)})`;
}

async function deleteForGood(accessToken: string, driveUrl: string, id: string): Promise<void> {
	await callGraph(accessToken, `${driveUrl}/items/${encodeURIComponent(id)}/permanentDelete`, {
		action: 'deleting',
		method: 'POST',
	});
}

function getNamedFiles({ files, photo }: StoredApplication): (StoredFile & { name: string })[] {
	const pages = files.map((file, index) => ({
		...file,
		name: `${applicationName}${files.length > 1 ? ` ${index + 1}` : ''}.${extensions[file.type]}`,
	}));

	return photo === undefined
		? pages
		: [...pages, { ...photo, name: `${photoName}.${extensions[photo.type]}` }];
}

function readPlace(item: unknown): StoredPlace {
	const id = getProperty(getProperty(item, 'parentReference'), 'id');
	const url = getProperty(item, 'webUrl');

	return {
		folderId: typeof id === 'string' ? id : undefined,
		// The file is two levels below the library.
		libraryUrl: typeof url === 'string' ? url.split('/').slice(0, -2).join('/') : undefined,
	};
}

/**
 * Stores a signed application in the protected SharePoint area. Throws when Microsoft does not
 * accept one of the files, and then removes the others; the message carries nothing an applicant
 * entered.
 *
 * @param environment - The settings of the Worker
 * @param application - The application
 * @param now - When it was received
 * @returns Where it is
 */
export async function storeApplication(
	environment: StoreEnvironment,
	application: StoredApplication,
	now: Date,
): Promise<StoredPlace> {
	const settings = requireSettings(environment);
	const accessToken = await getAccessToken(settings);
	const driveUrl = getDriveUrl(settings);
	const folder = encodeURIComponent(getFolderName(application, now));
	let place: StoredPlace = { folderId: undefined, libraryUrl: undefined };

	try {
		for (const { content, name, type } of getNamedFiles(application)) {
			// SharePoint creates the folder together with its first file.
			// oxlint-disable-next-line no-await-in-loop -- the first file creates the folder
			const response = await callGraph(
				accessToken,
				`${driveUrl}/root:/${folder}/${encodeURIComponent(name)}:/content`,
				{ action: 'storing', body: content, contentType: type, method: 'PUT' },
			);
			// oxlint-disable-next-line no-await-in-loop -- the first file creates the folder
			place = readPlace(await response.json());
		}
	} catch (error) {
		if (place.folderId !== undefined) {
			try {
				await deleteForGood(accessToken, driveUrl, place.folderId);
			} catch {
				// The nightly run deletes it. What matters is why the application was not stored.
			}
		}
		throw error;
	}

	return place;
}

interface StoredFolder {
	id: string;
	/** When the application was received, in milliseconds. */
	time: number;
}

function readFolder(item: unknown): StoredFolder {
	const id = getProperty(item, 'id');
	const created = getProperty(item, 'createdDateTime');
	const time = typeof created === 'string' ? Date.parse(created) : Number.NaN;
	if (typeof id !== 'string' || Number.isNaN(time)) {
		throw new TypeError('Microsoft 365 listing failed: an entry has no id or no date');
	}
	return { id, time };
}

async function listFolders(accessToken: string, driveUrl: string): Promise<StoredFolder[]> {
	const folders: StoredFolder[] = [];
	let url: unknown = `${driveUrl}/root/children?$select=id,createdDateTime&$top=200`;
	while (typeof url === 'string') {
		// oxlint-disable-next-line no-await-in-loop -- each page names the next one
		const response = await callGraph(accessToken, url, { action: 'listing' });
		// oxlint-disable-next-line no-await-in-loop -- each page names the next one
		const page: unknown = await response.json();
		const items = getProperty(page, 'value');
		if (!Array.isArray(items)) {
			throw new TypeError('Microsoft 365 listing failed: the answer has no list');
		}
		folders.push(...items.map((item) => readFolder(item)));
		url = getProperty(page, '@odata.nextLink');
	}
	return folders;
}

/**
 * Deletes everything in the SharePoint area that was received 90 days ago or earlier, past the
 * recycle bin. One entry that cannot be deleted does not stop the others, but the run fails in the
 * end, so it shows up in Cloudflare.
 *
 * @param environment - The settings of the Worker
 * @param now - The current time
 * @returns How many applications were deleted
 */
export async function deleteExpiredApplications(
	environment: StoreEnvironment,
	now: Date,
): Promise<number> {
	const settings = requireSettings(environment);
	const accessToken = await getAccessToken(settings);
	const driveUrl = getDriveUrl(settings);
	const limit = now.getTime() - retentionInDays * millisecondsPerDay;
	const folders = await listFolders(accessToken, driveUrl);
	const expired = folders.filter(({ time }) => time <= limit);
	const errors: string[] = [];

	for (const { id } of expired.slice(0, maxDeletions)) {
		try {
			// oxlint-disable-next-line no-await-in-loop -- SharePoint slows down who asks for much at once
			await deleteForGood(accessToken, driveUrl, id);
		} catch (error) {
			errors.push(error instanceof Error ? error.message : 'Deleting failed');
		}
	}
	if (errors.length > 0) {
		throw new Error(`${errors.length} expired applications are still there. ${errors[0]}`);
	}

	return Math.min(expired.length, maxDeletions);
}

/**
 * Checks the setup in Microsoft 365 with an invented application: stores it, lists the area and
 * deletes the folder again. Throws at the first step that is refused.
 *
 * @param environment - The settings of the Worker
 * @param now - The current time
 */
export async function checkStore(environment: StoreEnvironment, now: Date): Promise<void> {
	const { folderId } = await storeApplication(
		environment,
		{
			files: [{ content: new Blob(['%PDF-1.4\n%%EOF\n']), type: 'application/pdf' }],
			firstName: 'Test',
			lastName: 'Test',
			photo: { content: new Blob(['Test']), type: 'image/jpeg' },
		},
		now,
	);
	if (folderId === undefined) {
		throw new Error('Microsoft 365 storing failed: the answer names no folder');
	}

	const settings = requireSettings(environment);
	const accessToken = await getAccessToken(settings);
	const driveUrl = getDriveUrl(settings);
	try {
		await listFolders(accessToken, driveUrl);
	} finally {
		await deleteForGood(accessToken, driveUrl, folderId);
	}
}
