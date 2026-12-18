<script>
	import { enhance } from '$app/forms';

	let { form } = $props();

	let pending = $state(false);

	function submitting() {
		pending = true;
		return async ({ update }) => {
			await update();
			pending = false;
		};
	}
</script>

<svelte:head>
	<title>Log in — Hanfei Yang</title>
</svelte:head>

<h1>Log in</h1>

<form method="POST" novalidate use:enhance={submitting}>
	{#if form?.error}
		<p class="form-error" role="alert">{form.error}</p>
	{/if}

	<div class="field">
		<label for="email">Email</label>
		<input
			id="email"
			name="email"
			type="email"
			autocomplete="email"
			required
			value={form?.email ?? ''}
		/>
		{#if form?.fields?.email}
			<p class="field-error">{form.fields.email}</p>
		{/if}
	</div>

	<div class="field">
		<label for="password">Password</label>
		<input
			id="password"
			name="password"
			type="password"
			autocomplete="current-password"
			required
		/>
		{#if form?.fields?.password}
			<p class="field-error">{form.fields.password}</p>
		{/if}
	</div>

	<button type="submit" disabled={pending}>
		{pending ? 'Logging in…' : 'Log in'}
	</button>
</form>

<!-- a normal page load, not SvelteKit's client-side navigation: /auth/github is a server route that sends the browser on to GitHub -->
<p><a href="/auth/github" data-sveltekit-reload>Log in with GitHub</a></p>

<p>Don't have an account yet? <a href="/register">Register</a></p>

<style>
	form {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		max-width: 24rem;
	}

	.field {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
	}

	label {
		font-weight: 600;
		color: var(--color-heading);
	}

	input {
		font: inherit;
		min-height: 44px;
		padding: var(--space-2) var(--space-3);
		border: 1px solid var(--color-text-muted);
		border-radius: var(--radius);
		background-color: var(--color-surface);
		color: var(--color-text);
	}

	input:focus-visible {
		outline: 3px solid var(--color-accent);
		outline-offset: 1px;
	}

	:global(.field-error),
	:global(.form-error) {
		margin: 0;
		color: #b3261e;
		font-weight: 600;
	}

	:global(.form-error) {
		padding: var(--space-3);
		border: 2px solid #b3261e;
		border-radius: var(--radius);
		background-color: #fdecea;
	}

	button {
		font: inherit;
		font-weight: 600;
		min-height: 44px;
		padding: var(--space-2) var(--space-5);
		border: none;
		border-radius: var(--radius);
		background-color: var(--color-accent);
		color: #fff;
		cursor: pointer;
		align-self: flex-start;
	}

	button:disabled {
		opacity: 0.7;
		cursor: progress;
	}

	a {
		display: inline-block;
		min-height: 44px;
		padding-block: var(--space-3);
	}
</style>
