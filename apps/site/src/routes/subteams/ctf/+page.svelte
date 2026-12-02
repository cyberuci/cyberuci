<script lang="ts">
	import Title from '#lib/common/components/Title.svelte';
	import { Trophy } from 'lucide-svelte';
	import BitplanePuzzle from './BitplanePuzzle.svelte';

	import type { PageData } from './$types';
	import type { CtfRating } from './ctftime.server';

	let { data }: { data: PageData } = $props();
	const visibleResults = 4;
	const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 });
	function rankingStats(rating: CtfRating) {
		return [
			{ label: 'World ranking', value: rating.place === null ? '—' : `#${rating.place}` },
			{
				label: 'US ranking',
				value: rating.countryPlace === null ? '—' : `#${rating.countryPlace}`
			},
			{ label: 'Rating points', value: rating.points === null ? '—' : number.format(rating.points) }
		];
	}
</script>

<svelte:head>
	<title>Capture the Flag — Cyber @ UCI</title>
	<meta
		name="description"
		content="Cyber @ UCI's Capture the Flag team. Competitions, writeups, and security puzzles."
	/>
</svelte:head>

<div class="my-40 space-x">
	<Title title="Capture the Flag" />
	<p class="mb-16 max-w-prose type-body-1 text-2">
		{data.intro}
	</p>
	<section aria-labelledby="challenge-title">
		<BitplanePuzzle />
	</section>
	<section class="grid mt-24 items-start gap-y-6 lg:grid-cols-16" aria-labelledby="seasons-title">
		<div class="lg:col-start-1 lg:col-end-5">
			<div class="flex items-center gap-2">
				<Trophy size={18} aria-hidden="true" />
				<h2 id="seasons-title" class="m-0 type-label font-550">OUR SEASONS</h2>
			</div>
			<a href={data.teamUrl} class="mt-4 inline-block type-label text-blue-11 dark:text-bluedark-11"
				>CTFtime ↗</a
			>
		</div>
		<div class="min-w-0 lg:col-start-5 lg:col-end-17">
			{#each data.seasons as season (season.year)}
				{@const year = season.year}
				<section
					class="season grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4"
					aria-labelledby="season-{year}"
				>
					<div class="grid row-span-2 grid-rows-subgrid justify-items-center" aria-hidden="true">
						<div class="relative h-full flex items-center justify-center">
							<span class="absolute h-full w-px background-4"></span>
							<span class="relative size-2 rounded-full bg-blue-9"></span>
						</div>
						<span class="h-full w-px background-4"></span>
					</div>
					<h3 id="season-{year}" class="m-0 type-heading-1">{year}</h3>
					<div class="season-results min-w-0 pb-10 pt-5">
						{#if season.rating}
							<dl class="grid grid-cols-1 mb-6 mt-0 gap-4 sm:grid-cols-3">
								{#each rankingStats(season.rating) as stat (stat.label)}
									<div>
										<dt class="type-label text-2">{stat.label}</dt>
										<dd class="m-0 mt-2 type-heading-1">{stat.value}</dd>
									</div>
								{/each}
							</dl>
						{/if}
						{#if season.results.length}
							<div class="grid grid-cols-1 gap-3 lg:grid-cols-4 sm:grid-cols-2">
								{#each season.results.slice(0, visibleResults) as result (result.eventId)}{@render resultCard(
										result
									)}{/each}
							</div>
							{#if season.results.length > visibleResults}
								<details class="mt-4">
									<summary class="cursor-pointer type-label text-blue-11 dark:text-bluedark-11"
										>More results ({season.results.length - visibleResults})</summary
									>
									<div class="grid grid-cols-1 mt-4 gap-3 lg:grid-cols-4 sm:grid-cols-2">
										{#each season.results.slice(visibleResults) as result (result.eventId)}{@render resultCard(
												result
											)}{/each}
									</div>
								</details>
							{/if}
						{:else}
							<p class="m-0 type-body-1 text-2">
								{season.unavailable
									? 'Results are currently unavailable.'
									: 'No results listed for this season.'}
							</p>
						{/if}
						{#if season.stale}<p class="mb-0 type-label text-2">
								Showing last available data.
							</p>{/if}
					</div>
				</section>
			{/each}
		</div>
	</section>
</div>

{#snippet resultCard(result: PageData['seasons'][number]['results'][number])}
	<div
		class="block border border-gray-4 rounded-lg border-solid background-2 p-4 text no-underline transition-colors dark:border-graydark-4 hover:border-blue-7 dark:hover:border-bluedark-7"
	>
		<div class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
			<p class="m-0 type-heading-1 text-blue-11 dark:text-bluedark-11">
				#{result.divisionResult?.place ?? result.place}
			</p>
			{#if result.divisionResult}
				<span class="type-label text-2">{result.divisionResult.division} division</span>
			{/if}
		</div>
		<p class="mb-2 mt-3 type-body-1">
			<a
				href="https://ctftime.org/event/{result.eventId}/"
				class="text no-underline hover:underline">{result.title}</a
			>
		</p>
		{#if result.divisionResult?.scoreboardUrl}
			<a
				href={result.divisionResult.scoreboardUrl}
				class="mb-2 inline-block type-label text-blue-11 dark:text-bluedark-11"
				>Division scoreboard ↗</a
			>
		{/if}
		<p class="m-0 type-label text-2">{number.format(result.points)} CTFtime pts</p>
	</div>
{/snippet}

<style>
	.season:last-child .season-results {
		@apply pb-0;
	}
</style>
