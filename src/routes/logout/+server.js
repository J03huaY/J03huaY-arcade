import { redirect } from '@sveltejs/kit';
import { SESSION_COOKIE, api } from '#lib/server/api.js';

/**
 * POST /logout, sent by the "Log out" button in the navbar (a <form method="POST" action="/logout">).
 * @type {import('./$types').RequestHandler}
 */
export async function POST({ locals, cookies }) {
	if (locals.token !== null) {
		try {
			await api('/api/auth/logout', { method: 'POST', token: locals.token });
		} catch {
			cookies.delete(SESSION_COOKIE, { path: '/' });
		}
	}
	cookies.delete(SESSION_COOKIE, { path: '/' });
	redirect(303, '/');
}