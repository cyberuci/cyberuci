import { defineArrayMember, defineField, defineType, type FieldDefinition } from 'sanity';

interface ComingSoonPageOptions {
	name: string;
	title: string;
	intro: string;
	/** Page-specific fields appended after the shared title / intro / coming-soon fields */
	extraFields?: FieldDefinition[];
}

function defineComingSoonPage({ name, title, intro, extraFields = [] }: ComingSoonPageOptions) {
	return defineType({
		name,
		title,
		type: 'document',
		fields: [
			defineField({
				name: 'title',
				title: 'Page Title',
				type: 'string',
				validation: (Rule) => Rule.required(),
				initialValue: title
			}),
			defineField({
				name: 'intro',
				title: 'Intro',
				description: 'Short description shown under the page title.',
				type: 'text',
				rows: 3,
				validation: (Rule) => Rule.required(),
				initialValue: intro
			}),
			defineField({
				name: 'comingSoon',
				title: 'Coming Soon Message',
				type: 'text',
				rows: 2,
				validation: (Rule) => Rule.required(),
				initialValue: 'This page is under development. Check back soon!'
			}),
			...extraFields
		],

		preview: {
			prepare() {
				return { title: `${title} Page` };
			}
		}
	});
}

export const webPage = defineComingSoonPage({
	name: 'webPage',
	title: 'Web',
	intro:
		'The Web team builds and maintains cyberuci.com, working with every other subteam to keep our competition results, news, leadership, and sponsor information up to date.'
});

export const socialMediaPage = defineComingSoonPage({
	name: 'socialMediaPage',
	title: 'Social Media',
	intro:
		"The Social Media team runs Cyber@UCI's Instagram and TikTok (@cyberuci), creates shorts and reels to promote the club, and works with Graphics and Outreach to keep our media presence active.",
	extraFields: [
		defineField({
			name: 'metrics',
			title: 'Metrics',
			description:
				'Follower / member counts shown as a bar chart. Bars are sorted largest first and scaled to the biggest count.',
			type: 'array',
			of: [
				defineArrayMember({
					name: 'metric',
					title: 'Metric',
					type: 'object',
					fields: [
						defineField({
							name: 'platform',
							title: 'Platform',
							description: 'Sets the logo and link for this bar.',
							type: 'string',
							options: {
								list: [
									{ title: 'Discord', value: 'discord' },
									{ title: 'Instagram', value: 'instagram' },
									{ title: 'LinkedIn', value: 'linkedin' },
									{ title: 'TikTok', value: 'tiktok' }
								],
								layout: 'radio'
							},
							validation: (Rule) => Rule.required()
						}),
						defineField({
							name: 'count',
							title: 'Count',
							type: 'number',
							validation: (Rule) => Rule.required().integer().min(0)
						}),
						defineField({
							name: 'unit',
							title: 'Unit',
							description: 'Read aloud to screen readers, e.g. "1,368 members".',
							type: 'string',
							options: { list: ['followers', 'members'], layout: 'radio' },
							validation: (Rule) => Rule.required(),
							initialValue: 'followers'
						})
					],
					preview: {
						select: { title: 'platform', count: 'count', unit: 'unit' },
						prepare: ({ title, count, unit }) => ({
							title: title ? title.charAt(0).toUpperCase() + title.slice(1) : 'Metric',
							subtitle: `${count ?? 0} ${unit ?? ''}`
						})
					}
				})
			],
			validation: (Rule) =>
				Rule.custom((items: { platform?: string }[] | undefined) => {
					const platforms = (items ?? []).map((item) => item.platform).filter(Boolean);
					return (
						new Set(platforms).size === platforms.length || 'Each platform can only appear once.'
					);
				}),
			initialValue: [
				{ _key: 'discord', platform: 'discord', count: 1368, unit: 'members' },
				{ _key: 'instagram', platform: 'instagram', count: 1080, unit: 'followers' },
				{ _key: 'linkedin', platform: 'linkedin', count: 98, unit: 'followers' }
			]
		}),
		defineField({
			name: 'reels',
			title: 'Reels',
			description:
				'Videos shown in the Instagram-style post card at the top of the page (up to 4, left to right).',
			type: 'array',
			of: [
				defineArrayMember({
					name: 'reel',
					title: 'Reel',
					type: 'object',
					fields: [
						defineField({
							name: 'video',
							title: 'Video',
							description: 'Vertical (9:16) MP4 works best.',
							type: 'file',
							options: { accept: 'video/*' },
							validation: (Rule) => Rule.required()
						}),
						defineField({
							name: 'link',
							title: 'Link',
							description:
								'Optional link to the original post (e.g. the Instagram or TikTok reel). Shown as an "open" button on the video.',
							type: 'url',
							validation: (Rule) => Rule.uri({ scheme: ['http', 'https'] })
						})
					],
					preview: {
						select: { title: 'video.asset.originalFilename', subtitle: 'link' },
						prepare: ({ title, subtitle }) => ({
							title: title ?? 'Reel',
							subtitle: subtitle ?? 'No link'
						})
					}
				})
			],
			validation: (Rule) => Rule.max(4)
		})
	]
});

export const infrastructurePage = defineComingSoonPage({
	name: 'infrastructurePage',
	title: 'Infrastructure',
	intro:
		"The Infrastructure team runs Cyber@UCI's technical operations: the hardware in our ISEB 1550 lab, practice environments for our competition teams, hands-on workshop demos, and internal club tools."
});
