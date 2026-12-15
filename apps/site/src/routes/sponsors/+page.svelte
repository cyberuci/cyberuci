<script lang="ts">
	import type { PageProps } from './$types';
	import Title from '#lib/common/components/Title.svelte';
	import SponsorTier from './SponsorTier.svelte';

	const { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Sponsors — Cyber @ UCI</title>
</svelte:head>

{#snippet sectionHeader(title: string, subtitle: string)}
	<div class="mb-8 mt-15 flex flex-col items-center gap-1 text-center">
		<div class="flex items-center gap-8">
			<div class="h-0.5 w-16 bg-gray-12 dark:bg-graydark-12"></div>
			<h2 class="text-2xl font-bold leading-none font-sans">{title}</h2>
			<div class="h-0.5 w-16 bg-gray-12 dark:bg-graydark-12"></div>
		</div>
		<p class="text-sm text-2 font-sans">{subtitle}</p>
	</div>
{/snippet}

<main class="my-40 space-x">
	<Title title="Our Sponsors" />
	<p class="max-w-md text-2 font-sans -mt-12">
		Through the support of our sponsors, Cyber@UCI can continue to foster innovation, build skills,
		and create opportunities in Cybersecurity.
	</p>
	<div class="mt-10 h-1 w-14 bg-bluedark-11"></div>
	{#if data.sponsors.gold}
		<SponsorTier
			sponsorTier={data.sponsors.gold}
			featured
			label="GOLD TIER"
			badge="from-[#f5c842] to-[#d9a520]"
			mascot="/gold_tier_anteater.png"
			link="https://nightwing.com/"
		/>
	{/if}
	{#if data.sponsors.silver}
		<SponsorTier
			sponsorTier={data.sponsors.silver}
			featured
			label="SILVER TIER"
			badge="from-[#F6CE46] to-[#BD9131]"
		/>
	{/if}
	{#if data.sponsors.special}
		{@render sectionHeader('Special Thanks', 'We’re grateful for the continued support!')}
		<SponsorTier sponsorTier={data.sponsors.special} boxed />
	{/if}
	{#if data.sponsors.mentors}
		{@render sectionHeader('Mentors & Coaches', 'Thanks for your guidance and support!')}
		<SponsorTier sponsorTier={data.sponsors.mentors} boxed />
	{/if}
</main>
