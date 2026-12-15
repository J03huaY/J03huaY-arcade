// POST /ticket: asks the API for a short-lived WebSocket ticket for the logged-in user.
import { json } from '@sveltejs/kit';
import { api } from '#lib/server/api.js';

export async function POST({ locals }) {
    const token = locals.token;
    let info;
    if (token !== null){
        try {
            info = await api('/api/auth/ticket', { method:
                'POST', token: token
            });
        } catch {
            return json({error : 'Cannot connect to API'}, {status: 503});
        }
        if (info.status !== 200)
            return json( {error : info.data?.error ?? 'Connection failed'}, {status : info.status});
        return json({ ticket: info.data.ticket});
    } 
   
    return json({ error: 'Not logged in'}, {status: 401});
}

