// Stores the API's session token in a cookie, so the user stays logged in across refreshes.
// Used by the /register and /login form actions.

import { SESSION_COOKIE } from './api.js';

/** How long the cookie lasts: 7 days, the same as a session in the API. */
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

/**
 * Saves the token in the session cookie: httpOnly (page scripts cannot read it),
 * sameSite lax, for 7 days. (secure is left to SvelteKit: on in production,
 * off on http://localhost.)
 *
 * @param {import('@sveltejs/kit').Cookies} cookies  event.cookies from the form action
 * @param {string} token  the token from the API's signup or login answer
 */
export function setSessionCookie(cookies, token) {
	cookies.set(SESSION_COOKIE, token, {
		path: '/',
		httpOnly: true,          
		sameSite: 'lax',
		maxAge: SESSION_MAX_AGE
	});
}
