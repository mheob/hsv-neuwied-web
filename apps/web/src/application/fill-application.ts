/* Writes the entries onto the application form of the club. It needs no browser, so a server can use
   it too. */
import fontkit from '@cantoo/fontkit';
import { PDFDocument, type PDFFont, type PDFPage, rgb } from '@cantoo/pdf-lib';

import { defaultLocale } from '#/i18n/config.ts';
import { useTranslations } from '#/i18n/utils.ts';

import { entryNow, formatDate } from './dates.ts';
import {
	departments,
	type Entries,
	genders,
	getChoice,
	getFilledRelatives,
	getQuestions,
	type Questions,
	relativeNumbers,
	statuses,
} from './entries.ts';
import { formatIban, normalizeIban } from './iban.ts';
import { type FontName, getFontName } from './letters.ts';
import {
	type BoxPosition,
	type FormKind,
	formPositions,
	type FormPositions,
	type LinePosition,
	passPositions,
} from './pdf-positions.ts';

/** The files the PDF is made of. */
export interface ApplicationFiles {
	fonts: Record<FontName, Uint8Array>;
	form: Uint8Array;
}

interface Pen {
	/** Puts a cross into a box if the condition holds. */
	tick: (box: BoxPosition, isTicked: boolean) => void;
	/** Writes onto a line. A long text gets smaller until it fits. */
	write: (line: LinePosition, text: string | undefined) => void;
	writeIban: (iban: string, row: FormPositions['account']['iban']) => void;
}

// The forms are German, whatever the language of the page.
const t = useTranslations(defaultLocale);

const ink = rgb(0.04, 0.1, 0.25);
const white = rgb(1, 1, 1);
const textSize = 10;
const ibanSize = 11;
const ibanCells = 22;
const crossRadius = 3.1;
/** From the line up to the text. */
const lineGap = 4;
const ibanGap = 9;

/**
 * Tells which form an application needs.
 *
 * @param entries - The entries.
 * @returns The kind of form.
 */
export function getFormKind({ department }: Entries): FormKind {
	return department === 'football' ? 'football' : 'general';
}

function splitByFont(text: string): { fontName: FontName; text: string }[] {
	const parts: { fontName: FontName; text: string }[] = [];
	for (const character of text) {
		const fontName = getFontName(character);
		if (fontName === undefined) {
			throw new Error('The application contains a character that the font does not know');
		}
		const last = parts.at(-1);
		if (last?.fontName === fontName) {
			last.text += character;
		} else {
			parts.push({ fontName, text: character });
		}
	}
	return parts;
}

async function createPen(pdf: PDFDocument, files: ApplicationFiles): Promise<Pen> {
	pdf.registerFontkit(fontkit);
	const embed = async (name: FontName): Promise<PDFFont> =>
		pdf.embedFont(files.fonts[name], { subset: true });
	const fonts: Record<FontName, PDFFont> = {
		latin: await embed('latin'),
		'latin-ext': await embed('latin-ext'),
		vietnamese: await embed('vietnamese'),
	};
	const pages = pdf.getPages();

	function getPage(index: number): PDFPage {
		const page = pages[index];
		if (page === undefined) {
			throw new Error(`The application form has no page ${index + 1}`);
		}
		return page;
	}

	function getWidth(text: string, size: number): number {
		let width = 0;
		for (const part of splitByFont(text)) {
			width += fonts[part.fontName].widthOfTextAtSize(part.text, size);
		}
		return width;
	}

	function draw(page: PDFPage, text: string, at: { size: number; x: number; y: number }): void {
		let { x } = at;
		for (const part of splitByFont(text)) {
			const font = fonts[part.fontName];
			page.drawText(part.text, { color: ink, font, size: at.size, x, y: page.getHeight() - at.y });
			x += font.widthOfTextAtSize(part.text, at.size);
		}
	}

	return {
		tick({ page: index, x, y }, isTicked) {
			if (!isTicked) {
				return;
			}
			const page = getPage(index);
			const middle = page.getHeight() - y;
			for (const direction of [1, -1]) {
				page.drawLine({
					color: ink,
					end: { x: x + crossRadius, y: middle + crossRadius * direction },
					start: { x: x - crossRadius, y: middle - crossRadius * direction },
					thickness: 1.4,
				});
			}
		},
		write({ bottom, page, width, x }, text) {
			if (text === undefined || text === '') {
				return;
			}
			const size = Math.min(textSize, (textSize * width) / getWidth(text, textSize));
			draw(getPage(page), text, { size, x, y: bottom - lineGap });
		},
		writeIban(iban, { bottom, height, page: index, width, x }) {
			const page = getPage(index);
			const y = bottom - ibanGap;
			if (!iban.startsWith('DE')) {
				// The printed boxes only fit a German IBAN.
				page.drawRectangle({
					color: white,
					height: height - 1,
					width: width - 1,
					x: x + 0.5,
					y: page.getHeight() - bottom + 0.5,
				});
				draw(page, formatIban(iban), { size: ibanSize, x: x + 6, y });
				return;
			}
			const cell = width / ibanCells;
			for (const [position, character] of Array.from(iban).entries()) {
				if (position > 1) {
					const indent = (cell - getWidth(character, ibanSize)) / 2;
					draw(page, character, { size: ibanSize, x: x + position * cell + indent, y });
				}
			}
		},
	};
}

function getMemberName({ firstName, lastName }: Entries): string {
	return `${lastName}, ${firstName}`;
}

function writeMembership(pen: Pen, entries: Entries, isMinor: boolean): void {
	const { membership } = formPositions.general;
	const gender = getChoice(genders, entries.gender);
	pen.write(membership.lastName, entries.lastName);
	pen.write(membership.firstName, entries.firstName);
	pen.write(membership.birthDate, formatDate(entries.birthDate ?? ''));
	pen.write(
		membership.entryMonth,
		entries.entryMonth === entryNow
			? t('application.member.entryNow')
			: formatDate(entries.entryMonth ?? ''),
	);
	pen.write(membership.gender, gender === undefined ? '' : t(`application.genders.${gender}`));
	pen.write(membership.street, entries.street);
	pen.write(membership.city, `${entries.postalCode} ${entries.city}`);
	pen.write(membership.email, entries.email);
	pen.write(membership.phone, entries.phone);
	// „Fußball“ is ticked on its form already.
	pen.tick(membership.toddlers, entries.department === 'toddlers');
	pen.tick(membership.dance, entries.department === 'dance');
	pen.tick(membership.active, entries.status === 'active');
	pen.tick(membership.passive, entries.status === 'passive');
	pen.tick(membership.single, entries.kind === 'single');
	pen.tick(membership.family, entries.kind === 'family');
	if (isMinor) {
		pen.write(membership.guardian1Name, entries.guardian1Name);
		pen.write(membership.guardian2Name, entries.guardian2Name);
	}
}

function writeFamily(
	pen: Pen,
	entries: Entries,
	{ discountStudent, discountVoucher, relatives }: FormPositions,
	{ asksDiscountStudent, asksRelatives }: Questions,
): void {
	pen.tick(discountStudent, asksDiscountStudent && entries.discountStudent !== undefined);
	pen.tick(discountVoucher, entries.discountVoucher !== undefined);
	if (!asksRelatives) {
		return;
	}
	// Somebody may have removed a person in the middle, so the rows on paper move up.
	for (const [index, number] of getFilledRelatives(entries).entries()) {
		const row = relatives[index];
		if (row === undefined) {
			return;
		}
		const name = entries[`relative${number}Name`] ?? '';
		const birthDate = entries[`relative${number}BirthDate`] ?? '';
		const department = getChoice(departments, entries[`relative${number}Department`]);
		const status = getChoice(statuses, entries[`relative${number}Status`]);
		pen.write(
			row.name,
			entries[`relative${number}IsMember`] === undefined
				? name
				: `${name} (${t('application.pdf.isMember')})`,
		);
		pen.write(row.birthDate, birthDate === '' ? '' : formatDate(birthDate));
		pen.write(
			row.department,
			department === undefined ? '' : t(`application.departments.${department}`),
		);
		pen.write(row.status, status === undefined ? '' : t(`application.statuses.${status}`));
	}
}

function writeTransfer(pen: Pen, entries: Entries, { asksDeregistrationDate }: Questions): void {
	const { deregisters, deregistersFrom, lastMatch = '' } = entries;
	pen.write(passPositions.formerClub, entries.formerClub);
	pen.write(passPositions.formerAssociation, entries.formerAssociation);
	pen.write(passPositions.lastMatch, lastMatch === '' ? '' : formatDate(lastMatch));
	pen.write(passPositions.suspension, entries.suspension);
	pen.tick(passPositions.deregistersYes, deregisters === 'yes');
	pen.tick(passPositions.deregistersNo, deregisters === 'no');
	if (asksDeregistrationDate) {
		pen.tick(passPositions.deregistersFromNow, deregistersFrom === 'now');
		pen.tick(passPositions.deregistersFromJune, deregistersFrom === 'june');
		pen.tick(passPositions.deregistersFromJanuary, deregistersFrom === 'january');
	}
}

function writePass(pen: Pen, entries: Entries, questions: Questions): void {
	pen.write(passPositions.name, getMemberName(entries));
	pen.write(passPositions.birthDate, formatDate(entries.birthDate ?? ''));
	if (!questions.asksPassDetails) {
		pen.write(passPositions.notNeeded, t('application.pdf.noPass'));
		return;
	}
	pen.write(passPositions.birthPlace, entries.birthPlace);
	pen.write(passPositions.nationality, entries.nationality);
	pen.write(passPositions.formerResidence, entries.formerResidence);
	pen.tick(passPositions.first, entries.passKind === 'first');
	pen.tick(passPositions.transfer, entries.passKind === 'transfer');
	pen.tick(passPositions.photoByClub, entries.passPhotoByClub !== undefined);
	pen.tick(passPositions.photoOwn, entries.passPhotoOwn !== undefined);
	pen.tick(passPositions.photoPublic, entries.passPhotoPublic !== undefined);
	pen.tick(passPositions.namePublic, questions.isUnder16 && entries.passNamePublic !== undefined);
	if (questions.asksTransfer) {
		writeTransfer(pen, entries, questions);
	}
}

function writeAccount(
	pen: Pen,
	entries: Entries,
	{ account }: FormPositions,
	{ asksAccount, asksHolderAddress, asksRelatives }: Questions,
): void {
	const relatives = asksRelatives
		? relativeNumbers.map((number) => entries[`relative${number}Name`] ?? '')
		: [];
	const members = [getMemberName(entries), ...relatives].filter((name) => name !== '');
	pen.write(account.members, members.join('; '));
	if (!asksAccount) {
		pen.write(account.holder, t('application.pdf.noAccount'));
		return;
	}
	pen.write(account.holder, entries.holder);
	pen.write(account.street, asksHolderAddress ? entries.holderStreet : entries.street);
	pen.write(
		account.city,
		asksHolderAddress
			? `${entries.holderPostalCode} ${entries.holderCity}`
			: `${entries.postalCode} ${entries.city}`,
	);
	pen.write(account.bank, entries.bank);
	pen.writeIban(normalizeIban(entries.iban ?? ''), account.iban);
}

function writeConsents(
	pen: Pen,
	entries: Entries,
	{ consents }: FormPositions,
	isMinor: boolean,
): void {
	pen.write(consents.name, getMemberName(entries));
	pen.write(consents.birthDate, formatDate(entries.birthDate ?? ''));
	pen.tick(consents.portraits, entries.consentPortraits !== undefined);
	pen.tick(consents.advertising, entries.consentAdvertising !== undefined);
	pen.tick(consents.childInFocus, isMinor && entries.consentChildInFocus !== undefined);
	pen.tick(consents.childName, isMinor && entries.consentChildName !== undefined);
}

/**
 * Creates the filled-in application. Place, date and signatures stay empty, they are added by hand.
 *
 * @param entries - The entries, without errors according to `checkEntries`.
 * @param files - The form for the kind of application and the fonts.
 * @param today - The current day.
 * @returns The PDF.
 * @throws {Error} When the form is not the one the positions were made for.
 */
export async function fillApplication(
	entries: Entries,
	files: ApplicationFiles,
	today: string,
): Promise<Uint8Array> {
	const kind = getFormKind(entries);
	const positions = formPositions[kind];
	const questions = getQuestions(entries, today);
	const pdf = await PDFDocument.load(files.form);
	if (pdf.getPageCount() !== positions.pageCount) {
		throw new Error(`The form „${kind}“ needs ${positions.pageCount} pages`);
	}

	const pen = await createPen(pdf, files);
	writeMembership(pen, entries, questions.isMinor);
	writeFamily(pen, entries, positions, questions);
	if (kind === 'football') {
		writePass(pen, entries, questions);
	}
	writeAccount(pen, entries, positions, questions);
	writeConsents(pen, entries, positions, questions.isMinor);

	return pdf.save();
}
