import { z } from 'zod';
export interface CtfResult {
	eventId: number;
	title: string;
	place: number;
	points: number;
}

export interface CtfRating {
	place: number | null;
	countryPlace: number | null;
	points: number | null;
}

export const TEAM_ID = 366788;
export const TEAM_URL = `https://ctftime.org/team/${TEAM_ID}/`;
const DAY = 86_400_000;
const REFRESH_INTERVAL = 7 * DAY;
const FALLBACK = 30 * DAY;
const RETRY_DELAY = DAY / 24;

interface Snapshot<T> {
	data: T | null;
	fetchedAt: number;
	retryAt: number;
}
interface Cached<T> {
	data: T | null;
	stale: boolean;
}
const memory = new Map<string, Snapshot<unknown>>();
const pending = new Map<string, Promise<Snapshot<unknown>>>();

const rank = z.number().int().positive().optional();
const teamSchema = z.object({
	id: z.literal(TEAM_ID),
	rating: z.record(
		z.string().regex(/^\d{4}$/),
		z.object({
			rating_place: rank,
			country_place: rank,
			rating_points: z.number().nonnegative().optional()
		})
	)
});
const scoreSchema = z.object({
	team_id: z.literal(TEAM_ID),
	place: z.number().int().positive(),
	points: z
		.union([z.number(), z.string().regex(/^\d+(\.\d+)?$/)])
		.transform(Number)
		.pipe(z.number().nonnegative())
});
const resultsSchema = z.record(
	z.string().regex(/^\d+$/),
	z.object({
		title: z.string().min(1),
		scores: z.array(z.unknown())
	})
);

async function api(path: string): Promise<unknown> {
	const response = await fetch(`https://ctftime.org/api/v1/${path}/`, {
		headers: {
			Accept: 'application/json',
			'User-Agent': 'CyberUCI-Website/1.0 (+https://cyberuci.com)'
		}
	});
	if (!response.ok) {
		const header = response.headers.get('retry-after');
		const delay =
			header && /^\d+$/.test(header)
				? Number(header) * 1000
				: header
					? Date.parse(header) - Date.now()
					: 0;
		throw Object.assign(new Error(`CTFtime returned ${response.status}`), {
			retryDelay: Math.max(
				response.status === 403 ? DAY : RETRY_DELAY,
				Number.isFinite(delay) ? delay : 0
			)
		});
	}
	return response.json();
}

async function cached<T>(
	key: string,
	refreshAfter: number,
	load: () => Promise<T>
): Promise<Cached<T>> {
	const now = Date.now();
	const url = `https://cyberuci.com/_ctftime-cache/${TEAM_ID}/${key}`;
	let cache: Cache | undefined;
	let snapshot = memory.get(key) as Snapshot<T> | undefined;
	try {
		cache = await caches.open('ctftime');
		if (!snapshot || now - snapshot.fetchedAt >= refreshAfter) {
			const response = await cache.match(url);
			if (response) {
				const shared = (await response.json()) as Snapshot<T>;
				if (!snapshot || shared.fetchedAt > snapshot.fetchedAt || shared.retryAt > snapshot.retryAt)
					snapshot = shared;
			}
		}
	} catch {
		// Edge cache unavailable
	}
	if (snapshot && now - snapshot.fetchedAt >= FALLBACK) snapshot = undefined;
	if (snapshot) memory.set(key, snapshot);

	const refresh = () => {
		const existing = pending.get(key);
		if (existing) return existing as Promise<Snapshot<T>>;
		const previous = snapshot;
		const task = (async (): Promise<Snapshot<T>> => {
			let next: Snapshot<T>;
			try {
				next = { data: await load(), fetchedAt: Date.now(), retryAt: 0 };
			} catch (error) {
				console.warn(
					`[ctftime] ${key}:`,
					error instanceof z.ZodError
						? 'Unexpected response shape'
						: error instanceof Error
							? error.message
							: 'Request failed'
				);
				const delay =
					error && typeof error === 'object' && 'retryDelay' in error
						? Number(error.retryDelay)
						: RETRY_DELAY;
				next = {
					data: previous?.data ?? null,
					fetchedAt: previous?.fetchedAt ?? Date.now(),
					retryAt: Date.now() + delay
				};
			}
			memory.set(key, next);
			const expiresAt = next.data === null ? next.retryAt : next.fetchedAt + FALLBACK;
			try {
				await cache?.put(
					url,
					new Response(JSON.stringify(next), {
						headers: {
							'Content-Type': 'application/json',
							'Cache-Control': `public, max-age=${Math.max(1, Math.ceil((expiresAt - Date.now()) / 1000))}`
						}
					})
				);
			} catch {
				// Edge cache unavailable
			}
			return next;
		})();
		pending.set(key, task);
		void task.finally(() => pending.delete(key));
		return task;
	};

	if (
		!snapshot ||
		(now >= snapshot.retryAt &&
			(snapshot.data === null || now - snapshot.fetchedAt >= refreshAfter))
	) {
		snapshot = await refresh();
	}
	return {
		data: snapshot.data,
		stale: snapshot.data !== null && now - snapshot.fetchedAt >= refreshAfter
	};
}

export function getRatings() {
	return cached('ratings', REFRESH_INTERVAL, async () => {
		const team = teamSchema.parse(await api(`teams/${TEAM_ID}`));
		return Object.fromEntries(
			Object.entries(team.rating).map(([year, rating]) => [
				year,
				{
					place: rating.rating_place ?? null,
					countryPlace: rating.country_place ?? null,
					points: rating.rating_points ?? null
				} satisfies CtfRating
			])
		);
	});
}

export function getResults(year: number) {
	return cached(`results-${year}`, REFRESH_INTERVAL, async () => {
		const events = resultsSchema.parse(await api(`results/${year}`));
		const results: CtfResult[] = [];
		for (const [id, event] of Object.entries(events)) {
			const row = event.scores.find(
				(entry) =>
					entry !== null &&
					typeof entry === 'object' &&
					'team_id' in entry &&
					entry.team_id === TEAM_ID
			);
			if (row) {
				const score = scoreSchema.parse(row);
				results.push({
					eventId: Number(id),
					title: event.title,
					place: score.place,
					points: score.points
				});
			}
		}
		return results.sort((a, b) => b.eventId - a.eventId);
	});
}
