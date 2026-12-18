// GET /auth/github/callback?code=...&state=...: GitHub sends the browser back here.
// Checks the state, hands the code to the API (which trades it with GitHub itself), then saves
// the session token just like the password login. On success it redirects to the lobby;
// otherwise it returns { error } and +page.svelte shows it.
import { redirect } from '@sveltejs/kit';
import { api } from '#lib/server/api.js';
import { setSessionCookie } from '#lib/server/session.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ url, cookies }) {
	const code = url.searchParams.get('code');
	const state = url.searchParams.get('state');
	const savedState = cookies.get('github_state');
	cookies.delete('github_state', { path: '/auth/github' }); // each state is used only once

	// the state must be the one this browser got from /auth/github (stops forged callbacks)
	if (!savedState || savedState !== state) return { error: 'This GitHub login was not started here or took too long. Please try again.' };
	// no code: the user pressed Cancel on GitHub (GitHub then sends ?error=access_denied instead)
	if (code === null) return { error: 'GitHub login was cancelled.' };

	let result;
	try {
		result = await api('/api/auth/github', { method: 'POST', body: { code } });
	} catch {
		return { error: 'Cannot reach the server, try again later.' };
	}

	if (result.status === 200) {
		setSessionCookie(cookies, result.data.token);
		redirect(303, '/games/battleship');
	}
	// 400, 401 or 409 (a password account already uses this email): show the API's message
	return { error: result.data?.error ?? 'GitHub login failed.' };
}
