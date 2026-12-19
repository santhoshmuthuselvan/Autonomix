import { NextRequest } from 'next/server';
import { createAnonClient, isSupabaseConfigured } from '../../../../../lib/supabase';
import { jsonResponse, optionsResponse, parseJsonBody } from '../../../../lib/http';
import { validateLoginInput } from '../../../../lib/validation';

export function OPTIONS() {
    return optionsResponse();
}

export async function POST(request: NextRequest) {
    const parsed = await parseJsonBody(request);
    if (!parsed.ok) return parsed.response;

    const validation = validateLoginInput(parsed.data);
    if (!validation.ok) {
        return jsonResponse({ error: validation.error }, 400);
    }

    if (!isSupabaseConfigured()) {
        return jsonResponse({ error: 'Supabase is not configured on the server.' }, 503);
    }

    const supabase = createAnonClient();
    const { data, error } = await supabase.auth.signInWithPassword({
        email: validation.value.email,
        password: validation.value.password,
    });

    if (error || !data.session || !data.user) {
        return jsonResponse({ error: 'Invalid email or password.' }, 401);
    }

    return jsonResponse({
        data: {
            user: {
                id: data.user.id,
                email: data.user.email,
                name:
                    (data.user.user_metadata?.name as string | undefined) ||
                    data.user.email?.split('@')[0] ||
                    '',
            },
            access_token: data.session.access_token,
            expires_at: data.session.expires_at ?? null,
        },
        message: 'Signed in successfully.',
    });
}
