<script>
	// One icon per square state. Each state has its own SHAPE, not only its own colour,
	// so hit / miss / sunk can be told apart without seeing colour:
	//   miss: a small ring      hit: an X      sunk: a white X on a dark filled square
	//   ship: a solid rounded block (only on your own board)
	/** @type {{ state: 'sunk' | 'hit' | 'miss' | 'ship' | 'empty' }} */
	let { state } = $props();
</script>

{#if state !== 'empty'}
	<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" class={state}>
		{#if state === 'ship'}
			<rect x="3" y="3" width="18" height="18" rx="4" />
		{:else if state === 'miss'}
			<circle cx="12" cy="12" r="5" />
		{:else if state === 'hit'}
			<path d="M5 5 L19 19 M19 5 L5 19" />
		{:else if state === 'sunk'}
			<rect x="2" y="2" width="20" height="20" rx="3" />
			<path d="M6 6 L18 18 M18 6 L6 18" />
		{/if}
	</svg>
{/if}

<style>
	svg {
		width: 75%;
		height: 75%;
		display: block;
	}

	.ship rect {
		fill: #3a4a63;
	}

	.miss circle {
		fill: none;
		stroke: #4a4540;
		stroke-width: 2.5;
	}

	.hit path {
		stroke: #b3261e;
		stroke-width: 3.5;
		stroke-linecap: round;
	}

	.sunk rect {
		fill: #1a1715;
	}

	.sunk path {
		stroke: #ffffff;
		stroke-width: 3;
		stroke-linecap: round;
	}
</style>
