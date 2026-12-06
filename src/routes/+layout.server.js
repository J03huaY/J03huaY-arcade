// Sends the logged-in user (or null) to every page, so the header can show
// "Log in" or the username. The token stays on the server.

/** @type {import('./$types').LayoutServerLoad} */
export function load({ locals }) {
	return { user: locals.user };
}
