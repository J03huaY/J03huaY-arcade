// Types for SvelteKit's App namespace, so editors know what event.locals holds.
// See https://svelte.dev/docs/kit/types#app.d.ts

declare global {
	namespace App {
		interface Locals {
			/** The logged-in user from GET /api/auth/me, or null for a visitor. */
			user: { id: string; username: string; email: string } | null;
			/** The session token from the cookie, or null for a visitor. */
			token: string | null;
		}
	}
}

export {};
