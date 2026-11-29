import type { PageServerLoad } from './$types';
import { loadComingSoonPage } from '../comingSoon';

export const load: PageServerLoad = () =>
	loadComingSoonPage('cptcPage', {
		title: 'CPTC',
		intro: '[In Progress]'
	});
