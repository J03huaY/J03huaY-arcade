import { error, fail, redirect } from '@sveltejs/kit';
import { api } from '#lib/server/api.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
	if (locals.user === null) redirect(303, '/login');

	let result;
	try {
		result = await api('/api/games', { token: locals.token });
	} catch {
		error(503, 'Cannot reach the game server');
	}
	if (result.status !== 200) error(result.status, result.data?.error ?? 'Could not load games');
	return { waiting: result.data.waiting, mine: result.data.mine };
}

/** @type {import('./$types').Actions} */
export const actions = {
	create: async ({ locals }) => {
		let result;
		try {
			result = await api('/api/games', { method: 'POST', token: locals.token});
		} catch {
			return fail(503, { error: 'Cannot reach the game server' });
		}
		if (result.status === 201) redirect(303, `/games/battleship/${result.data.game.id}`);
		return fail(result.status, { error: result.data?.error ?? 'Could not create a game' })
	},

	join: async ({ request, locals }) => {
		const form = await request.formData();
		const gameId = form.get('gameId')
		let result;
		try {
			result = await api(`/api/games/${gameId}/players`, {method:'POST', token: locals.token})
		} catch {
			return fail(503, { error: 'Cannot reach the game server' });
		}
		if (result.status === 201) redirect(303, `/games/battleship/${gameId}`);
		return fail(result.status, { error: result.data?.error ?? 'Could not join this game' });

		
	}
};
