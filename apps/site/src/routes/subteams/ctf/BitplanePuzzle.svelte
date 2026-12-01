<script lang="ts">
	import { onMount, tick, untrack } from 'svelte';
	import { CircleCheck, CircleX } from 'lucide-svelte';
	import { asset } from '$app/paths';
	import { bitPlane, checkFlag } from './challenge';

	const channels = [
		{ value: -1, name: 'All' },
		{ value: 0, name: 'Red' },
		{ value: 1, name: 'Green' },
		{ value: 2, name: 'Blue' }
	];

	let canvas: HTMLCanvasElement;
	let context: CanvasRenderingContext2D;
	let pixels = $state<ImageData>();
	let failed = $state(false);
	let channel = $state(-1);
	let bit = $state(7);
	let flag = $state('');
	let message = $state('');
	let solved = $state(false);
	const ready = $derived(pixels !== undefined);

	const channelName = $derived(
		channels.find((option) => option.value === channel)!.name.toLowerCase()
	);
	const command = $derived(
		channel < 0
			? 'magick display anteater.png'
			: `magick anteater.png -fx 'mod(floor(round(255*u.${channelName[0]})/2^${bit}),2)' ${channelName}-bit-${bit}.png`
	);
	const outputName = $derived(channel < 0 ? 'anteater.png' : `${channelName}-bit-${bit}.png`);
	let history = $state<string[]>([]);
	let terminal: HTMLElement;

	$effect(() => {
		if (!ready) return;
		const entry = command;
		untrack(() => history.push(entry));
		tick().then(() => {
			terminal.scrollTop = terminal.scrollHeight;
		});
	});

	const transitionDuration = 450;

	$effect(() => {
		if (!pixels) return;
		const target =
			channel < 0
				? pixels
				: new ImageData(bitPlane(pixels.data, channel, bit), pixels.width, pixels.height);

		if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
			context.putImageData(target, 0, 0);
			return;
		}

		const plane = document.createElement('canvas');
		plane.width = pixels.width;
		plane.height = pixels.height;
		plane.getContext('2d')!.putImageData(target, 0, 0);

		const size = Math.max(4, Math.round(pixels.width / 120));
		const blocks = [];
		for (let y = 0; y < pixels.height; y += size) {
			for (let x = 0; x < pixels.width; x += size) {
				blocks.push({ x, y, time: 0.6 * Math.random() + 0.4 * (y / pixels.height) });
			}
		}
		blocks.sort((a, b) => a.time - b.time);

		let start: number;
		let next = 0;
		let frame = requestAnimationFrame(function step(now) {
			start ??= now;
			const progress = Math.min(1, (now - start) / transitionDuration);
			while (next < blocks.length && (blocks[next].time <= progress || progress === 1)) {
				const { x, y } = blocks[next++];
				context.drawImage(plane, x, y, size, size, x, y, size, size);
			}
			if (progress < 1) frame = requestAnimationFrame(step);
		});
		return () => cancelAnimationFrame(frame);
	});

	onMount(() => {
		context = canvas.getContext('2d')!;
		const image = new Image();
		image.onload = () => {
			canvas.width = image.naturalWidth;
			canvas.height = image.naturalHeight;
			context.drawImage(image, 0, 0);
			pixels = context.getImageData(0, 0, canvas.width, canvas.height);
		};
		image.onerror = () => {
			failed = true;
		};
		image.src = asset('ctf/anteater.png');
		return () => {
			image.onload = null;
			image.onerror = null;
		};
	});

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		solved = await checkFlag(flag);
		message = solved ? 'Correct!' : 'Incorrect flag.';
	}
</script>

<div class="puzzle-card">
	<div class="overflow-hidden border border-[#858585] rounded-lg border-solid bg-[#000]">
		<p class="px-4 type-label text-2">ctf@cyberuci</p>
		<hr class="m-0 border-0 border-t border-[#3d3d3d] border-solid" />

		<div class="px-5 pt-5 sm:px-6 sm:pt-6">
			<h2 id="challenge-title" class="m-0 type-label font-550">How to Play</h2>
			<p class="mb-0 mt-3 max-w-prose type-body-1 text-2">
				Choose a color channel and move the bit slider to reveal hidden parts of the image. Combine
				what you find into a flag and submit it below.
			</p>
		</div>

		<div class="puzzle-layout grid items-start gap-6 p-5 sm:p-6">
			<div class="min-w-0">
				<fieldset disabled={!ready} class="m-0 min-w-0 border-0 p-0">
					<legend class="mb-3 type-label">Color channel</legend>
					<div class="flex flex-wrap gap-4">
						{#each channels as option (option.value)}
							<label class="flex cursor-pointer items-center gap-2 type-label"
								><input
									type="radio"
									class="channel-radio"
									name="channel"
									value={option.value}
									bind:group={channel}
								/>{option.name}</label
							>
						{/each}
					</div>
					<label for="bit-plane" class="mt-5 block type-label">Bit plane: {bit}</label>
					<input
						id="bit-plane"
						type="range"
						min="0"
						max="7"
						bind:value={bit}
						disabled={channel < 0}
						class="my-3 w-full accent-blue-9"
					/>
				</fieldset>
				<section
					aria-label="Shell command history"
					class="mt-5 border border-gray-11 rounded-lg border-solid bg-[#000] p-5 type-label sm:p-6"
				>
					<div bind:this={terminal} class="h-64 overflow-y-auto font-sans">
						<div class="flex flex-col gap-1.5">
							{#each history as entry, index (index)}
								<p class="m-0 break-words">
									<span class="text-bluedark-11" aria-hidden="true">$</span>
									<code class="font-inherit">{entry}</code>
								</p>
							{/each}
							<p class="m-0 text-bluedark-11" aria-hidden="true">
								$ <span class="shell-cursor">▊</span>
							</p>
						</div>
					</div>
				</section>
				<form onsubmit={submit} class="mt-5">
					<label for="ctf-flag" class="mb-2 block type-label">Your flag</label>
					<div class="flex flex-wrap gap-3">
						<input
							id="ctf-flag"
							bind:value={flag}
							required
							maxlength="128"
							placeholder={'p3tr{...}'}
							spellcheck="false"
							autocomplete="off"
							autocapitalize="off"
							class="min-w-0 w-full flex-[1_1_100%] border border-gray-6 rounded border-solid background px-3 py-3 type-label text dark:border-graydark-6"
						/>
						<button
							type="submit"
							disabled={!ready || !flag.trim()}
							class="cursor-pointer rounded border-none bg-blue-9 px-5 py-3 type-label text-gray-1 transition-colors disabled:cursor-not-allowed hover:bg-blue-10 disabled:opacity-50"
							>Check flag</button
						>
						<p
							role="status"
							aria-live="polite"
							class="m-0 flex items-center gap-2 type-label"
							class:text-blue-11={solved}
							class:dark:text-bluedark-11={solved}
						>
							{#if message}
								{#if solved}<CircleCheck size={18} aria-hidden="true" />{:else}<CircleX
										size={18}
										aria-hidden="true"
									/>{/if}
								<span>{message}</span>
							{/if}
						</p>
					</div>
				</form>
			</div>
			<div class="min-w-0">
				<div class="mb-3 flex items-center justify-between gap-3 type-label text-2">
					<span>Image preview</span><span>{outputName}</span>
				</div>
				<div class="overflow-hidden rounded background-3" aria-busy={!ready && !failed}>
					<canvas
						bind:this={canvas}
						class="block aspect-[2000/1499] h-auto w-full"
						aria-label="Anteater puzzle image showing the command result"
					></canvas>
				</div>
				{#if failed}
					<p role="alert" class="type-body-1">Could not load the image. Reload to retry.</p>
				{/if}
			</div>
		</div>
	</div>
</div>

<style>
	.puzzle-card {
		container-type: inline-size;
	}

	@container (min-width: 36rem) {
		.puzzle-layout {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
		}
	}

	.shell-cursor {
		animation: blink 1s step-start infinite;
	}

	@keyframes blink {
		50% {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.shell-cursor {
			animation: none;
		}
	}

	.channel-radio {
		@apply m-0 size-4 grid shrink-0 cursor-pointer appearance-none place-items-center border border-gray-7 border-solid bg-transparent dark:border-graydark-7;
	}

	.channel-radio::before {
		content: '';
		@apply size-2.5 bg-blue-9 opacity-0;
	}

	.channel-radio:checked {
		@apply border-blue-9;
	}

	.channel-radio:checked::before {
		@apply opacity-100;
	}

	:where(button, input):focus-visible {
		@apply outline-2 outline-solid outline-offset-3 outline-blue-11 dark:outline-bluedark-11;
	}
</style>
