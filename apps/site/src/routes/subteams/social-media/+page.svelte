<script lang="ts">
	import type { PageData } from './$types';
	import type { MetricPlatform } from './+page.server';
	import { onMount } from 'svelte';
	import Title from '$lib/common/components/Title.svelte';
	import {
		BadgeQuestionMark,
		Bookmark,
		ChartNoAxesColumn,
		ExternalLink,
		Heart,
		MessageCircle,
		Repeat2,
		Send,
		Workflow
	} from 'lucide-svelte';
	import logoImg from '../social-media/logo.png';
	import reelVideo from '../social-media/snapgram.io_8pbsia0vrzkb.mp4';
	import { siDiscord, siInstagram, siLinkedin, siTiktok } from 'simple-icons';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();

	const INSTAGRAM_URL = 'https://www.instagram.com/cyberuci/';
	// Name, link and logo for each platform; metrics from Sanity pick theirs by platform key
	const platforms: Record<MetricPlatform, { name: string; href: string; icon: string }> = {
		instagram: { name: 'Instagram', href: INSTAGRAM_URL, icon: siInstagram.path },
		tiktok: { name: 'TikTok', href: 'https://www.tiktok.com/@cyberuci', icon: siTiktok.path },
		linkedin: {
			name: 'LinkedIn',
			href: 'https://www.linkedin.com/company/cyber-uci/posts/',
			icon: siLinkedin.path
		},
		discord: { name: 'Discord', href: 'https://discord.cyberuci.com/', icon: siDiscord.path }
	};
	// "Follow" links in the post card header; the send-plane also visits each of these in order
	const followLinks = [
		platforms.instagram,
		platforms.tiktok,
		platforms.linkedin,
		platforms.discord
	];
	const iconClass = 'cursor-pointer text-[#fff] transition-colors hover:text-bluedark-11';
	const BLUE = '#3b82f6';
	// Reels in the post card are edited in Sanity Studio → Social Media Page → Reels.
	// Until any are uploaded, four copies of the local placeholder video are shown.
	const reels = $derived(
		(data.reels.length > 0
			? data.reels
			: Array.from({ length: 4 }, () => ({ videoUrl: reelVideo, link: null }))
		).map((r, i) => ({ src: r.videoUrl, link: r.link, label: `Cyber@UCI reel ${i + 1}` }))
	);
	// Only one video on the page plays at a time: starting one pauses every other.
	function pauseOtherVideos(e: Event) {
		for (const video of document.querySelectorAll('video')) {
			if (video !== e.currentTarget) video.pause();
		}
	}
	// Bar widths scale relative to the largest count; bars are shown largest first.
	// Colors are assigned by rank so the gradient always runs dark (top) → light (bottom).
	const metricColors = [
		'bg-blue-12 text-blue-3',
		'bg-blue-9 text-blue-6',
		'bg-blue-6 text-blue-9',
		'bg-blue-4 text-blue-11'
	];
	// Counts are edited in Sanity Studio → Social Media Page → Metrics
	const metrics = $derived(
		[...data.metrics]
			.sort((a, b) => b.count - a.count)
			.map((m, i) => ({
				...platforms[m.platform],
				count: m.count,
				unit: m.unit,
				colors: metricColors[i % metricColors.length]
			}))
	);
	// `|| 1` avoids dividing by zero if every count is 0
	const maxMetricCount = $derived(Math.max(...metrics.map((m) => m.count)) || 1);
	// Placeholder copy — replace with the team's real process. Add `image: { src, alt }` to a step
	// (import the file at the top) to fill its picture slot.
	const processSteps: {
		title: string;
		description: string;
		image?: { src: string; alt: string };
	}[] = [
		{
			title: 'Brainstorm & script',
			description:
				'Every post starts as an idea from a club event, competition, or meme in the Discord. We pitch concepts, pick the strongest, and write a short script so filming day runs smoothly.'
		},
		{
			title: 'Film',
			description:
				'We grab footage at meetings, workshops, and competitions — plus planned shoots for skits and explainers. Members volunteer as talent, so anyone can end up on camera.'
		},
		{
			title: 'Edit',
			description:
				'Clips get cut down, captioned, and paired with music and graphics. We work with the Graphics team so every video matches the Cyber@UCI look.'
		},
		{
			title: 'Post & engage',
			description:
				'Finished videos go out on Instagram and TikTok. We reply to comments, track what performs, and feed those lessons back into the next round of ideas.'
		}
	];
	let selectedProcessStep = $state(0);
	const selectedStep = $derived(processSteps[selectedProcessStep]);
	let liked = $state(false);
	let heartBurst = $state(0);
	let repostIcon = $state<HTMLSpanElement>();
	let logoEl = $state<HTMLImageElement>();
	const followIconEls: SVGSVGElement[] = [];
	let saved = $state(false);
	let flying = $state(false);
	let commenting = $state(false);
	let commentText = $state('');
	let comments = $state<string[]>([]);
	let shareButton: HTMLButtonElement;
	let nameLink: HTMLAnchorElement;
	const followLinkEls: HTMLAnchorElement[] = [];
	let whatWeDoHeader: HTMLHeadingElement;
	let postCard: HTMLDivElement;
	let likeStreak = $state(0);
	let bookmarkHint = $state('');
	let bookmarkHintCount = $state(0);
	let likeStreakTimer: ReturnType<typeof setTimeout> | undefined;
	let bookmarkHintTimer: ReturnType<typeof setTimeout> | undefined;
	const burstHeartSize = $derived(Math.min(56 * (1 + (likeStreak - 1) * 0.35), 160));

	function toggleLike() {
		likeStreak++;
		clearTimeout(likeStreakTimer);
		likeStreakTimer = setTimeout(() => (likeStreak = 0), 500);

		// Rapid clicks keep the heart liked instead of flickering on and off
		liked = likeStreak > 1 ? true : !liked;
		if (liked) heartBurst++;
	}

	function toggleSaved() {
		clearTimeout(bookmarkHintTimer);
		saved = !saved;
		if (!saved) {
			bookmarkHint = '';
			return;
		}

		const shortcut = /Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘+D' : 'Ctrl+D';
		bookmarkHint = `Press ${shortcut}`;
		bookmarkHintCount++;
		bookmarkHintTimer = setTimeout(() => (bookmarkHint = ''), 2200);
	}

	function repost() {
		repostIcon?.animate(
			[{ transform: 'rotate(0deg) scale(1)' }, { transform: 'rotate(1080deg) scale(1.2)' }],
			{ duration: 1500, easing: 'ease-in-out' }
		);
		for (const el of [logoEl, ...followIconEls]) {
			el?.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(1080deg)' }], {
				duration: 1500,
				easing: 'ease-in-out'
			});
		}
	}

	function submitComment(e: SubmitEvent) {
		e.preventDefault();
		const text = commentText.trim();
		if (!text) return;
		comments.push(text);
		commentText = '';
	}

	async function flyToWhatWeDo() {
		if (flying) return;

		const icon = shareButton.querySelector('svg');
		if (!whatWeDoHeader || !postCard || !icon) return;

		type Point = { x: number; y: number };
		type Stop = { point: () => Point; end: 'spin' | 'hover' | 'exit' };

		const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
		const centerOf = (el: Element): Point => {
			const r = el.getBoundingClientRect();
			return { x: r.left + r.width / 2 + window.scrollX, y: r.top + r.height / 2 + window.scrollY };
		};
		const footer = document.querySelector('footer');
		const size = icon.getBoundingClientRect().width;
		// While spinning, the square icon sweeps a circle of radius size/√2; add a small gap on top
		// of that so the plane never overlaps anything while it pauses.
		const spinRadius = (size * Math.SQRT2) / 2;
		const tightClearance = spinRadius + 4; // spin stops in the narrow gap under the page title
		const clearance = spinRadius + 8 + 8; // roomier spots; the extra 8px covers the hover bob
		// Hover over `xEl`, but `gap` px above the top edge of `aboveEl` (defaults to the same element)
		const hoverAbove = (xEl: Element, aboveEl: Element = xEl, gap = clearance): Point => ({
			x: centerOf(xEl).x,
			y: aboveEl.getBoundingClientRect().top + window.scrollY - gap
		});
		const stops: Stop[] = [
			{ point: () => hoverAbove(nameLink, postCard, tightClearance), end: 'spin' },
			...followLinkEls.filter(Boolean).map((el) => ({
				point: () => hoverAbove(el, postCard, tightClearance),
				end: 'spin' as const
			})),
			...(footer ? [{ point: () => hoverAbove(footer), end: 'hover' as const }] : []),
			{ point: () => hoverAbove(whatWeDoHeader), end: 'exit' }
		];

		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			const top = centerOf(whatWeDoHeader).y - window.innerHeight * 0.45;
			window.scrollTo({ top: Math.min(maxScroll(), Math.max(0, top)), behavior: 'instant' });
			return;
		}

		flying = true;
		const start = icon.getBoundingClientRect();
		const plane = icon.cloneNode(true) as SVGSVGElement;
		let pos: Point = {
			x: start.left + size / 2 + window.scrollX,
			y: start.top + size / 2 + window.scrollY
		};
		let angle = 0;

		plane.setAttribute('aria-hidden', 'true');
		Object.assign(plane.style, {
			position: 'fixed',
			width: `${size}px`,
			height: `${size}px`,
			zIndex: '1000',
			color: BLUE,
			stroke: BLUE,
			pointerEvents: 'none'
		});
		document.body.append(plane);

		const place = (offsetY = 0) => {
			plane.style.left = `${pos.x - window.scrollX - size / 2}px`;
			plane.style.top = `${pos.y - window.scrollY - size / 2 + offsetY}px`;
		};
		const easeInOut = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
		const tween = (duration: number, ease: (p: number) => number, frame: (t: number) => void) =>
			new Promise<void>((resolve) => {
				const startedAt = performance.now();
				const step = (now: number) => {
					const p = Math.min((now - startedAt) / duration, 1);
					frame(ease(p));
					if (p < 1) requestAnimationFrame(step);
					else resolve();
				};
				requestAnimationFrame(step);
			});
		const rotateTo = (target: number, duration: number, fade = false) => {
			const from = angle;
			return tween(duration, easeInOut, (t) => {
				angle = from + (target - from) * t;
				plane.style.transform = `rotate(${angle}deg)`;
				if (fade) plane.style.opacity = `${1 - t}`;
			});
		};

		try {
			place();
			await rotateTo(angle + 720, 900);

			// The icon points up-right at 0deg, so offset by 45deg to face a direction vector
			const headingOf = (dx: number, dy: number) => (Math.atan2(dy, dx) * 180) / Math.PI + 45;
			// Closest equivalent of `target` to the current angle, so the plane never spins the long way
			const nearest = (target: number) => angle + ((((target - angle) % 360) + 540) % 360) - 180;

			for (const [i, stop] of stops.entries()) {
				const to = stop.point();
				const from = pos;
				const dx = to.x - from.x;
				const dy = to.y - from.y;
				const dist = Math.hypot(dx, dy);

				// Quadratic Bézier: bow the path sideways off the straight line, alternating sides per hop
				const bow = Math.min(dist * 0.3, 260) * (i % 2 === 0 ? 1 : -1);
				const ctrl: Point = {
					x: (from.x + to.x) / 2 + (-dy / (dist || 1)) * bow,
					y: (from.y + to.y) / 2 + (dx / (dist || 1)) * bow
				};

				// Turn to face the start of the curve before taking off
				await rotateTo(nearest(headingOf(ctrl.x - from.x, ctrl.y - from.y)), 300);

				const fromScroll = window.scrollY;
				const toScroll = Math.min(maxScroll(), Math.max(0, to.y - window.innerHeight * 0.45));
				const duration = Math.min(1800, Math.max(700, dist * 0.8));
				await tween(duration, easeInOut, (t) => {
					window.scrollTo({ top: fromScroll + (toScroll - fromScroll) * t, behavior: 'instant' });
					const u = 1 - t;
					pos = {
						x: u * u * from.x + 2 * u * t * ctrl.x + t * t * to.x,
						y: u * u * from.y + 2 * u * t * ctrl.y + t * t * to.y
					};
					// Bank along the curve: face the tangent direction
					const tx = u * (ctrl.x - from.x) + t * (to.x - ctrl.x);
					const ty = u * (ctrl.y - from.y) + t * (to.y - ctrl.y);
					angle = nearest(headingOf(tx, ty));
					plane.style.transform = `rotate(${angle}deg)`;
					place();
				});

				if (stop.end === 'spin') await rotateTo(angle + 360, 600);
				else if (stop.end === 'hover')
					await tween(
						1100,
						(p) => p,
						(t) => place(-Math.sin(t * Math.PI * 2) * 8)
					);
				else await rotateTo(angle + 360, 900, true);
			}
		} finally {
			plane.remove();
			flying = false;
		}
	}

	onMount(() => () => {
		clearTimeout(likeStreakTimer);
		clearTimeout(bookmarkHintTimer);
	});
</script>

<svelte:head>
	<title>{data.title} — Cyber @ UCI</title>
</svelte:head>

<!-- eslint-disable svelte/no-navigation-without-resolve -->

<div class="my-40 space-x">
	<Title title={data.title} />

	<div
		bind:this={postCard}
		class="mb-24 overflow-hidden border border-[#fff] rounded-xl border-solid bg-[#000] -mt-12"
	>
		<div class="flex flex-wrap items-center gap-x-3 px-4 py-3">
			<img
				src={logoImg}
				alt="Cyber@UCI logo"
				class="size-10 rounded-full object-cover"
				bind:this={logoEl}
			/>
			<a
				bind:this={nameLink}
				class="type-label text-bluedark-11 font-600 decoration-none visited:text-bluedark-11 hover:underline"
				href={INSTAGRAM_URL}
				target="_blank"
				rel="noopener noreferrer"
			>
				socialmedia@cyberuci
			</a>
			{#each followLinks as link, i (link.name)}
				<span class="type-label text-graydark-11" aria-hidden="true">•</span>
				<a
					bind:this={followLinkEls[i]}
					class="flex items-center gap-3 px-4 py-3 type-label text-bluedark-11 font-600 decoration-none visited:text-bluedark-11 hover:underline"
					href={link.href}
					target="_blank"
					rel="noopener noreferrer"
					aria-label="Follow Cyber@UCI on {link.name}"
				>
					<div>Follow</div>
					<svg
						class="mr-2 size-4"
						bind:this={followIconEls[i]}
						viewBox="0 0 24 24"
						fill="currentColor"
						aria-hidden="true"
					>
						<path d={link.icon} />
					</svg>
				</a>
			{/each}
		</div>

		<div class="px-4">
			<!-- Reel row width is capped by viewport height so the whole post card fits on screen; hearts overlay this same box -->
			<div
				class="reels relative mx-auto"
				style:--reel-count={reels.length}
				style:--reel-cols-sm={Math.min(reels.length, 2)}
			>
				{#if liked}
					{#key heartBurst}
						<div class="heart-overlay" aria-hidden="true">
							{#each reels, i (i)}
								<div class="heart-cell">
									<Heart
										size={burstHeartSize}
										color={BLUE}
										fill={BLUE}
										class="heart-pop"
										style="animation-delay: {i * 60}ms"
									/>
								</div>
							{/each}
						</div>
					{/key}
				{/if}
				<div class="reel-grid">
					{#each reels as reel, i (i)}
						<div class="relative">
							<video
								class="block aspect-[9/16] w-full rounded-lg bg-[#000] object-cover"
								src={reel.src}
								aria-label={reel.label}
								controls
								playsinline
								preload="metadata"
								onplay={pauseOtherVideos}
							></video>
							{#if reel.link}
								<!-- Top-right so it stays clear of the native controls along the bottom -->
								<a
									class="reel-link absolute right-2 top-2 z-20 flex items-center justify-center rounded-full bg-[#000]/60 p-2 text-[#fff]"
									href={reel.link}
									target="_blank"
									rel="noopener noreferrer"
									aria-label="Open {reel.label} in a new tab"
								>
									<ExternalLink size={16} />
								</a>
							{/if}
						</div>
					{/each}
				</div>
			</div>
		</div>

		<div class="flex items-center justify-between px-4 pt-4">
			<div class="flex items-center gap-4">
				<button class="icon-btn" aria-label="Like" aria-pressed={liked} onclick={toggleLike}>
					<Heart
						size={24}
						class={iconClass}
						color={liked ? BLUE : '#fff'}
						fill={liked ? BLUE : 'none'}
					/>
				</button>
				<button
					class="icon-btn"
					aria-label="Comment"
					aria-expanded={commenting}
					onclick={() => (commenting = !commenting)}
				>
					<MessageCircle size={24} class={iconClass} />
				</button>
				<button class="icon-btn" aria-label="Repost" onclick={repost}>
					<span class="inline-flex" bind:this={repostIcon}>
						<Repeat2 size={24} class={iconClass} />
					</span>
				</button>
				<button
					bind:this={shareButton}
					class="icon-btn"
					aria-label="Send to What We Do section"
					disabled={flying}
					onclick={flyToWhatWeDo}
				>
					<Send size={24} class={flying ? 'opacity-0' : iconClass} />
				</button>
			</div>
			<div class="relative">
				{#if bookmarkHint}
					{#key bookmarkHintCount}
						<div class="bookmark-hint font-pixelify" role="status">{bookmarkHint}</div>
					{/key}
				{/if}
				<button class="icon-btn" aria-label="Save" aria-pressed={saved} onclick={toggleSaved}>
					<Bookmark
						size={24}
						class={iconClass}
						color={saved ? BLUE : '#fff'}
						fill={saved ? BLUE : 'none'}
					/>
				</button>
			</div>
		</div>

		<p class="m-0 px-4 pt-3 type-body-1 text-graydark-12">
			<span class="font-700">cyberuci</span>
			Please follow our social media for frequent, cyber-related updates!
		</p>

		{#each comments as comment, i (i)}
			<p class="m-0 px-4 pt-2 type-body-1 text-graydark-12">
				<span class="font-700">panteater</span>
				{comment}
			</p>
		{/each}

		{#if commenting}
			<form class="flex gap-2 px-4 pt-3" onsubmit={submitComment}>
				<!-- svelte-ignore a11y_autofocus -->
				<input
					class="comment-input"
					type="text"
					placeholder="Add a comment as panteater…"
					maxlength="200"
					autofocus
					bind:value={commentText}
				/>
				<button class="post-btn" type="submit" disabled={!commentText.trim()}>Post</button>
			</form>
		{/if}

		<div class="pb-4"></div>
	</div>

	<div class="grid items-start gap-y-6 lg:grid-cols-16">
		<div class="flex items-center gap-2 lg:col-start-1 lg:col-end-5">
			<BadgeQuestionMark size={18} />
			<h2 bind:this={whatWeDoHeader} class="m-0 type-label font-550">WHAT WE DO</h2>
		</div>
		<div class="max-w-prose type-body-2 text-2 lg:col-start-5 lg:col-end-17 space-y-4">
			<p class="m-0">{data.intro}</p>
			<p class="m-0">
				We turn club events, competitions, and projects into short-form videos, reels, and posts
				that show what Cyber@UCI is about. Working alongside Graphics and Outreach, we keep our
				Instagram and TikTok active and make cybersecurity approachable to new members.
			</p>
		</div>
	</div>

	<div class="grid mt-24 items-start gap-y-6 lg:grid-cols-16">
		<div class="flex items-center gap-2 lg:col-start-1 lg:col-end-5">
			<ChartNoAxesColumn size={18} />
			<h2 class="m-0 type-label font-550">OUR METRICS</h2>
		</div>
		<div class="w-full lg:col-start-5 lg:col-end-17">
			<!-- Chart area: left border is the y-axis, bottom border is the x-axis -->
			<div class="border-current border-b-2 border-l-2 py-3 space-y-3">
				{#each metrics as metric (metric.name)}
					<div
						class="metric-bar h-12 flex items-center gap-3 rounded-lg px-4 {metric.colors}"
						style:--bar-width="{(metric.count / maxMetricCount) * 100}%"
					>
						<a
							class="metric-link"
							href={metric.href}
							target="_blank"
							rel="noopener noreferrer"
							aria-label="Cyber@UCI on {metric.name}"
						>
							<svg class="size-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
								<path d={metric.icon} />
							</svg>
						</a>
						<span class="whitespace-nowrap type-body-2"
							><span class="sr-only">{metric.name}: </span>{metric.count.toLocaleString(
								'en-US'
							)}<span class="sr-only"> {metric.unit}</span></span
						>
					</div>
				{/each}
			</div>
			<div class="pt-2 text-center text-base font-550 font-sans" aria-hidden="true">
				FOLLOWERS / MEMBERS
			</div>
		</div>
	</div>

	<div class="grid mt-24 items-start gap-y-6 lg:grid-cols-16">
		<div class="flex items-center gap-2 lg:col-start-1 lg:col-end-5">
			<Workflow size={18} />
			<h2 class="m-0 type-label font-550">OUR PROCESS</h2>
		</div>
	</div>

	{#if processSteps.length > 0}
		<div class="process-content grid mt-6 w-full items-stretch gap-6 lg:grid-cols-3">
			<div
				class="instagram-reel-space flex items-center justify-center overflow-hidden border border-gray-6 rounded-lg border-dashed dark:border-graydark-6"
			>
				<video
					class="h-full w-full object-cover"
					src={reelVideo}
					aria-label="Cyber@UCI reel"
					controls
					playsinline
					preload="metadata"
					onplay={pauseOtherVideos}
				></video>
			</div>
			<div class="lg:col-span-2">
				<div
					class="process-graphic-area grid gap-6 overflow-hidden border border-gray-6 rounded-lg border-dashed p-6 md:grid-cols-2 dark:border-graydark-6"
					aria-live="polite"
					aria-atomic="true"
				>
					{#key selectedProcessStep}
						<div class="process-slide flex flex-col justify-center gap-4">
							<p class="m-0 type-label text-blue-9 font-550">
								STEP {selectedProcessStep + 1} / {processSteps.length}
							</p>
							<h3 class="m-0 type-heading-1">{selectedStep.title}</h3>
							<p class="m-0 type-body-2 text-2">{selectedStep.description}</p>
						</div>
						<div
							class="process-slide min-h-64 flex items-center justify-center overflow-hidden rounded-lg bg-gray-3 dark:bg-graydark-3"
						>
							{#if selectedStep.image}
								<img
									src={selectedStep.image.src}
									alt={selectedStep.image.alt}
									class="h-full w-full object-cover"
								/>
							{:else}
								<p class="m-0 type-label text-2">Photo coming soon</p>
							{/if}
						</div>
					{/key}
				</div>
				<div class="process-timeline py-4">
					<div
						class="w-full flex items-center"
						style:--step-count={processSteps.length}
						role="group"
						aria-label="Process steps"
					>
						{#each processSteps as step, index (step.title)}
							<button
								type="button"
								class="process-step text-white hexagon flex flex-shrink-0 items-center justify-center border-none type-label"
								class:process-pulse={index === selectedProcessStep}
								class:bg-blue-12={index === selectedProcessStep}
								class:bg-blue-9={index !== selectedProcessStep}
								aria-label={step.title}
								aria-pressed={index === selectedProcessStep}
								onclick={() => (selectedProcessStep = index)}
							>
								<span class="process-step-number text-white">{index + 1}</span>
							</button>
							{#if index < processSteps.length - 1}
								<div class="h-1 min-w-0 flex-1 bg-blue-7" aria-hidden="true"></div>
							{/if}
						{/each}
					</div>
				</div>
			</div>
		</div>
	{/if}
</div>

<style>
	.process-content {
		max-width: none;
	}

	.process-content > div:last-child {
		display: flex;
		flex-direction: column;
		height: 100%;
	}

	.process-graphic-area {
		min-height: 500px;
		flex: 1;
		width: 100%;
	}

	.instagram-reel-space {
		aspect-ratio: 9 / 16;
		min-height: 600px;
	}

	.process-step {
		/* Regular hexagon: height = width × 2/√3, so all six sides are equal */
		width: 3rem;
		height: calc(3rem * 1.1547);
		padding: 0;
		/* Uses the standalone `scale` property so hover stacks with the pulse's `transform` */
		transition:
			scale 0.35s cubic-bezier(0.34, 1.56, 0.64, 1),
			filter 0.2s ease;
		cursor: pointer;
		clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
		display: flex;
		align-items: center;
		justify-content: center;
		border: none;
	}

	.process-step.hexagon {
		border-radius: 0;
	}

	.process-step-number {
		color: white;
		transition: scale 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
	}

	.process-step:hover,
	.process-step:focus-visible {
		scale: 1.3;
		filter: brightness(1.25);
	}

	.process-step:hover .process-step-number,
	.process-step:focus-visible .process-step-number {
		scale: 1.15;
	}

	.process-slide {
		animation: slide-in 0.35s ease-out;
	}

	@keyframes slide-in {
		from {
			opacity: 0;
			translate: 0 0.5rem;
		}
	}

	.process-step:focus-visible {
		outline: 3px solid #68a9ea;
		outline-offset: 3px;
	}

	.process-next {
		animation: process-pulse 1s ease-in-out infinite;
	}

	.process-pulse {
		animation: process-pulse 1.5s ease-in-out infinite;
	}

	@keyframes process-pulse {
		0%,
		100% {
			transform: scale(1);
		}
		50% {
			transform: scale(1.25);
		}
	}

	.metric-bar {
		width: var(--bar-width);
		/* Never shrink below what this bar's own icon + label need */
		min-width: fit-content;
		max-width: 100%;
	}

	.metric-link {
		display: inline-flex;
		flex-shrink: 0;
		color: inherit;
		transition: transform 0.2s ease;
	}

	.metric-link:hover,
	.metric-link:focus-visible {
		transform: scale(1.2);
	}

	@media (prefers-reduced-motion: reduce) {
		.process-next,
		.process-pulse,
		.process-next .process-step-number,
		.process-pulse .process-step-number,
		.process-slide {
			animation: none;
		}

		.metric-link,
		.process-step,
		.process-step-number {
			transition: none;
		}
	}

	.icon-btn {
		display: inline-flex;
		padding: 0;
		border: none;
		background: none;
		cursor: pointer;
	}

	.comment-input {
		flex: 1;
		padding: 0.5rem 0.75rem;
		border: 1px solid #444;
		border-radius: 0.5rem;
		background: #111;
		color: #fff;
	}

	.post-btn {
		border: none;
		background: none;
		color: #3b82f6;
		font-weight: 600;
		cursor: pointer;
	}

	.post-btn:disabled {
		opacity: 0.4;
		cursor: default;
	}

	.bookmark-hint {
		position: absolute;
		right: 0;
		bottom: calc(100% + 0.25rem);
		color: #3b82f6;
		font-size: 1.25rem;
		white-space: nowrap;
		pointer-events: none;
		opacity: 0;
		animation: hint-float 2.2s ease-out forwards;
	}

	@keyframes hint-float {
		0% {
			opacity: 0;
			transform: translateY(12px);
		}
		20% {
			opacity: 1;
			transform: translateY(0);
		}
		70% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: translateY(-24px);
		}
	}

	.reels {
		--reel-gap: 1.5rem;
		--reel-cols: var(--reel-count);
		/* ~18rem covers the card header, action row, caption and padding */
		max-width: calc(
			(100svh - 18rem) * 9 / 16 * var(--reel-cols) + (var(--reel-cols) - 1) * var(--reel-gap)
		);
	}

	/* On narrow screens, wrap the reels into rows of two instead of squeezing them into one row */
	@media (max-width: 639px) {
		.reels {
			--reel-gap: 0.75rem;
			--reel-cols: var(--reel-cols-sm);
		}
	}

	.reel-grid {
		display: grid;
		grid-template-columns: repeat(var(--reel-cols), 1fr);
		gap: var(--reel-gap);
	}

	.reel-link {
		transition:
			background-color 0.2s ease,
			scale 0.2s ease;
	}

	.reel-link:hover,
	.reel-link:focus-visible {
		background-color: rgb(0 0 0 / 0.85);
		scale: 1.1;
	}

	.heart-overlay {
		position: absolute;
		inset: 0;
		gap: var(--reel-gap);
		z-index: 10;
		display: grid;
		grid-template-columns: repeat(var(--reel-cols), 1fr);
		grid-auto-rows: 1fr;
		pointer-events: none;
	}

	.heart-cell {
		display: flex;
		align-items: center;
		justify-content: center;
	}

	:global(.heart-pop) {
		opacity: 0;
		animation: heart-pop 1.2s ease-out forwards;
		filter: drop-shadow(0 0 8px #3b82f6);
	}

	@keyframes heart-pop {
		0% {
			opacity: 0;
			transform: scale(0);
		}
		25% {
			opacity: 1;
			transform: scale(1.3);
		}
		40% {
			transform: scale(1);
		}
		80% {
			opacity: 1;
			transform: scale(1);
		}
		100% {
			opacity: 0;
			transform: scale(1.1) translateY(-20px);
		}
	}
</style>
