/* Where the entries belong on the application forms in `assets/application`, in points from the upper
   left corner. The two forms share most of their layout. Replacing a form with a version that looks
   different needs new positions here. */
/* oxlint-disable no-magic-numbers -- every number is a position measured once */

export type FormKind = 'football' | 'general';

/** A line to write on: `bottom` is the line itself. */
export interface LinePosition {
	bottom: number;
	page: number;
	width: number;
	x: number;
}

/** The middle of a box to tick. */
export interface BoxPosition {
	page: number;
	x: number;
	y: number;
}

const column1 = { width: 230, x: 59 };
const column2 = { width: 230, x: 306 };
const fullWidth = { width: 477, x: 59 };

// The boxes are characters: from their lower left corner to the middle of the square.
function getBox(page: number, x: number, bottom: number): BoxPosition {
	return { page, x: x + 4.95, y: bottom - 6.8 };
}

const membership = {
	active: getBox(0, 130.4, 399.2),
	birthDate: { bottom: 244.7, page: 0, width: 133, x: 59 },
	city: { bottom: 277.1, page: 0, ...column2 },
	dance: getBox(0, 275.8, 382.8),
	email: { bottom: 309.5, page: 0, width: 277, x: 59 },
	entryMonth: { bottom: 244.7, page: 0, width: 133, x: 208.3 },
	family: getBox(0, 206.4, 415.6),
	firstName: { bottom: 212.3, page: 0, ...column2 },
	gender: { bottom: 244.7, page: 0, width: 179, x: 357.6 },
	guardian1Name: { bottom: 443.3, page: 1, ...column1 },
	guardian2Name: { bottom: 443.3, page: 1, ...column2 },
	lastName: { bottom: 212.3, page: 0, ...column1 },
	passive: getBox(0, 188.8, 399.2),
	phone: { bottom: 309.5, page: 0, width: 184, x: 352.9 },
	single: getBox(0, 83.4, 415.6),
	street: { bottom: 277.1, page: 0, ...column1 },
	toddlers: getBox(0, 178.9, 382.8),
};

/** The page about the player pass. Only the form for football has it. */
export const passPositions = {
	birthDate: { bottom: 163.6, page: 2, ...column2 },
	birthPlace: { bottom: 196, page: 2, ...column1 },
	deregistersFromJanuary: getBox(2, 276.3, 388.2),
	deregistersFromJune: getBox(2, 193.4, 388.2),
	deregistersFromNow: getBox(2, 130.2, 388.2),
	deregistersNo: getBox(2, 347.4, 371.8),
	deregistersYes: getBox(2, 301.9, 371.8),
	first: getBox(2, 98.8, 253.5),
	formerAssociation: { bottom: 312.3, page: 2, ...column2 },
	formerClub: { bottom: 312.3, page: 2, ...column1 },
	formerResidence: { bottom: 226.5, page: 2, ...fullWidth },
	lastMatch: { bottom: 344.7, page: 2, ...column1 },
	name: { bottom: 163.6, page: 2, ...column1 },
	namePublic: getBox(2, 56.8, 653.3),
	nationality: { bottom: 196, page: 2, ...column2 },
	/** Beside the title of the page. */
	notNeeded: { bottom: 105, page: 2, width: 185, x: 352 },
	photoByClub: getBox(2, 56.8, 568.4),
	photoOwn: getBox(2, 56.8, 596.7),
	photoPublic: getBox(2, 56.8, 625),
	suspension: { bottom: 344.7, page: 2, ...column2 },
	transfer: getBox(2, 344.4, 253.5),
};

interface AccountPositions {
	bank: LinePosition;
	city: LinePosition;
	holder: LinePosition;
	/** The row of boxes for the IBAN, `DE` is printed already. */
	iban: LinePosition & { height: number };
	members: LinePosition;
	street: LinePosition;
}

interface ConsentPositions {
	advertising: BoxPosition;
	birthDate: LinePosition;
	childInFocus: BoxPosition;
	childName: BoxPosition;
	name: LinePosition;
	portraits: BoxPosition;
}

interface RelativePositions {
	birthDate: LinePosition;
	department: LinePosition;
	name: LinePosition;
	status: LinePosition;
}

function getAccountPositions(page: number, shift: number): AccountPositions {
	return {
		bank: { bottom: 488.5 + shift, page, ...fullWidth },
		city: { bottom: 458 + shift, page, ...column2 },
		holder: { bottom: 425.6 + shift, page, ...fullWidth },
		iban: { bottom: 538.6 + shift, height: 25.4, page, width: 481.8, x: 57 },
		members: { bottom: 318.4 + shift, page, ...fullWidth },
		street: { bottom: 458 + shift, page, ...column1 },
	};
}

function getConsentPositions(page: number): ConsentPositions {
	return {
		advertising: getBox(page, 56.8, 326.5),
		birthDate: { bottom: 271.2, page, width: 160, x: 376.3 },
		childInFocus: getBox(page, 56.8, 358.9),
		childName: getBox(page, 56.8, 375.3),
		name: { bottom: 271.2, page, width: 301, x: 59 },
		portraits: getBox(page, 56.8, 298.2),
	};
}

function getRelativePositions(shift: number): RelativePositions[] {
	return [506.2, 531.7, 557.2].map((rowBottom) => {
		const line = { bottom: rowBottom + shift - 4, page: 0 };
		return {
			birthDate: { ...line, width: 81, x: 243.4 },
			department: { ...line, width: 116, x: 333.4 },
			name: { ...line, width: 172, x: 61.5 },
			status: { ...line, width: 76, x: 458.4 },
		};
	});
}

/** Every position of one form, apart from the page about the player pass. */
export interface FormPositions {
	account: AccountPositions;
	consents: ConsentPositions;
	discountStudent: BoxPosition;
	discountVoucher: BoxPosition;
	membership: typeof membership;
	pageCount: number;
	relatives: RelativePositions[];
}

export const formPositions: Record<FormKind, FormPositions> = {
	football: {
		account: getAccountPositions(3, 0),
		consents: getConsentPositions(4),
		discountStudent: getBox(0, 56.8, 630.6),
		discountVoucher: getBox(0, 56.8, 658.9),
		membership,
		pageCount: 7,
		relatives: getRelativePositions(0),
	},
	general: {
		account: getAccountPositions(2, -12),
		consents: getConsentPositions(3),
		discountStudent: getBox(0, 56.8, 620.6),
		discountVoucher: getBox(0, 56.8, 648.9),
		membership,
		pageCount: 6,
		relatives: getRelativePositions(-10),
	},
};
