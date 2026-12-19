import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function getRequiredEnv(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing required environment variable: ${name}`);
    }
    return value;
}

export function isSupabaseConfigured(): boolean {
    return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY);
}

// Anon-key client for auth operations (signUp, signInWithPassword) and RLS-scoped access
export function createAnonClient(): SupabaseClient {
    return createClient(
        getRequiredEnv('SUPABASE_URL'),
        getRequiredEnv('SUPABASE_ANON_KEY'),
        {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            },
        },
    );
}

// Request-scoped client authenticated with the caller's JWT so PostgreSQL RLS is enforced
export function createUserClient(accessToken: string): SupabaseClient {
    return createClient(
        getRequiredEnv('SUPABASE_URL'),
        getRequiredEnv('SUPABASE_ANON_KEY'),
        {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            },
            global: {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            },
        },
    );
}

// Server-side admin client (bypasses RLS). Use only for trusted administrative tasks.
export function createAdminClient(): SupabaseClient {
    return createClient(
        getRequiredEnv('SUPABASE_URL'),
        getRequiredEnv('SUPABASE_SERVICE_ROLE_KEY'),
        {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            },
        },
    );
}
