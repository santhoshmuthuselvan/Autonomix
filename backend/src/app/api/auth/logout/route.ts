import { NextRequest } from 'next/server';
import { jsonResponse, optionsResponse, requireAuth } from '../../../../lib/http';

export function OPTIONS() {
    return optionsResponse();
}

export async function POST(request: NextRequest) {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const { error } = await auth.client.auth.signOut();
    if (error) {
        return jsonResponse({ error: 'Failed to sign out.' }, 500);
    }

    return jsonResponse({ message: 'Signed out successfully.' });
}
