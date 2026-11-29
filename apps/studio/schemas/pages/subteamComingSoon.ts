import { defineField, defineType } from 'sanity';

interface ComingSoonPageOptions {
	name: string;
	title: string;
	intro: string;
}

function defineComingSoonPage({ name, title, intro }: ComingSoonPageOptions) {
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
			})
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

export const ccdcPage = defineComingSoonPage({
	name: 'ccdcPage',
	title: 'CCDC',
	intro:
		'One of our primary Cyber@UCI verticals is competing in the Collegiate Cyber Defense Competition (CCDC). Our CCDC team has consistently placed in the high ranks at both the regional, where we compete in the Western Region, and national levels, including a national championship in the 2024-25 season. Throughout the year, they prepare strategies and resources, hold intensive practices, and create networks emulating a corporate environment for mock internal competitions. The team typically holds training and tryouts in the Fall Quarter, and spends Winter and Spring Quarter preparing for qualifiers, regionals, and (hopefully) nationals.'
});

export const cptcPage = defineComingSoonPage({
	name: 'cptcPage',
	title: 'CPTC',
	intro:
		'The CPTC Team competes in one of the largest collegiate offensive security competitions, focusing on ethical hacking, responsible disclosure, and real-world penetration testing. After returning for the 2025–26 season following the team’s first competition three years ago, we became 2026 Global Champions. Throughout the year, team members perform penetration testing engagements within UCI, working with the Office of Information Technology to identify and responsibly disclose security vulnerabilities.'
});

export const ctfPage = defineComingSoonPage({
	name: 'ctfPage',
	title: 'CTF',
	intro:
		'Our CTF Team focuses on helping members learn, practice, and compete in cybersecurity through CTF competitions. These typically weekend-long events challenge participants to solve problems across various cybersecurity categories, including reverse engineering, web/application security, binary exploitation, cryptography, open-source intelligence, and more. The CTF Team is currently under development, with meetings beginning in Fall 2026.'
});

export const socialMediaPage = defineComingSoonPage({
	name: 'socialMediaPage',
	title: 'Social Media',
	intro:
		"The Social Media team runs Cyber@UCI's Instagram and TikTok (@cyberuci), creates shorts and reels to promote the club, and works with Graphics and Outreach to keep our media presence active."
});
