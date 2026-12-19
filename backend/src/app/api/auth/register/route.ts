import { NextRequest } from 'next/server';
import { createAnonClient, isSupabaseConfigured } from '../../../../../lib/supabase';
import { jsonResponse, optionsResponse, parseJsonBody } from '../../../../lib/http';
import { validateRegisterInput } from '../../../../lib/validation';

export function OPTIONS() {
    return optionsResponse();
}

export async function POST(request: NextRequest) {
    const parsed = await parseJsonBody(request);
    if (!parsed.ok) return parsed.response;

    const validation = validateRegisterInput(parsed.data);
    if (!validation.ok) {
        return jsonResponse({ error: validation.error }, 400);
    }

    if (!isSupabaseConfigured()) {
        return jsonResponse({ error: 'Supabase is not configured on the server.' }, 503);
    }

    const supabase = createAnonClient();
    const { data, error } = await supabase.auth.signUp({
        email: validation.value.email,
        password: validation.value.password,
        options: validation.value.name ? { data: { name: validation.value.name } } : undefined,
    });

    if (error) {
        const status = error.status === 422 || /already/i.test(error.message) ? 409 : 400;
        return jsonResponse({ error: error.message }, status);
    }

    return jsonResponse(
        {
            data: {
                user: data.user
                    ? {
                          id: data.user.id,
                          email: data.user.email,
                          name:
                              (data.user.user_metadata?.name as string | undefined) ||
                              validation.value.name ||
                              data.user.email?.split('@')[0] ||
                              '',
                      }
                    : null,
                access_token: data.session?.access_token ?? null,
                expires_at: data.session?.expires_at ?? null,
            },
            message: data.session
                ? 'Account created and signed in.'
                : 'Account created. Please check your email to confirm your account.',
        },
        201,
    );
}
