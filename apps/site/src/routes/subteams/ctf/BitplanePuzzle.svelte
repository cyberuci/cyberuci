<script lang="ts">
	import { onMount } from 'svelte';
	import { CircleCheck, CircleX, Move } from 'lucide-svelte';
	import { asset } from '$app/paths';
	import { bitPlane, checkFlag } from './challenge';

	const channels = [
		{ value: -1, name: 'All' },
		{ value: 0, name: 'Red' },
		{ value: 1, name: 'Green' },
		{ value: 2, name: 'Blue' }
	];

	type LensPosition = { x: number; y: number };
	let lens = $state<LensPosition>({ x: 0, y: 0 });
	const lensDiameter = 50;
	let drag: { sample: LensPosition; pointerId: number; offsetX: number; offsetY: number } | null =
		null;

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

	function pointerPosition(event: PointerEvent) {
		const bounds = canvas.getBoundingClientRect();
		return {
			x: ((event.clientX - bounds.left) / bounds.width) * canvas.width,
			y: ((event.clientY - bounds.top) / bounds.height) * canvas.height
		};
	}

	function moveLens(sample: LensPosition, x: number, y: number) {
		sample.x = Math.max(0, Math.min(canvas.width - 1, Math.round(x)));
		sample.y = Math.max(0, Math.min(canvas.height - 1, Math.round(y)));
	}

	function startDrag(event: PointerEvent, sample: LensPosition) {
		if (event.button !== 0) return;
		const point = pointerPosition(event);
		drag = {
			sample,
			pointerId: event.pointerId,
			offsetX: point.x - sample.x,
			offsetY: point.y - sample.y
		};
		(event.currentTarget as HTMLButtonElement).setPointerCapture(event.pointerId);
	}

	function dragLens(event: PointerEvent) {
		if (!drag || drag.pointerId !== event.pointerId) return;
		const point = pointerPosition(event);
		moveLens(drag.sample, point.x - drag.offsetX, point.y - drag.offsetY);
	}

	function nudgeLens(event: KeyboardEvent, sample: LensPosition) {
		const directions: Record<string, [number, number]> = {
			ArrowLeft: [-1, 0],
			ArrowRight: [1, 0],
			ArrowUp: [0, -1],
			ArrowDown: [0, 1]
		};
		const direction = directions[event.key];
		if (!direction) return;
		event.preventDefault();
		const step = event.shiftKey ? 10 : 1;
		moveLens(sample, sample.x + direction[0] * step, sample.y + direction[1] * step);
	}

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
		context = canvas.getContext('2d', { willReadFrequently: true })!;
		const image = new Image();
		image.onload = () => {
			canvas.width = image.naturalWidth;
			canvas.height = image.naturalHeight;
			context.drawImage(image, 0, 0);
			pixels = context.getImageData(0, 0, canvas.width, canvas.height);
			lens = { x: Math.floor(canvas.width / 2), y: Math.floor(canvas.height / 2) };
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
				Choose a color channel and bit plane, then drag the circular lens around the image to reveal
				the hidden flag.
			</p>
		</div>

		<div class="puzzle-layout grid items-start gap-6 p-5 sm:p-6">
			<div class="min-w-0">
				<div class="relative overflow-hidden rounded background-3" aria-busy={!ready && !failed}>
					<img
						src={asset('ctf/anteater.png')}
						alt="Anteater using a laptop"
						class="absolute inset-0 h-full w-full"
					/>
					<canvas
						bind:this={canvas}
						class="relative block aspect-[2000/1499] h-auto w-full"
						style:clip-path={pixels
							? `ellipse(${lensDiameter / 2}% ${((lensDiameter / 2) * pixels.width) / pixels.height}% at ${(lens.x / pixels.width) * 100}% ${(lens.y / pixels.height) * 100}%)`
							: 'circle(0)'}
						aria-label="Anteater puzzle image. Use the channel and bit controls to reveal hidden text."
					></canvas>
					{#if pixels}
						<button
							type="button"
							class="inspection-lens absolute aspect-square cursor-grab touch-none select-none border-3 border-blue-9 rounded-full border-solid bg-transparent p-0 shadow-lg transition-shadow -translate-x-1/2 -translate-y-1/2 active:cursor-grabbing hover:shadow-xl"
							style:width={`${lensDiameter}%`}
							style:left={`${(lens.x / pixels.width) * 100}%`}
							style:top={`${(lens.y / pixels.height) * 100}%`}
							aria-label="Bit plane lens. Drag or use arrow keys to move; hold Shift for larger steps."
							onpointerdown={(event) => startDrag(event, lens)}
							onpointermove={dragLens}
							onpointerup={() => (drag = null)}
							onpointercancel={() => (drag = null)}
							onlostpointercapture={() => (drag = null)}
							onkeydown={(event) => nudgeLens(event, lens)}
						>
							<span
								class="text-white pointer-events-none absolute bottom-0 left-1/2 flex translate-y-1/2 items-center justify-center rounded-full bg-blue-9 p-2 type-label -translate-x-1/2"
							>
								<Move size={16} aria-hidden="true" />
							</span>
						</button>
					{/if}
				</div>
				{#if failed}
					<p role="alert" class="type-body-1">Could not load the image. Reload to retry.</p>
				{:else if !ready}
					<p role="status" class="type-label">Loading puzzle…</p>
				{/if}
			</div>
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
							class="min-w-0 w-full flex-[1_1_12rem] border border-gray-6 rounded border-solid background px-3 py-3 type-label text dark:border-graydark-6"
						/>
						<button
							type="submit"
							disabled={!ready || !flag.trim()}
							class="text-white cursor-pointer rounded border-none bg-blue-9 px-5 py-3 type-label transition-colors disabled:cursor-not-allowed hover:bg-blue-10 disabled:opacity-50"
							>Check flag</button
						>
					</div>
					<p
						role="status"
						aria-live="polite"
						class="m-0 flex items-center gap-2 type-body-1"
						class:mt-3={!!message}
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
				</form>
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
			grid-template-columns: minmax(0, 1.2fr) minmax(14rem, 1fr);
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
