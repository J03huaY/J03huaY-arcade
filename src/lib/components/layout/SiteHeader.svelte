<script>
	import NavLink from './NavLink.svelte';

	// user: { id, username, email } when someone is logged in, otherwise null.
	let { user } = $props();

	const links = [
		{ href: '/', label: 'Home' },
		{ href: '/game', label: 'Puzzle' },
		{ href: '/2048', label: '2048' },
		{ href: '/games/battleship', label: 'Battleship' },
		{ href: '/games/liarsdice', label: "Liar's Dice" },
		{ href: '/about', label: 'About' },
		{ href: '/contact', label: 'Contact' }
	];
</script>

<header>
	<a href="/" class="web-title">Hanfei Yang</a>
	<nav aria-label="Main">
		<ul>
			{#each links as link (link.href)}
				<li><NavLink href={link.href} label={link.label} /></li>
			{/each}
		</ul>
	</nav>
	<div class="account">
		{#if user}
			<span class="username">Signed in as <strong>{user.username}</strong></span>
		<form method="POST" action="/logout">
			<button type="submit" class="logout">Log out</button>
		</form>
		{:else}
			<NavLink href="/login" label="Log in" />
			<NavLink href="/register" label="Register" />
		{/if}
	</div>
</header>

<style>
	header {
		border-bottom: 1px solid var(--color-border);
		position: sticky;
		top: 0;
		z-index: 10;
		background-color: var(--color-bg);
		display: flex;
		flex-direction: row;
		gap: var(--space-5);
		padding: var(--space-4) var(--space-6);
		flex-wrap: wrap;
		justify-content: space-between;
	}

	.web-title {
		color: var(--color-heading);
		text-decoration: none;
		font-weight: 700;
		font-style: italic;
		font-family: Georgia, 'Times New Roman', serif;
		font-size: var(--font-size-2xl);
		min-height: 44px;
		padding-block: var(--space-2);
	}

	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		gap: var(--space-4);
		flex-wrap: wrap;
	}

	nav,
	.account {
		margin-left: auto;
	}

	.account {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		flex-wrap: wrap;
	}

	.account :global(.username) {
		color: var(--color-text-muted);
	}

	.account :global(.username strong) {
		color: var(--color-heading);
	}

	.account :global(form) {
		margin: 0;
	}

	.account :global(.logout) {
		font: inherit;
		font-weight: 600;
		min-height: 44px;
		padding: var(--space-2) var(--space-4);
		border: 1px solid var(--color-text-muted);
		border-radius: var(--radius);
		background-color: var(--color-surface);
		color: var(--color-text);
		cursor: pointer;
	}

	.account :global(.logout:hover) {
		border-color: var(--color-accent);
		color: var(--color-accent);
	}

	@media (max-width: 600px) {
		/* on phones the header scrolls away with the page, so it never covers the 2048 board */
		header {
			position: static;
			flex-direction: column;
			align-items: stretch;
			gap: 0;
			padding: var(--space-3) var(--space-4) var(--space-1);
		}

		.web-title {
			align-self: flex-start;
		}

		nav {
			width: 100%;
			margin-left: 0;
		}

		.account {
			margin-left: 0;
			padding-bottom: var(--space-2);
		}

		/* the links in a grid of 3 columns (seven links: three rows), so they line up even at 320px */
		ul {
			display: grid;
			grid-template-columns: repeat(3, 1fr);
			gap: 0;
		}
	}
</style>
