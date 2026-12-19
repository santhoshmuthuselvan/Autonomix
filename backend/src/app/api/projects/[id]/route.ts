import { NextRequest } from 'next/server';
import { jsonResponse, optionsResponse, parseJsonBody, requireAuth } from '../../../../lib/http';
import { isValidUuid, validateProjectUpdate } from '../../../../lib/validation';

export function OPTIONS() {
    return optionsResponse();
}

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
) {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const { id } = await params;
    if (!isValidUuid(id)) {
        return jsonResponse({ error: 'Invalid project ID.' }, 400);
    }

    const { data, error } = await auth.client
        .from('projects')
        .select('*')
        .eq('id', id)
        .maybeSingle();

    if (error) {
        return jsonResponse({ error: 'Failed to load project.' }, 500);
    }
    if (!data) {
        return jsonResponse({ error: 'Project not found.' }, 404);
    }

    return jsonResponse({ data });
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
) {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const { id } = await params;
    if (!isValidUuid(id)) {
        return jsonResponse({ error: 'Invalid project ID.' }, 400);
    }

    const parsed = await parseJsonBody(request);
    if (!parsed.ok) return parsed.response;

    const validation = validateProjectUpdate(parsed.data);
    if (!validation.ok) {
        return jsonResponse({ error: validation.error }, 400);
    }

    const { data, error } = await auth.client
        .from('projects')
        .update(validation.value)
        .eq('id', id)
        .select('*')
        .maybeSingle();

    if (error) {
        return jsonResponse({ error: 'Failed to update project.' }, 500);
    }
    if (!data) {
        return jsonResponse({ error: 'Project not found.' }, 404);
    }

    return jsonResponse({ data, message: 'Project updated.' });
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
) {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const { id } = await params;
    if (!isValidUuid(id)) {
        return jsonResponse({ error: 'Invalid project ID.' }, 400);
    }

    const { data, error } = await auth.client
        .from('projects')
        .delete()
        .eq('id', id)
        .select('id')
        .maybeSingle();

    if (error) {
        return jsonResponse({ error: 'Failed to delete project.' }, 500);
    }
    if (!data) {
        return jsonResponse({ error: 'Project not found.' }, 404);
    }

    return jsonResponse({ message: 'Project deleted.' });
}
