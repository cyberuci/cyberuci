import type { PageServerLoad } from './$types';
import { loadComingSoonPage } from '../comingSoon';

export const load: PageServerLoad = () =>
	loadComingSoonPage('ccdcPage', {
		title: 'CCDC',
		intro: '[In Progress]'
	});
