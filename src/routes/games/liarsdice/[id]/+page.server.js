// Liar's Dice room: only logged-in users; passes the room id from the URL to the page.
import { redirect } from '@sveltejs/kit';

/** @type {import('./$types').PageServerLoad} */
export function load({ locals, params }) {
	// not logged in
	if (locals.user === null) redirect(303, '/login');
	return { gameId: params.id};
}