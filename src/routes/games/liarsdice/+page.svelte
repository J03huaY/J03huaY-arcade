<!-- Liar's Dice lobby: a button that creates a room. -->
<script>
	import { enhance } from '$app/forms';
	let { form } = $props();

	let pending = $state(null);

	/**
	 * Builds the function for use:enhance on one form, remembering which form it was.
	 * @param {string} key  'create'
	 */
	function sending(key) {
		return () => {
			pending = key;
			return async ({ update }) => {
				await update();
				pending = null;
			};
		};
	}
</script>
<svelte:head>
	<title>Liar's Dice — Hanfei Yang</title>
</svelte:head>
<h1>Liar's Dice</h1>
{#if form?.error}
	<p class="form-error" role="alert">{form.error}</p>
{/if}

<form method="POST" action="?/create" use:enhance={sending('create')}>
	<button type="submit" disabled={pending !== null}>
		{pending === 'create' ? 'Creating room…' : 'New room'}
	</button>
</form>

<style>
	.form-error {
		max-width: 40rem;
		padding: var(--space-3);
		border: 2px solid #b3261e;
		border-radius: var(--radius);
		background-color: #fdecea;
		color: #b3261e;
		font-weight: 600;
	}
</style>
