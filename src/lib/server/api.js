// Talks to the Hono API (J03huaY-arcade-api) from the SvelteKit server.
// Only server code may import this file (anything under src/lib/server), so the
// API's address and the user's session token never reach the browser.

import * as env from '$app/env/private';

/** The name of the httpOnly cookie that holds the session token from the API. */
export const SESSION_COOKIE = 'session';

/**
 * Sends one request to the API and returns its status and JSON body.
 *
 *   const { status, data } = await api('/api/auth/me', { token });
 *   const { status, data } = await api('/api/auth/login', { method: 'POST', body: { email, password } });
 *
 * - The full URL is API_URL followed by path.
 * - A token is sent as  Authorization: Bearer <token>;  a body is sent as JSON.
 * - data is null when the answer has no JSON body.
 * - 4xx/5xx answers are returned, not thrown, so the caller decides what they mean
 *   (a 401 from /api/auth/me just means "not logged in"). It only throws when the
 *   API cannot be reached at all.
 *
 * @param {string} path  starts with /api/..., for example '/api/games'
 * @param {{ method?: string, token?: string | null, body?: unknown }} [options]
 * @returns {Promise<{ status: number, data: any }>}
 */
export async function api(path, { method = 'GET', token = null, body } = {}) {
	const headers = {};
	if (token !== null) headers.Authorization = `Bearer ${token}`;
	if (body !== undefined) headers['Content-Type'] = 'application/json';
	const jbody = JSON.stringify(body);
	const url = env.API_URL + path;
	const res = await fetch(url, { method, headers, body: jbody});
	let data;
	try {	
		data = await res.json();
	} catch {
		data = null;
	}
	return {status: res.status, data };
	
}
