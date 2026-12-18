<!-- Liar's Dice room: connects to the game server over WebSocket and shows the live game. -->
<script>
	import * as env from '$app/env/public';
    import { isHigherBid } from '@firefly13/arcade-core';

	let { data } = $props();
	let view = $state(null);
	let message = $state(null);
	let quantity = $state(1);
	let face = $state(2);

	let ws;

	const myId = $derived(data.user?.id ?? null);
	const myTurn = $derived(view?.turn === myId);


    const bidIsHigher = $derived(isHigherBid({ quantity, face }, view?.prevBid ?? null));

	/**
	 * Sends one message to the game server.
	 * @param {string} type
	 * @param {object} [payload]
	 */
	function send(type, payload) {
		message = null;   // clear the last error
		ws?.send(JSON.stringify({ type, payload }));   // same format the server reads: { type, payload }
	}

	/**
	 * The username of the player with this id.
	 * @param {string} id
	 */
	function nameOf(id) {
		return view.players.find((p) => p.userId === id)?.username;
	}

	$effect(() => {
		async function connect() {
			const res = await fetch('/ticket', { method: 'POST' });
			const body = await res.json();
			if (!res.ok) { message = body.error; return; }

			ws = new WebSocket(env.WS_URL);
			ws.onopen = () => {
				ws.send(JSON.stringify({ type: 'join', payload: { ticket: body.ticket, gameId: data.gameId } }));
			};

			// state → store state, error → store error message
			ws.onmessage = (event) => {
				const msg = JSON.parse(event.data);
				if (msg.type === 'state') view = msg.payload;
				if (msg.type === 'error') message = msg.payload.message;
			};

			// the server or the network closed the socket: the game on screen is now out of date
			ws.onclose = () => {
				message = 'Connection lost. Reload the page to rejoin.';
			};
		}

		connect();
		return () => ws?.close();
	});
</script>

<svelte:head>
	<title>Liar's Dice room — Hanfei Yang</title>
</svelte:head>

<h1>Liar's Dice</h1>
{#if message}
	<p class="form-error" role="alert">{message}</p>
{/if}

{#if view === null}
	<p>Connecting…</p>
{:else}
	<p class="status" class:my-turn={view.turn === myId} role="status">
		{#if view.status === 'waiting'}
			Waiting for players ({view.players.length} joined)
		{:else if view.status === 'playing'}
			{myTurn ? 'Your turn' : `${nameOf(view.turn)}'s turn`}
		{:else}
			Game over: {view.winner === myId ? 'You won!' : `${nameOf(view.winner)} won`}
		{/if}
	</p>

	{#if view.status === 'waiting'}
		<button type="button" onclick={() => send('start')}>Start game</button>
	{/if}

	<h2>Players</h2>
	<ul>
		{#each view.players as player (player.userId)}
			<li>
				{player.username}{player.userId === myId ? ' (you)' : ''}
				— {player.diceCount} {player.diceCount === 1 ? 'die' : 'dice'}
				{player.status === 'disconnected' ? ' — offline' : ''}
				{player.userId === view.turn ? ' — playing now' : ''}
			</li>
		{/each}
	</ul>

	{#if view.myDice.length > 0}
		<h2>Your dice</h2>
		<ul class="dice">
			{#each view.myDice as die, i (i)}
				<li aria-label={`${die}`}>{'⚀⚁⚂⚃⚄⚅'[die - 1]}</li>
			{/each}
		</ul>
	{/if}

	<div aria-live="polite">
		{#if view.lastReveal}
			<h2>Last challenge</h2>
			<p>
				{nameOf(view.lastReveal.challenger)} challenged {nameOf(view.lastReveal.bid.by)}'s bid of
				{view.lastReveal.bid.quantity} × {view.lastReveal.bid.face}.
				There were {view.lastReveal.realCount}.
				{nameOf(view.lastReveal.loser)} lost a die.
			</p>
			<ul>
				{#each view.lastReveal.dice as hand (hand.userId)}
					<li>{nameOf(hand.userId)}: {hand.dice.join(', ')}</li>
				{/each}
			</ul>
		{/if}
	</div>

	<div aria-live="polite">
		{#if view.prevBid && view.status === 'playing'}
			<p>
				Last bid: {nameOf(view.prevBid.by)} bid {view.prevBid.quantity} × {view.prevBid.face}
			</p>
		{/if}
	</div>

	{#if view.status === 'playing'}
		<form onsubmit={(e) => { e.preventDefault(); send('bid', { quantity, face }) }}>
			<label>
				Quantity
				<input type="number" min="1" bind:value={quantity} />
			</label>
			<label>
				Face
				<select bind:value={face}>
					{#each [2, 3, 4, 5, 6] as f (f)}
						<option value={f}>{f}</option>
					{/each}
				</select>
			</label>
			<button type="submit" disabled={!myTurn || !bidIsHigher}>Bid</button>
		</form>

		<button type="button" disabled={!myTurn || !view.prevBid} onclick={() => {send('challenge')}}>Challenge</button>
	{/if}
{/if}

<style>
	.status {
		font-weight: 600;
		font-size: var(--font-size-lg);
		color: var(--color-heading);
	}

	.status.my-turn {
		color: var(--color-accent);
	}

	.dice {
		display: flex;
		gap: var(--space-2);
		padding: 0;
		list-style: none;
		font-size: 2.5rem;
		margin-block: var(--space-2);
		line-height: 1;
	}

	form {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: var(--space-3);
		margin-bottom: var(--space-3);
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

	button:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	label {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		font-weight: 600;
		color: var(--color-heading);
	}

	input,
	select {
		font: inherit;
		min-height: 44px;
		padding: var(--space-2) var(--space-3);
		border: 1px solid var(--color-text-muted);
		border-radius: var(--radius);
		background-color: var(--color-surface);
		color: var(--color-text);
	}
</style>
