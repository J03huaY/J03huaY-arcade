<script>
	import { enhance } from '$app/forms';

	// data.waiting and data.mine: game summaries from load(), each one
	//   { id, status, players: [{ id, username }], turn, winner, createdAt }
	// data.user: the logged-in user (from the root layout), so data.user.id is "me".
	// form: what an action returned with fail(...), for example { error: 'cannot join' }.
	let { data, form } = $props();

	// Which form is being sent right now: 'create', a game id (joining), or null.
	let pending = $state(null);

	/**
	 * Builds the function for use:enhance on one form, remembering which form it was.
	 * @param {string} key  'create', or the id of the game being joined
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

	/**
	 * A short label for one of my games, for the "Your games" list.
	 *   status 'waiting'                     -> 'Waiting for an opponent'
	 *   status 'playing', turn === my id     -> 'Your turn'
	 *   status 'playing', otherwise          -> "Opponent's turn"
	 *   status 'finished', winner === my id  -> 'You won'
	 *   status 'finished', otherwise         -> 'You lost'
	 * @param {{ status: string, turn: string | null, winner: string | null }} game
	 */
	function statusLabel(game) {
		const me = data.user.id;
		if (game.status === 'waiting') return 'Waiting for an opponent';
		if (game.status === 'playing') return game.turn === me ? 'Your turn' : "Opponent's turn";
		return game.winner === me ? 'You won' : 'You lost';
}

	/** "amy_1 vs ben_2", or "amy_1" while only one player has joined. */
	function playerNames(game) {
		return game.players.map((p) => p.username).join(' vs ');
	}
</script>

<svelte:head>
	<title>Battleship — Hanfei Yang</title>
</svelte:head>

<h1>Battleship</h1>

{#if form?.error}
	<p class="form-error" role="alert">{form.error}</p>
{/if}

<form method="POST" action="?/create" use:enhance={sending('create')}>
	<button type="submit" disabled={pending !== null}>
		{pending === 'create' ? 'Creating game…' : 'New game'}
	</button>
</form>

<section aria-labelledby="mine-heading">
	<h2 id="mine-heading">Your games</h2>
	{#if data.mine.length === 0}
	<p class="empty">You are not in any games yet. Start one above.</p>
	{:else}
		<ul class="games">
			{#each data.mine as game (game.id)}
				<li>
					<a href="/games/battleship/{game.id}">{playerNames(game)}</a>
					<span class="status">{statusLabel(game)}</span>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<section aria-labelledby="waiting-heading">
	<h2 id="waiting-heading">Games waiting for a second player</h2>
	{#if data.waiting.length === 0}
		<p class="empty">No one is waiting now.</p>
	{:else}
		<ul class="games">
			{#each data.waiting as game (game.id)}
				<li>
					<span>{playerNames(game)}</span>
					<form method="POST" action="?/join" use:enhance={sending(game.id)}>
				      	<input type="hidden" name="gameId" value={game.id} />
				      	<button type="submit" disabled={pending !== null}>
				        {pending === game.id ? 'Joining…' : 'Join'}
				      	</button>
		   			 </form>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	section {
		margin-top: var(--space-6);
	}

	:global(.games) {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		max-width: 40rem;
	}

	:global(.games li) {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-4);
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		background-color: var(--color-surface);
	}

	:global(.games a) {
		display: inline-block;
		min-height: 44px;
		padding-block: var(--space-3);
		font-weight: 600;
		overflow-wrap: anywhere;
	}

	:global(.games .status) {
		color: var(--color-text-muted);
	}

	:global(.games form) {
		margin: 0;
	}

	:global(.empty) {
		color: var(--color-text-muted);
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
	}

	:global(.games button) {
		font: inherit;
		font-weight: 600;
		min-height: 44px;
		padding: var(--space-2) var(--space-4);
		border: none;
		border-radius: var(--radius);
		background-color: var(--color-accent);
		color: #fff;
		cursor: pointer;
	}

	button:disabled,
	:global(.games button:disabled) {
		opacity: 0.7;
		cursor: progress;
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
</style>
