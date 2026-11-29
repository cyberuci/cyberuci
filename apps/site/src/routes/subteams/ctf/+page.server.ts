import type { PageServerLoad } from './$types';
import { loadComingSoonPage } from '../comingSoon';

export const load: PageServerLoad = () =>
	loadComingSoonPage('ctfPage', {
		title: 'CTF',
		intro: '[In Progress]'
	});
