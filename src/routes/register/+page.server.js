import { fail, redirect } from '@sveltejs/kit';
import { api } from '#lib/server/api.js';
import { setSessionCookie } from '#lib/server/session.js';

/**
 * Someone who is already logged in has no reason to see this page.
 * - locals.user is not null: redirect(303, '/games/battleship')
 * - otherwise return {} (nothing to load)
 * @type {import('./$types').PageServerLoad}
 */
export function load({ locals }) {
	if(locals.user !== null) redirect(303, '/games/battleship');
	return {};
}

/** @type {import('./$types').Actions} */
export const actions = {
	default: async ({ request, cookies }) => {
		
		const form = await request.formData();
		const username = form.get('username');
		const email = form.get('email');
		const password = form.get('password');


		let result;
		try {
			result = await api('/api/auth/signup', { method: 'POST', body: { username, email, password } });
		} catch {
			return fail(503, { error: 'Cannot reach the server, try again later', username, email });
		}

		if (result.status === 201) {
			setSessionCookie(cookies, result.data.token); 
			redirect(303, '/games/battleship');
		}

		return fail(result.status, {
			error: result.data?.error,
			fields: result.data?.fields ?? {},
			username,
			email
		});
	}
};
