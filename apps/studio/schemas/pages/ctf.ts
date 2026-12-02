import { defineArrayMember, defineField, defineType } from 'sanity';

export default defineType({
	name: 'ctfPage',
	title: 'Capture the Flag',
	type: 'document',
	fields: [
		defineField({
			name: 'intro',
			title: 'Intro',
			type: 'text',
			rows: 3,
			validation: (Rule) => Rule.required()
		}),
		defineField({
			name: 'resultOverrides',
			title: 'Add/Edit event',
			type: 'array',
			of: [
				defineArrayMember({
					name: 'divisionResult',
					title: 'Division Result',
					type: 'object',
					fields: [
						defineField({
							name: 'eventId',
							title: 'CTFtime Event ID',
							type: 'number',
							validation: (Rule) => Rule.required().integer().positive()
						}),
						defineField({ name: 'eventName', title: 'Event Name', type: 'string' }),
						defineField({
							name: 'place',
							title: 'Division Placement',
							type: 'number',
							validation: (Rule) => Rule.required().integer().positive()
						}),
						defineField({
							name: 'division',
							title: 'Division',
							type: 'string',
							validation: (Rule) => Rule.required()
						}),
						defineField({ name: 'note', title: 'Note', type: 'text', rows: 2 }),
						defineField({ name: 'scoreboardUrl', title: 'Scoreboard Link', type: 'url' })
					],
					preview: {
						select: { title: 'eventName', subtitle: 'division' }
					}
				})
			],
			validation: (Rule) =>
				Rule.custom((entries) => {
					const ids =
						(entries as { eventId?: number }[] | undefined)
							?.map((entry) => entry.eventId)
							.filter((id) => id !== undefined) ?? [];
					return new Set(ids).size === ids.length || 'Use each CTFtime event ID only once.';
				})
		})
	],
	preview: {
		prepare() {
			return { title: 'CTF Page' };
		}
	}
});
