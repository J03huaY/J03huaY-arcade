// GET /auth/github: where the "Log in with GitHub" link goes.
// Makes a random state, keeps it in a short-lived httpOnly cookie, and sends the browser to
// GitHub's authorize page. GitHub sends the same state back to the callback, which checks it.
import { redirect } from '@sveltejs/kit';
import { randomUUID } from 'node:crypto';
import * as env from '$app/env/private';

/** @type {import('./$types').RequestHandler} */
export function GET({ cookies }) {
	const state = randomUUID();
	cookies.set('github_state', state, {
		path: '/auth/github', 
		httpOnly: true,
		sameSite: 'lax', 
		maxAge: 60 * 10 
	});

	const params = new URLSearchParams({ client_id: env.GITHUB_CLIENT_ID, scope: 'user:email', state: state });
	redirect(303, `https://github.com/login/oauth/authorize?${params}`, { external: ['https://github.com'] });
}
