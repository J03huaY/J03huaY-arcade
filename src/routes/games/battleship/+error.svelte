<script>
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>Battleship error — Hanfei Yang</title>
</svelte:head>

<h1>Battleship</h1>

<div class="error" role="alert">
	<p><strong>{page.status}</strong>: {page.error?.message ?? 'Something went wrong'}</p>
	{#if page.status === 401}
		<p>This game is still being played. <a href="/login">Log in</a> to see it.</p>
	{:else}
		<p>Try again in a moment, or <a href="/games/battleship">go back to the games list</a>.</p>
	{/if}
</div>

<style>
	.error {
		max-width: var(--measure);
		padding: var(--space-4);
		border: 2px solid #b3261e;
		border-radius: var(--radius);
		background-color: #fdecea;
		color: var(--color-heading);
	}

	a {
		display: inline-block;
		min-height: 44px;
		padding-block: var(--space-3);
	}
</style>
