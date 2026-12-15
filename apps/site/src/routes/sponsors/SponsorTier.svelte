<script lang="ts">
	import type { PageData } from './$types';
	import { client } from '#lib/sanity/sanityClient';
	import { createImageUrlBuilder as imageUrlBuilder } from '@sanity/image-url';

	const builder = imageUrlBuilder(client);

	interface Props {
		sponsorTier: NonNullable<PageData['sponsors']['gold']>;
		boxed?: boolean;
		photos?: boolean;
		featured?: boolean;
		label?: string;
		badge?: string;
		mascot?: string;
		link?: string;
	}

	const {
		sponsorTier,
		boxed = false,
		photos = false,
		featured = false,
		label = '',
		badge = '',
		mascot = '',
		link = ''
	}: Props = $props();
</script>

{#if featured}
	<div class="mx-auto mt-16 max-w-4xl flex flex-col gap-6">
		{#each sponsorTier as { _id, logo, logoDark, name, since } (_id)}
			<div class="relative rounded-2xl bg-[#191919] px-3 pb-[20px] pt-4">
				{#if mascot}
					<img
						src={mascot}
						alt=""
						class="pointer-events-none absolute hidden h-[220px] -right-1 -top-3.5 md:block"
					/>
				{/if}
				<div
					class="ml-2 w-fit flex items-center gap-1.5 rounded-xl bg-gradient-to-r px-3 py-2.5 text-base text-[#191919] font-bold leading-5 font-sans {badge}"
					style="word-spacing: -0.15em;"
				>
					<span
						aria-hidden="true"
						class="inline-block size-[21px] bg-[#191919]"
						style="mask: url(/trophy.svg) center / contain no-repeat; -webkit-mask: url(/trophy.svg) center / contain no-repeat;"
					></span>
					{label}
				</div>

				<div class="mt-2 flex flex-wrap items-center gap-7 pl-3.5">
					<img
						class="h-15 max-w-lg object-contain dark:hidden"
						src={builder.image(logo).width(1024).url()}
						alt={name}
					/>
					<img
						class="h-15 max-w-lg object-contain"
						src={builder
							.image(logoDark ? logoDark : logo)
							.width(1024)
							.url()}
						alt={name}
					/>
					<div class="h-[50px] w-0.5 bg-gray-12 dark:bg-graydark-12"></div>
					<p class="text-[21px] font-sans">[Since {since.substring(0, 4)}]</p>
				</div>

				{#if link}
					<a
						href={link}
						target="_blank"
						rel="noopener noreferrer"
						class="mb-2 ml-[26px] mt-1 inline-block text-[15px] text-2 font-sans underline underline-offset-4"
					>
						Visit {name} →
					</a>
				{/if}
			</div>
		{/each}
	</div>
{:else}
	<div class="grid auto-rows-fr grid-cols-[repeat(auto-fit,15rem)] justify-center gap-8">
		{#each sponsorTier as { _id, logo, logoDark, name, since, note } (_id)}
			<div
				class={['w-60', boxed && 'rounded-3xl bg-gradient-to-b from-graydark-2 to-bluedark-3 p-5']}
			>
				<div class="h-30 w-full">
					<img
						class={[
							'mx-auto block dark:hidden',
							photos
								? 'size-30 rounded-xl object-cover'
								: 'h-full max-w-full rounded-xl object-contain'
						]}
						src={builder.image(logo).width(1024).url()}
						alt={name}
					/>
					<img
						class={[
							'mx-auto block',
							photos
								? 'size-30 rounded-xl object-cover'
								: 'h-full max-w-full rounded-xl object-contain'
						]}
						src={builder
							.image(logoDark ? logoDark : logo)
							.width(1024)
							.url()}
						alt={name}
					/>
				</div>
				<p class="my-2 mt-8 text-center type-label">{name}</p>
				<p class="my-2 text-center type-label text-2">Since {since.substring(0, 4)}</p>
				{#if note}
					<p class="my-2 mt-6 text-center type-label text-2">{note}</p>
				{/if}
			</div>
		{/each}
	</div>
{/if}
