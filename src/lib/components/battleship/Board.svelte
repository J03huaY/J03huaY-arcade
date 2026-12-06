<script>
	import { isValidShot } from '@firefly13/arcade-core';
	import { COLUMNS, STATE_LABELS, cellState } from '#lib/battleship/cells.js';
	import CellIcon from './CellIcon.svelte';

	/**
	 * board:     10x10 array of { ship, fired }, read as board[y][x] (row first)
	 * sunk:      names of the sunk ships on this board
	 * caption:   the table's caption, e.g. "Your fleet"
	 * shootable: true for the opponent's board while it is your turn. Squares that can
	 *            still be fired at become submit buttons named "square" with the value "x,y",
	 *            so the <form action="?/shoot"> around this board knows which one was clicked.
	 * busy:      true while a shot is being sent, so no second shot can start
	 * busySquare: "x,y" of the square being fired at, to show it as targeted
	 */
	let { board, sunk, caption, shootable = false, busy = false, busySquare = null } = $props();
</script>

<table class="board" class:shootable>
	<caption>{caption}</caption>
	<thead>
		<tr>
			<td></td>
			{#each COLUMNS as letter (letter)}
				<th scope="col">{letter}</th>
			{/each}
		</tr>
	</thead>
	<tbody>
		{#each board as row, y (y)}
			<tr>
				<th scope="row">{y + 1}</th>
				{#each row as cell, x (x)}
					{@const state = cellState(cell, sunk)}
					{@const name = `${COLUMNS[x]}${y + 1}`}
					{@const targeted = busySquare === `${x},${y}`}
					<td class={state} class:targeted>
						{#if shootable && isValidShot(board, x, y)}
							<button
								type="submit"
								name="square"
								value="{x},{y}"
								disabled={busy}
								aria-label="Fire at {name}"
							>
								{#if targeted}<span class="crosshair" aria-hidden="true"></span>{/if}
							</button>
						{:else}
							<span class="square" role="img" aria-label="{name}: {STATE_LABELS[state]}">
								<CellIcon {state} />
							</span>
						{/if}
					</td>
				{/each}
			</tr>
		{/each}
	</tbody>
</table>

<style>
	.board {
		--cell: clamp(24px, calc((100vw - 64px) / 11), 36px);
		border-collapse: separate;
		border-spacing: 2px;
		table-layout: fixed;
	}

	caption {
		text-align: left;
		font-weight: 700;
		font-size: var(--font-size-lg);
		color: var(--color-heading);
		padding-bottom: var(--space-2);
	}

	th {
		width: var(--cell);
		font-size: var(--font-size-sm);
		font-weight: 600;
		color: var(--color-text-muted);
		text-align: center;
	}

	td {
		width: var(--cell);
		height: var(--cell);
		padding: 0;
		background-color: #dfe7f2;
		border-radius: 3px;
	}

	td.miss {
		background-color: #ece8e3;
	}

	td.hit {
		background-color: #f6d9d6;
	}

	td.sunk {
		background-color: #f6d9d6;
	}

	.square,
	button {
		width: 100%;
		height: 100%;
		display: grid;
		place-items: center;
	}

	button {
		border: none;
		padding: 0;
		margin: 0;
		background: transparent;
		border-radius: 3px;
		cursor: crosshair;
	}

	button:hover:not(:disabled) {
		background-color: #b9cbe6;
	}

	button:focus-visible {
		outline: 3px solid var(--color-accent);
		outline-offset: 1px;
	}

	button:disabled {
		cursor: progress;
	}

	td.targeted {
		background-color: #b9cbe6;
	}

	.crosshair {
		width: 60%;
		height: 60%;
		border: 3px solid var(--color-accent);
		border-radius: 50%;
	}
</style>
