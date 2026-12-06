<script>
	import { enhance } from '$app/forms';
	import Board from '#lib/components/battleship/Board.svelte';
	import CellIcon from '#lib/components/battleship/CellIcon.svelte';

	let { data, form } = $props();

	const game = $derived(data.game);
	const myId = $derived(data.user?.id ?? null);

	function nameOf(id) {
		return game.players.find((p) => p.id === id)?.username ?? 'Unknown';
	}

	const myBoard = $derived(game.boards.find((b) => b.playerId === myId));
	const opponentBoard = $derived(game.boards.find((b) => b.playerId !== myId));

	const canShoot = $derived(game.status === 'playing' && game.turn === myId);

	function statusMessage() {
		if (game.status === 'waiting') return 'Waiting for an opponent to join.';
		if (game.status === 'playing' && game.turn === myId) return 'Your turn: pick a square on the enemy board.';
		if (game.status === 'playing' && game.turn !== myId) return `Waiting for ${nameOf(game.turn)} to fire. Refresh to see their move.`;
		if (game.status === 'finished' && game.winner === myId) return 'You won! Every enemy ship is sunk.';
		const isPlayer = game.players.some((p) => p.id === myId);
		if (game.status === 'finished' && game.winner !== myId && isPlayer) return `You lost. ${nameOf(game.winner)} sank your fleet.`;
		if (game.status === 'finished' && !isPlayer) return `${nameOf(game.winner)} won this game.`;
	}

	let firing = $state(null);

	function shooting({ submitter }) {
		firing = submitter?.value ?? null;
		return async ({ update }) => {
			await update({ reset: false });
			firing = null;
		};
	}
</script>

<svelte:head>
	<title>Battleship game — Hanfei Yang</title>
</svelte:head>

<p><a href="/games/battleship" class="back">← All games</a></p>

<h1>{game.players.map((p) => p.username).join(' vs ')}</h1>

<p class="status" class:my-turn={canShoot} class:over={game.status === 'finished'} role="status">
	{statusMessage()}
</p>

{#if form?.error}
	<p class="form-error" role="alert">{form.error}</p>
{:else if form?.shot}
	<p class="shot-result" role="status">
		{form.shot.hit ? 'Hit!' : 'Miss.'}
		{#if form.shot.sunk}You sank their {form.shot.sunk}!{/if}
	</p>
{/if}

<div class="boards">
	{#if myBoard}
		<Board board={myBoard.board} sunk={myBoard.sunk} caption="Your fleet" />
		{#if opponentBoard}
			<form method="POST" action="?/shoot" use:enhance={shooting}>
				<Board
					board={opponentBoard.board}
					sunk={opponentBoard.sunk}
					caption="Enemy waters ({nameOf(opponentBoard.playerId)})"
					shootable={canShoot}
					busy={firing !== null}
					busySquare={firing}
				/>
			</form>
		{/if}
	{:else}
		{#each game.boards as entry (entry.playerId)}
			<Board board={entry.board} sunk={entry.sunk} caption="{nameOf(entry.playerId)}'s fleet" />
		{/each}
	{/if}
</div>

<section class="legend" aria-labelledby="legend-heading">
	<h2 id="legend-heading">Key</h2>
	<ul>
		<li><span class="key"><CellIcon state="ship" /></span> Your ship</li>
		<li><span class="key"><CellIcon state="miss" /></span> Miss</li>
		<li><span class="key"><CellIcon state="hit" /></span> Hit</li>
		<li><span class="key"><CellIcon state="sunk" /></span> Sunk ship</li>
	</ul>
</section>

<style>
	.back {
		display: inline-block;
		min-height: 44px;
		padding-block: var(--space-3);
	}

	h1 {
		font-size: var(--font-size-2xl);
		overflow-wrap: anywhere;
	}

	.status {
		font-weight: 600;
		font-size: var(--font-size-lg);
		color: var(--color-heading);
	}

	.status.my-turn {
		color: var(--color-accent);
	}

	.boards {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-6);
		margin-block: var(--space-5);
	}

	.boards form {
		margin: 0;
	}

	.shot-result {
		font-weight: 700;
		color: var(--color-heading);
	}

	.form-error {
		max-width: 40rem;
		padding: var(--space-3);
		border: 2px solid #b3261e;
		border-radius: var(--radius);
		background-color: #fdecea;
		color: #b3261e;
		font-weight: 600;
	}

	.legend h2 {
		font-size: var(--font-size-lg);
	}

	.legend ul {
		list-style: none;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-4);
	}

	.legend li {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.key {
		width: 28px;
		height: 28px;
		display: grid;
		place-items: center;
		background-color: #dfe7f2;
		border-radius: 3px;
	}
</style>
