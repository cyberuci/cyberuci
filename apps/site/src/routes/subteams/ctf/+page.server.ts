import type { PageServerLoad } from './$types';
import { getRatings, getResults, TEAM_URL } from './ctftime.server';

export const load: PageServerLoad = async () => {
	const year = new Date().getUTCFullYear();
	const [ratings, current, previous] = await Promise.all([
		getRatings(),
		getResults(year),
		getResults(year - 1)
	]);
	return {
		teamUrl: TEAM_URL,
		seasons: [current, previous].map((result, index) => ({
			year: year - index,
			rating: ratings.data?.[year - index] ?? null,
			results: result.data ?? [],
			unavailable: result.data === null,
			stale: result.stale || ratings.stale
		}))
	};
};
