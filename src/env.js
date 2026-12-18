// Environment variables this app reads. SvelteKit 3 only exposes variables that are
// declared here; server code imports them from '$app/env/private'.
// See https://svelte.dev/docs/kit/environment-variables

import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	API_URL: {
		description:
			'Where the Hono API (J03huaY-arcade-api) runs, e.g. http://localhost:3000. Read when the server starts.',
		schema: (value) => {
			if (!value) throw new Error('API_URL must be set, e.g. API_URL=http://localhost:3000');
			return value.replace(/\/+$/, ''); // no trailing slash, so API_URL + '/api/...' is a clean URL
		}
	},
	WS_URL: {
		public: true,
		description: 'Where the browser opens the WebSocket, e.g. ws://localhost:3000/ws',
		schema: (value) => {
			if (!value) throw new Error('WS_URL must be set, e.g. WS_URL=ws://localhost:3000/ws');
			return value;
		}
	},
	GITHUB_CLIENT_ID: {
		description: 'Client ID of the GitHub OAuth app: one app for localhost, another for Render',
		schema: (value) => {
			if (!value) throw new Error('GITHUB_CLIENT_ID must be set, see the GitHub OAuth app settings');
			return value;
		}
	}
});
