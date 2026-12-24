// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { prepareFile } from './prepare-file.ts';

describe(prepareFile, () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it('leaves a PDF as it is', async () => {
		const pdf = new File(['%PDF-1.7'], 'antrag.pdf');

		await expect(prepareFile(pdf)).resolves.toBe(pdf);
	});

	it('makes a photo smaller and turns it into a JPEG', async () => {
		const image = { close: () => {}, height: 4800, width: 3600 };
		const context = { drawImage: vi.fn<() => void>(), fillRect: () => {} };
		const jpeg = new Blob([], { type: 'image/jpeg' });
		vi.stubGlobal('createImageBitmap', async () => image);
		Reflect.set(HTMLCanvasElement.prototype, 'getContext', () => context);
		vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((callback) => {
			callback(jpeg);
		});

		await expect(prepareFile(new File(['Foto'], 'foto.png'))).resolves.toBe(jpeg);
		expect(context.drawImage).toHaveBeenCalledWith(image, 0, 0, 1800, 2400);
	});

	it('refuses what the browser cannot read', async () => {
		vi.stubGlobal('createImageBitmap', async () => {
			throw new Error('no image');
		});

		await expect(prepareFile(new File(['Text'], 'antrag.docx'))).resolves.toBeUndefined();
	});
});
