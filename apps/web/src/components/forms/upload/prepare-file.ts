/** Enough to read small print on a photographed page. */
const maxPixels = 2400;
const quality = 0.85;

/**
 * Makes a file ready to be sent. A PDF stays as it is. A photo becomes a smaller JPEG, which also
 * drops what the camera wrote into it, such as the place.
 *
 * @param file - What somebody chose.
 * @returns The file to send, or `undefined` if it is neither a PDF nor a photo the browser can read.
 */
export async function prepareFile(file: File): Promise<Blob | undefined> {
	if ((await file.slice(0, 5).text()) === '%PDF-') {
		return file;
	}

	try {
		// Turns the photo as the camera was held.
		const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
		const scale = Math.min(1, maxPixels / Math.max(image.width, image.height));
		const canvas = document.createElement('canvas');
		canvas.width = Math.round(image.width * scale);
		canvas.height = Math.round(image.height * scale);
		const context = canvas.getContext('2d');
		if (context === null) {
			return undefined;
		}
		// JPEG knows no transparency and would show it in black.
		context.fillStyle = 'white';
		context.fillRect(0, 0, canvas.width, canvas.height);
		context.drawImage(image, 0, 0, canvas.width, canvas.height);
		image.close();

		return await new Promise((resolve) => {
			canvas.toBlob(
				(blob) => {
					resolve(blob ?? undefined);
				},
				'image/jpeg',
				quality,
			);
		});
	} catch {
		return undefined;
	}
}
