import { SESSION_COOKIE, api } from '#lib/server/api.js';

/**
 * Runs on the SvelteKit server before every page, form action and server load.
 * It works out who is logged in, so every page can read event.locals.user.
 *
 * - If the session cookie holds a token, ask the API who it belongs to (GET /api/auth/me).
 *     - 200: locals.user is that user and locals.token the token.
 *     - 401 (the session expired or was deleted): the cookie is useless, so it is deleted.
 * - If the API cannot be reached, carry on as logged out, so the 2048 and puzzle
 *   pages still work while the API is down.
 *
 * @type {import('@sveltejs/kit').Handle}
 */
export async function handle({ event, resolve }) {
	event.locals.user = null;
	event.locals.token = null;
	const token = event.cookies.get(SESSION_COOKIE);
	if (token !== undefined) {
		try {
			const { status, data } = await api('/api/auth/me', { token });
			if (status === 200) {
				event.locals.user = data.user;
				event.locals.token = token;
			}
			else if (status === 401) event.cookies.delete(SESSION_COOKIE, { path: '/' });
		} catch {
			console.error('Can connect to API');
		}
	}

	return resolve(event);
}
