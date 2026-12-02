import type { PageServerLoad } from './$types';
import { getRatings, getResults, TEAM_URL } from './ctftime.server';
import { client } from '#lib/sanity/sanityClient';
import { defineQuery } from 'groq';

interface CtfPage {
	intro: string | null;
	resultOverrides:
		| {
				eventId: number;
				place: number;
				division: string;
				note: string | null;
				scoreboardUrl: string | null;
		  }[]
		| null;
}

const ctfPageQuery = defineQuery(`
	*[_type == "ctfPage" && _id == "ctfPage"][0] {
		intro,
		resultOverrides[] { eventId, place, division, note, scoreboardUrl }
	}
`);

export const load: PageServerLoad = async () => {
	const year = new Date().getUTCFullYear();
	const [ratings, current, previous, page] = await Promise.all([
		getRatings(),
		getResults(year),
		getResults(year - 1),
		client.fetch<CtfPage | null>(ctfPageQuery).catch((error) => {
			console.warn('[ctf] Failed to load page content:', error);
			return null;
		})
	]);
	return {
		intro:
			page?.intro ??
			'We compete in CTFs year-round and aim to play 5–6 CTFs per quarter. We welcome new players and help train our members in crypto, web, reverse engineering, binary exploitation, forensics, OSINT, and more.',
		teamUrl: TEAM_URL,
		seasons: [current, previous].map((result, index) => ({
			year: year - index,
			rating: ratings.data?.[year - index] ?? null,
			results: (result.data ?? []).map((entry) => ({
				...entry,
				divisionResult:
					page?.resultOverrides?.find((override) => override.eventId === entry.eventId) ?? null
			})),
			unavailable: result.data === null,
			stale: result.stale || ratings.stale
		}))
	};
};
