import type { PageServerLoad } from './$types';
import { client } from '$lib/sanity/sanityClient';
import { defineQuery } from 'groq';
import { loadComingSoonPage } from '../comingSoon';

export type MetricPlatform = 'discord' | 'instagram' | 'linkedin' | 'tiktok';

export interface Metric {
	platform: MetricPlatform;
	count: number;
	unit: 'followers' | 'members';
}

// Shown until the Sanity document has metrics filled in
const DEFAULT_METRICS: Metric[] = [
	{ platform: 'discord', count: 1368, unit: 'members' },
	{ platform: 'instagram', count: 1080, unit: 'followers' },
	{ platform: 'linkedin', count: 98, unit: 'followers' }
];

export interface Reel {
	videoUrl: string;
	link: string | null;
}

const socialMediaPageQuery = defineQuery(`
	*[_type == "socialMediaPage" && _id == "socialMediaPage"][0] {
		metrics[] {
			platform,
			count,
			unit
		},
		reels[] {
			"videoUrl": video.asset->url,
			link
		}
	}
`);

export const load: PageServerLoad = async () => {
	const [page, socialMediaDoc] = await Promise.all([
		loadComingSoonPage('socialMediaPage', {
			title: 'Social Media',
			intro:
				"The Social Media team runs Cyber@UCI's Instagram and TikTok (@cyberuci), creates shorts and reels to promote the club, and works with Graphics and Outreach to keep our media presence active."
		}),
		client.fetch(socialMediaPageQuery)
	]);

	// Drop half-filled entries (e.g. a metric added in the Studio but not finished yet)
	const metrics = (socialMediaDoc?.metrics ?? []).filter(
		(m): m is Metric => !!m.platform && typeof m.count === 'number' && !!m.unit
	);
	// Reels without an uploaded video are skipped; the page falls back to a placeholder video
	const reels: Reel[] = (socialMediaDoc?.reels ?? [])
		.filter((r) => !!r.videoUrl)
		.map((r) => ({ videoUrl: r.videoUrl as string, link: r.link ?? null }));

	return { ...page, metrics: metrics.length > 0 ? metrics : DEFAULT_METRICS, reels };
};
