// Liar's Dice lobby: only logged-in users, and the "create" action makes a new room.
import { error, fail, redirect } from '@sveltejs/kit';
import { api } from '#lib/server/api.js';

export function load({ locals }) {
    if (locals.user === null) redirect(303, '/login');
}

export const actions = {
	create: async ({ locals }) => {       
		let result;
		try {
			result = await api('/api/liarsdice', { method: 'POST', token: locals.token});
		} catch {
			return fail(503, { error: 'Cannot reach the game server' });
		}
		if (result.status === 201) redirect(303, `/games/liarsdice/${result.data.gameId}`);
		return fail(result.status, { error: result.data?.error ?? 'Could not create a room' })
	},
}