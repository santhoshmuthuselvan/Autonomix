import { NextRequest } from 'next/server';
import { jsonResponse, optionsResponse, parseJsonBody, requireAuth } from '../../../lib/http';
import { PROJECT_STATUSES, validateProjectCreate, type ProjectStatus } from '../../../lib/validation';

export function OPTIONS() {
    return optionsResponse();
}

export async function GET(request: NextRequest) {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const statusParam = request.nextUrl.searchParams.get('status');
    let query = auth.client
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });

    if (statusParam) {
        if (!PROJECT_STATUSES.includes(statusParam as ProjectStatus)) {
            return jsonResponse(
                { error: `Invalid status filter. Must be one of: ${PROJECT_STATUSES.join(', ')}.` },
                400,
            );
        }
        query = query.eq('status', statusParam);
    }

    const { data, error } = await query;
    if (error) {
        return jsonResponse({ error: 'Failed to load projects.' }, 500);
    }

    return jsonResponse({ data: data ?? [] });
}

export async function POST(request: NextRequest) {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const parsed = await parseJsonBody(request);
    if (!parsed.ok) return parsed.response;

    const validation = validateProjectCreate(parsed.data);
    if (!validation.ok) {
        return jsonResponse({ error: validation.error }, 400);
    }

    const { data, error } = await auth.client
        .from('projects')
        .insert({
            name: validation.value.name,
            description: validation.value.description,
            status: validation.value.status,
            owner_id: auth.user.id,
        })
        .select('*')
        .single();

    if (error) {
        return jsonResponse({ error: 'Failed to create project.' }, 500);
    }

    return jsonResponse({ data, message: 'Project created.' }, 201);
}
