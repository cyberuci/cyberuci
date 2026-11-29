<script lang="ts">
	import Tier from './Tier.svelte';
	import Event from './Event.svelte';
	import AchievementTimeline from './timeline/AchievementTimeline.svelte';

	import type { PageData } from './$types';
	import PortableText from '#lib/portableText/PortableText.svelte';
	import {
		ArrowDown,
		ArrowRight,
		Download,
		Info,
		Handshake,
		CalendarDays,
		Layers,
		Sparkles,
		Mail,
		Trophy
	} from '@lucide/svelte';

	import { client } from '#lib/sanity/sanityClient';
	import { createImageUrlBuilder as imageUrlBuilder } from '@sanity/image-url';
	import Title from '#lib/common/components/Title.svelte';

	const builder = imageUrlBuilder(client);

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();
</script>

<svelte:head>
	<title>Sponsor Us — Cyber @ UCI</title>
</svelte:head>

<main>
	<!-- Hero -->
	<section class="relative space-x min-h-[calc(100svh-52px)] flex flex-col justify-center py-16">
		<Title title={data.corporatePage.hero.headline} />

		<div class="mt-4 max-w-prose type-body-2 text-gray-11 dark:text-graydark-11">
			<PortableText value={data.corporatePage.hero.description} />
		</div>
		<div class="mt-8 flex items-center justify-between gap-6">
			<div class="flex flex-wrap gap-6">
				<a
					href="#tiers"
					class="flex items-center gap-2 type-body-2 text-blue-12 decoration-none dark:text-bluedark-12 hover:decoration-underline"
				>
					<ArrowDown size={16} />
					<span class="pb-.5">View packages</span>
				</a>
				<a
					href="#contact"
					class="flex items-center gap-2 type-body-2 text-blue-12 decoration-none dark:text-bluedark-12 hover:decoration-underline"
				>
					<ArrowRight size={16} />
					<span class="pb-.5">Get in touch</span>
				</a>
			</div>
			{#if data.corporatePage.sponsorshipPackage.file.asset?.url}
				<a
					href={data.corporatePage.sponsorshipPackage.file.asset.url}
					download
					class="mr-8 flex items-center gap-2 type-body-2 text-gray-11 decoration-none dark:text-graydark-11 hover:decoration-underline"
				>
					<Download size={16} />
					<span class="pb-.5">Download PDF</span>
				</a>
			{/if}
		</div>
	</section>

	<div class="space-x py-24">
		<!-- About -->
		<div class="mb-20">
			<div class="mb-8 flex items-center gap-2 lg:col-start-1 lg:col-end-5">
				<Info size={18} />
				<h2 class="m-0 type-label font-550 uppercase">About</h2>
			</div>
			<div class="grid gap-6 sm:grid-cols-2">
				{#each data.corporatePage.about as { _key, title, description } (_key)}
					<Event
						{title}
						{description}
						padding={true}
						border={true}
						titleColor="text-blue-7"
						backgroundColor="background-3"
					/>
				{/each}
			</div>
		</div>

		<!-- Why Sponsor -->
		<div class="grid mb-20 items-start gap-y-10 lg:grid-cols-16">
			<div class="mb-8 flex items-center gap-2 lg:col-start-1 lg:col-end-5">
				<Handshake size={18} />
				<h2 class="m-0 type-label font-550 uppercase">Why sponsor</h2>
			</div>
			<div class="grid gap-6 lg:col-start-5 lg:col-end-17 sm:grid-cols-2">
				{#each data.corporatePage.whySponsor as { _key, title, description } (_key)}
					<Event
						{title}
						{description}
						padding={true}
						border={false}
						titleColor="text-blue-7"
						backgroundColor="bg-bluedark-3"
					/>
				{/each}
			</div>
		</div>

		<!-- Achievements -->
		<div class="mb-20">
			<div class="mb-8 flex items-center gap-2 lg:col-start-1 lg:col-end-5">
				<Trophy size={18} />
				<h2 class="m-0 type-label font-550 uppercase">Achievements</h2>
			</div>

			<AchievementTimeline achievements={data.corporatePage.achievements} />
		</div>

		<!-- Club Events — images flip sides on desktop so it doesn't feel too samey -->
		<div class="grid mb-20 items-start gap-y-10 lg:grid-cols-16">
			<div class="mb-8 flex items-center gap-2 lg:col-start-1 lg:col-end-5">
				<CalendarDays size={18} />
				<h2 class="m-0 type-label font-550 uppercase">Club Events</h2>
			</div>
			<div class="lg:col-start-5 lg:col-end-17">
				<div class="mb-10 mt-2 text-gray-11 dark:text-graydark-11">
					<PortableText value={data.corporatePage.clubEvents.description} />
				</div>
				<div class="block gap-x-8 gap-y-8 lg:grid sm:grid-cols-2">
					{#each data.corporatePage.clubEvents.events as { _key, title, description, image }, i (_key)}
						<!-- always show image above text on mobile -->
						<img
							class="block h-auto w-full rounded-md lg:hidden"
							src={builder.image(image).auto('format').width(1024).height(600).url()}
							alt={image.alt}
						/>
						<img
							class={`h-auto w-full rounded-md block hidden ${i % 2 == 0 ? 'lg:block' : ''}`}
							src={builder.image(image).auto('format').width(1024).height(600).url()}
							alt={image.alt}
						/>
						<Event {title} {description} />
						<img
							class={`h-auto w-full rounded-md hidden ${i % 2 == 1 ? 'lg:block' : ''}`}
							src={builder.image(image).auto('format').width(1024).height(600).url()}
							alt={image.alt}
						/>
					{/each}
				</div>
			</div>
		</div>

		<!-- Sponsorship Tiers -->
		<div id="tiers" class="mb-20">
			<div class="grid space-x items-start gap-y-4 p-0 lg:grid-cols-16">
				<div class="mb-8 flex items-center gap-2 lg:col-start-1 lg:col-end-5">
					<Layers size={18} />
					<h2 class="m-0 type-label font-550 uppercase">Sponsorship Tiers</h2>
				</div>
				<div class="mb-7 type-body-2 lg:col-start-5 lg:col-end-17 dark:text-graydark-11">
					<PortableText value={data.corporatePage.tiersDescription} />
				</div>
			</div>

			<div class="grid space-x gap-4 p-0 lg:grid-cols-4 sm:grid-cols-2">
				{#each data.corporatePage.tiers as { _key, name, price, inheritedPerks, perks, color } (_key)}
					<Tier {name} {price} {inheritedPerks} {perks} {color} />
				{/each}
			</div>
		</div>

		<!-- Additional Opportunities + Contact -->
		<div id="contact" class="grid space-x gap-20 p-0 lg:grid-cols-2">
			<div>
				<div class="mb-8 flex items-center gap-2 lg:col-start-1 lg:col-end-5">
					<Sparkles size={18} />
					<h2 class="m-0 type-label font-550 uppercase">Additional Opportunities</h2>
				</div>
				<div class="mb-8 text-gray-11 dark:text-graydark-11">
					<PortableText value={data.corporatePage.additionalOpportunitiesDescription} />
				</div>
				<div class="grid gap-4 sm:grid-cols-2">
					{#each data.corporatePage.additionalOpportunities as { _key, title, description } (_key)}
						<Event {title} {description} padding={false} border={false} titleColor="text-blue-7" />
					{/each}
				</div>
			</div>

			<div>
				<div class="mb-8 flex items-center gap-2 lg:col-start-1 lg:col-end-5">
					<Mail size={18} />
					<h2 class="m-0 type-label font-550 uppercase">Contact Us</h2>
				</div>
				<div class="grid gap-8 sm:grid-cols-2">
					{#each data.corporatePage.contacts as contact (contact._key)}
						<div>
							<p class="mb-2 type-body-1"><b>{contact.label}</b></p>
							<a
								href={contact.href}
								class="type-body-1 text-blue-12 decoration-none dark:text-bluedark-12 hover:decoration-underline"
							>
								{contact.value}
							</a>
						</div>
					{/each}
				</div>
			</div>
		</div>
	</div>
</main>
