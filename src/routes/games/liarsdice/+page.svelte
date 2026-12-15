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
<h1>Liar's Dice</h1>
{#if form?.error}
	<p class="form-error" role="alert">{form.error}</p>
{/if}

<form method="POST" action="?/create" use:enhance={sending('create')}>
	<button type="submit" disabled={pending !== null}>
		{pending === 'create' ? 'Creating room…' : 'New room'}
	</button>
</form>