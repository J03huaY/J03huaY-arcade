<script>
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import SiteHeader from '#lib/components/layout/SiteHeader.svelte';
	import SiteFooter from '#lib/components/layout/SiteFooter.svelte';
	import { navigating } from '$app/state';

	// data.user comes from +layout.server.js: the logged-in user, or null.
	let { data, children } = $props();

	const loading = $derived(navigating.to !== null);
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{#if loading}
	<div class="loading-bar" aria-hidden="true"></div>
{/if}
<p class="visually-hidden" role="status">{loading ? 'Loading page…' : ''}</p>

<SiteHeader user={data.user} />

<main>
	{@render children()}
</main>

<SiteFooter />

<style>
	/* a thin bar across the top of the window while the next page loads */
	.loading-bar {
		position: fixed;
		top: 0;
		left: 0;
		z-index: 100;
		height: 4px;
		width: 100%;
		background-color: var(--color-accent);
		transform-origin: left;
		animation: grow 2s ease-out forwards;
	}

	@keyframes grow {
		from {
			transform: scaleX(0.1);
		}
		to {
			transform: scaleX(0.9);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.loading-bar {
			animation: none;
			transform: none;
		}
	}
</style>
