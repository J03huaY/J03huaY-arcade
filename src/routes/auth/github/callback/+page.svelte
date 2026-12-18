<script>
	// data: { error } from load (load only returns when the login failed)
	let { data } = $props();
</script>

<svelte:head>
	<title>GitHub login — Hanfei Yang</title>
</svelte:head>

<h1>GitHub login failed</h1>

<p class="error" role="alert">{data.error}</p>

<p><a href="/login">Back to log in</a></p>

<style>
	.error {
		max-width: 24rem;
		padding: var(--space-3);
		border: 2px solid #b3261e;
		border-radius: var(--radius);
		background-color: #fdecea;
		color: #b3261e;
		font-weight: 600;
	}

	a {
		display: inline-block;
		min-height: 44px;
		padding-block: var(--space-3);
	}
</style>
