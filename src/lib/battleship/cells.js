// Small pure helpers for drawing a Battleship board. No Svelte here, so they are easy to test.

/**
 * What one square should look like.
 *   - fired and has a ship, and that ship's name is in sunk  -> 'sunk'
 *   - fired and has a ship                                   -> 'hit'
 *   - fired and no ship                                      -> 'miss'
 *   - not fired, has a ship (only happens on your own board) -> 'ship'
 *   - not fired, no ship                                     -> 'empty'
 * (The opponent's board comes from the API with unhit ships already removed,
 *  so on that board an unfired square is always 'empty'.)
 *
 * @param {{ ship: string | null, fired: boolean }} cell
 * @param {string[]} sunk  names of the sunk ships on this board, e.g. ['destroyer']
 * @returns {'sunk' | 'hit' | 'miss' | 'ship' | 'empty'}
 */
export function cellState(cell, sunk) {
	const fired = cell.fired;
	
	if (fired && cell.ship !== null && sunk.includes(cell.ship)) return 'sunk';
	if (fired && cell.ship !== null) return 'hit';
	if (fired && cell.ship === null) return 'miss';
	if (!fired && cell.ship !== null) return 'ship';
	return 'empty';
}

/** Column letters for the board's headers: A to J. */
export const COLUMNS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

/** Words for screen readers, one per state. */
export const STATE_LABELS = {
	sunk: 'sunk',
	hit: 'hit',
	miss: 'miss',
	ship: 'your ship',
	empty: 'not fired at'
};
