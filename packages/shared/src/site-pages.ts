/**
 * The pages with a fixed address. Their content is one document each in Sanity with the `id` as
 * document id, so a link to such a document leads to the `path`.
 */
export const sitePages = [
	{ id: 'homePage', path: '/', title: 'Startseite' },
	{ id: 'offersPage', path: '/angebote', title: 'Angebote' },
	{ id: 'trainingPlanPage', path: '/angebote/trainingsplan', title: 'Trainingsplan' },
	{ id: 'membershipPage', path: '/mitglied-werden', title: 'Mitglied werden' },
	{ id: 'applicationPage', path: '/mitglied-werden/antrag', title: 'Online-Antrag' },
	{ id: 'uploadPage', path: '/mitglied-werden/hochladen', title: 'Antrag hochladen' },
	{ id: 'newsPage', path: '/aktuelles', title: 'Aktuelles' },
	{ id: 'clubPage', path: '/verein', title: 'Verein' },
	{ id: 'partnersPage', path: '/partner', title: 'Partner' },
	{ id: 'contactPage', path: '/kontakt', title: 'Kontakt' },
] as const;

export type SitePageId = (typeof sitePages)[number]['id'];
