import { SESSION_COOKIE, api } from '#lib/server/api.js';

/**
 * Runs on the SvelteKit server before every page, form action and server load.
 * It works out who is logged in, so every page can read event.locals.user.
 *
 * - Read the session token from the SESSION_COOKIE cookie (event.cookies.get).
 * - Start with event.locals.user = null and event.locals.token = null.
 * - If there is a token, ask the API who it belongs to: GET /api/auth/me with that token.
 *     - 200: event.locals.user = data.user and event.locals.token = the token.
 *     - anything else (the session expired or was deleted): the cookie is useless,
 *       so delete it with event.cookies.delete(SESSION_COOKIE, { path: '/' }).
 *   If the API cannot be reached at all, fetch throws: catch that and carry on as
 *   logged out, so the 2048 and puzzle pages still work while the API is down.
 * - Finally: return resolve(event).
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
