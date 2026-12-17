// Liar's Dice room: only logged-in users who may join (or rejoin) this room.
import { error, redirect } from '@sveltejs/kit';
import { api } from '#lib/server/api.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals, params }) {
	// not logged in
	if (locals.user === null) redirect(303, '/login');

	let result;
	try {
		result = await api( `/api/liarsdice/${params.id}`, {token: locals.token});
	} catch {
		error(503, 'Cannot reach the game server');
	}
	// 404 / 409 from the API become this page's own status
	if (result.status !== 200) error(result.status, result.data?.error ?? 'Could not load this game');

	return { gameId: params.id };
}