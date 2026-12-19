import { NextRequest, NextResponse } from 'next/server';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { createUserClient, isSupabaseConfigured } from '../../lib/supabase';

function getAllowedOrigin(): string {
    return process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:8525';
}

export function getCorsHeaders(): Record<string, string> {
    return {
        'Access-Control-Allow-Origin': getAllowedOrigin(),
        'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Max-Age': '86400',
        Vary: 'Origin',
    };
}

export function jsonResponse(body: unknown, status = 200): NextResponse {
    return NextResponse.json(body, {
        status,
        headers: getCorsHeaders(),
    });
}

export function optionsResponse(): NextResponse {
    return new NextResponse(null, {
        status: 204,
        headers: getCorsHeaders(),
    });
}

export async function parseJsonBody(request: NextRequest): Promise<{ ok: true; data: unknown } | { ok: false; response: NextResponse }> {
    try {
        const data = await request.json();
        return { ok: true, data };
    } catch {
        return {
            ok: false,
            response: jsonResponse({ error: 'Invalid JSON request body.' }, 400),
        };
    }
}

export type AuthResult =
    | { ok: true; user: User; client: SupabaseClient; token: string }
    | { ok: false; response: NextResponse };

export async function requireAuth(request: NextRequest): Promise<AuthResult> {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return {
            ok: false,
            response: jsonResponse({ error: 'Authentication required.' }, 401),
        };
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
        return {
            ok: false,
            response: jsonResponse({ error: 'Authentication token is missing.' }, 401),
        };
    }

    if (!isSupabaseConfigured()) {
        return {
            ok: false,
            response: jsonResponse({ error: 'Supabase is not configured on the server.' }, 503),
        };
    }

    const client = createUserClient(token);
    const { data, error } = await client.auth.getUser(token);
    if (error || !data.user) {
        return {
            ok: false,
            response: jsonResponse({ error: 'Invalid or expired authentication token.' }, 401),
        };
    }

    return { ok: true, user: data.user, client, token };
}
