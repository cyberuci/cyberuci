import type { ConfigContext } from 'sanity';
import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { schemaTypes } from './schemas';
import { colorInput } from '@sanity/color-input';
import {
	BellIcon,
	CogIcon,
	ConfettiIcon,
	EarthAmericasIcon,
	EnvelopeIcon,
	UserIcon,
	UsersIcon,
	HomeIcon,
	DashboardIcon,
	BinaryDocumentIcon,
	AddUserIcon,
	EarthGlobeIcon,
	HeartIcon,
	BillIcon,
	DatabaseIcon,
	TerminalIcon,
	LockIcon,
	TargetIcon
} from '@sanity/icons';
import groq from 'groq';

export default defineConfig({
	name: 'default',
	title: 'cyberuci.com',

	projectId: 'bbsuwd70',
	dataset: 'production',

	scheduledPublishing: {
		enabled: false
	},

	tasks: {
		enabled: false
	},

	plugins: [
		structureTool({
			structure: async (S, context: ConfigContext) => {
				const { getClient } = context;
				const client = getClient({ apiVersion: '2023-04-08' });

				const getBoardYearList = async (id: string) => {
					const query = groq`
            *[_type == "board" && _id == $boardId][0] {
              year,
              sections[] {
                _key,
                label,
                members[] {
                  title,
                  terms,
                  person->{
                    _id,
                    name,
                    "imageUrl": image.asset->url
                  }
                }
              }
            }
          `;
					const board = await client.fetch<{
						year: number;
						sections: {
							_key: string;
							label: string;
							members: {
								title: string;
								terms: string[];
								person: {
									_id: string;
									name: string;
									imageUrl: string;
								};
							}[];
						}[];
					}>(query, { boardId: id });

					// TODO: This is probably pretty susceptible to breaking with empty sections.
					const memberIds = Array.from(
						new Set(
							board.sections
								?.map((section) => [section.members?.map((member) => member.person._id)])
								.flat(2)
						)
					);

					return S.list()
						.title(board.year + ' Board')
						.items(memberIds.map((id) => S.documentListItem().schemaType('person').id(id)));
				};

				const getBoardYearItems = async () => {
					// Currently excluding board drafts.
					// Members that appear under a specific board year will be the currently published values.
					// This might not be desirable behavior.
					const query = groq`
            *[_type == "board" && !(_id in path("drafts.**"))] | order(year desc) {
              _id,
              year
            }
          `;
					const boardYears = await client.fetch<{ _id: string; year: number }[]>(query);

					const listItems = boardYears.map(async ({ _id, year }) =>
						S.listItem()
							.title(year + ' Board')
							.child(await getBoardYearList(_id))
					);
					return Promise.all(listItems);
				};

				return S.list()
					.title('Content')
					.items([
						S.listItem()
							.title('Site Settings')
							.icon(CogIcon)
							.child(
								S.list()
									.title('Site Settings')
									.items([
										S.listItem()
											.title('Info')
											.icon(EarthAmericasIcon)
											.child(S.document().schemaType('info').documentId('info'))
									])
							),
						S.divider(),
						S.listItem()
							.title('Home Page')
							.icon(HomeIcon)
							.child(S.document().schemaType('homePage').documentId('homePage')),
						S.listItem()
							.title('Competition Page')
							.icon(ConfettiIcon)
							.child(S.document().schemaType('competitionPage').documentId('competitionPage')),
						S.listItem()
							.title('Subteams')
							.icon(UsersIcon)
							.child(
								S.list()
									.title('Subteams')
									.items([
										S.listItem()
											.title('Subteams Page')
											.icon(UsersIcon)
											.child(S.document().schemaType('subteamsPage').documentId('subteamsPage')),
										S.listItem()
											.title('Outreach Page')
											.icon(AddUserIcon)
											.child(S.document().schemaType('outreachPage').documentId('outreachPage')),
										S.listItem()
											.title('Web Page')
											.icon(EarthGlobeIcon)
											.child(S.document().schemaType('webPage').documentId('webPage')),
										S.listItem()
											.title('Social Media Page')
											.icon(HeartIcon)
											.child(
												S.document().schemaType('socialMediaPage').documentId('socialMediaPage')
											),
										S.listItem()
											.title('Infrastructure Page')
											.icon(DatabaseIcon)
											.child(
												S.document()
													.schemaType('infrastructurePage')
													.documentId('infrastructurePage')
											),
										S.listItem()
											.title('CCDC Page')
											.icon(LockIcon)
											.child(S.document().schemaType('ccdcPage').documentId('ccdcPage')),
										S.listItem()
											.title('CPTC Page')
											.icon(TerminalIcon)
											.child(S.document().schemaType('cptcPage').documentId('cptcPage')),
										S.listItem()
											.title('CTF Page')
											.icon(TargetIcon)
											.child(S.document().schemaType('ctfPage').documentId('ctfPage'))
									])
							),
						S.listItem()
							.title('Corporate Page')
							.icon(BinaryDocumentIcon)
							.child(S.document().schemaType('corporatePage').documentId('corporatePage')),
						S.listItem()
							.title('Fundraiser Page')
							.icon(BillIcon)
							.child(S.document().schemaType('fundraiserPage').documentId('fundraiserPage')),
						S.listItem()
							.title('Timeline')
							.icon(ConfettiIcon)
							.child(
								S.list()
									.title('Timeline')
									.items([
										S.listItem()
											.title('Entries')
											.child(
												S.document().schemaType('achievementsPage').documentId('achievementsPage')
											),
										S.documentTypeListItem('timelineCategory').title('Categories')
									])
							),
						S.divider(),
						S.listItem()
							.title('News')
							.icon(CogIcon)
							.child(
								S.documentList().title('News').filter('_type == "news" || _type == "newsLink"')
							),
						S.listItem()
							.title('Calendar')
							.icon(EnvelopeIcon)
							.child(S.documentList().title('Calendar').filter('_type == "calendar"')),
						S.documentTypeListItem('resourcecopy').title('Resource').icon(DashboardIcon),
						S.documentTypeListItem('sponsor').title('Sponsors'),
						S.divider(),
						S.listItem()
							.title('People')
							.icon(UserIcon)
							.child(
								S.list()
									.title('People')
									.items([
										S.listItem()
											.title('All')
											.child(
												S.documentList()
													.title('People')
													.filter('_type == "person"')
													.menuItems([...S.documentTypeList('person').getMenuItems()!])
											),
										S.divider(),
										...(await getBoardYearItems())
									])
							),
						S.listItem()
							.title('Boards')
							.icon(UsersIcon)
							.child(
								S.documentList()
									.title('Boards')
									.filter('_type == "board"')
									.menuItems([...S.documentTypeList('board').getMenuItems()!])
									.defaultOrdering([{ field: 'year', direction: 'desc' }])
							),
						S.documentTypeListItem('alumni').title('Alumni').icon(DashboardIcon),
						S.divider(),
						S.listItem()
							.title('Site Notices')
							.icon(BellIcon)
							.child(S.document().schemaType('siteNotices').documentId('siteNotices'))
					]);
			}
			// structure: (S) =>
			//   S.list()
			//     .title('Content')
			//     .items([
			//       ...S.documentTypeListItems().filter(
			//         (listItem) => !['event'].includes(listItem.getId()!)
			//       ),
			//
			//     ]),
		}),
		visionTool(),
		colorInput()
	],

	schema: {
		types: schemaTypes
	}
});
