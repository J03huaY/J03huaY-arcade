import { error, fail } from '@sveltejs/kit';
import { api } from '#lib/server/api.js';

/**
 * Loads one game. Logged-out visitors may look too: the API decides (401 until the game is over).
 *
 * @type {import('./$types').PageServerLoad}
 */
export async function load({ params, locals }) {
	let result;
	try {
		result = await api(`/api/games/${params.id}`, {token: locals.token})
		} catch {
			error(503, 'Cannot reach the game server')
		}

	if (result.status !== 200) error(result.status, result.data?.error ?? 'Could not load this game');
	
	return { game: result.data.game };
	}
	

/** @type {import('./$types').Actions} */
export const actions = {
	/**
	 * <form method="POST" action="?/shoot">: the clicked square button sends square="x,y".
	 */
	shoot: async ({ request, params, locals }) => {
		const form = await request.formData();
		const [x, y] = String(form.get('square')).split(',').map(Number);

		let result;
		try {
			result = await api(`/api/games/${params.id}/shots`, { method: 'POST', token: locals.token, body: { x, y } });
		} catch {
			return fail(503, { error: 'Cannot connect to api'})
		}
		if (result.status === 201) return { shot: result.data.shot };
		return fail(result.status, { error: result.data?.error ?? 'That shot did not work' });
	}
};
