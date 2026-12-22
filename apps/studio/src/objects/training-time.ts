import { ClockIcon } from '@sanity/icons/Clock';
import { defineField, defineType } from 'sanity';

import { validateTime, validateTimeRange } from '../lib/validation.ts';
import { formatTraining, weekdays } from '../lib/weekdays.ts';

export const trainingTime = defineType({
	fields: [
		defineField({
			name: 'weekday',
			options: { list: weekdays },
			title: 'Wochentag',
			type: 'string',
			validation: (rule) => rule.required().error('Der Wochentag ist erforderlich.'),
		}),
		defineField({
			name: 'startTime',
			placeholder: '17:30',
			title: 'Beginn',
			type: 'string',
			validation: (rule) => [
				rule.required().error('Der Beginn ist erforderlich.'),
				rule.custom(validateTime),
			],
		}),
		defineField({
			name: 'endTime',
			placeholder: '19:00',
			title: 'Ende',
			type: 'string',
			validation: (rule) => [
				rule.required().error('Das Ende ist erforderlich.'),
				rule.custom(validateTime),
			],
		}),
		defineField({
			name: 'venue',
			title: 'Ort',
			to: [{ type: 'venue' }],
			type: 'reference',
			validation: (rule) => rule.required().error('Der Ort ist erforderlich.'),
		}),
		defineField({
			description: 'Nur wenn nötig, z. B. „nur im Winter“ oder „14-tägig“.',
			name: 'note',
			title: 'Hinweis',
			type: 'localeString',
		}),
	],
	icon: ClockIcon,
	name: 'trainingTime',
	preview: {
		prepare: ({ endTime, startTime, venue, weekday }: Record<string, string | undefined>) => ({
			subtitle: venue,
			title: formatTraining({ endTime, startTime, weekday }),
		}),
		select: {
			endTime: 'endTime',
			startTime: 'startTime',
			venue: 'venue.title',
			weekday: 'weekday',
		},
	},
	title: 'Trainingszeit',
	type: 'object',
	validation: (rule) => rule.custom(validateTimeRange),
});
