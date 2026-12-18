<!-- Errors on the Liar's Dice pages: a room that does not exist (404), a game that started
     without you (409), or a game server that cannot be reached (503). Without this file SvelteKit
     shows its own bare page, which has no <title> and no way back. -->
<script>
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>Liar's Dice error — Hanfei Yang</title>
</svelte:head>

<h1>Liar's Dice</h1>

<div class="error" role="alert">
	<p><strong>{page.status}</strong>: {page.error?.message ?? 'Something went wrong'}</p>
	{#if page.status === 409}
		<p>This game started without you. <a href="/games/liarsdice">Make a new room</a> instead.</p>
	{:else if page.status === 404}
		<p>Check the link you were sent, or <a href="/games/liarsdice">make a new room</a>.</p>
	{:else}
		<p>Try again in a moment, or <a href="/games/liarsdice">go back to Liar's Dice</a>.</p>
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
