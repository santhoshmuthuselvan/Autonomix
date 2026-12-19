import { NextRequest } from 'next/server';
import { jsonResponse, optionsResponse, parseJsonBody, requireAuth } from '../../../lib/http';
import {
    TASK_PRIORITIES,
    TASK_STATUSES,
    isValidUuid,
    validateTaskCreate,
    type TaskPriority,
    type TaskStatus,
} from '../../../lib/validation';

export function OPTIONS() {
    return optionsResponse();
}

export async function GET(request: NextRequest) {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const params = request.nextUrl.searchParams;
    const projectId = params.get('project_id');
    const statusParam = params.get('status');
    const priorityParam = params.get('priority');

    let query = auth.client
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false });

    if (projectId) {
        if (!isValidUuid(projectId)) {
            return jsonResponse({ error: 'Invalid project_id filter.' }, 400);
        }
        query = query.eq('project_id', projectId);
    }
    if (statusParam) {
        if (!TASK_STATUSES.includes(statusParam as TaskStatus)) {
            return jsonResponse(
                { error: `Invalid status filter. Must be one of: ${TASK_STATUSES.join(', ')}.` },
                400,
            );
        }
        query = query.eq('status', statusParam);
    }
    if (priorityParam) {
        if (!TASK_PRIORITIES.includes(priorityParam as TaskPriority)) {
            return jsonResponse(
                { error: `Invalid priority filter. Must be one of: ${TASK_PRIORITIES.join(', ')}.` },
                400,
            );
        }
        query = query.eq('priority', priorityParam);
    }

    const { data, error } = await query;
    if (error) {
        return jsonResponse({ error: 'Failed to load tasks.' }, 500);
    }

    return jsonResponse({ data: data ?? [] });
}

export async function POST(request: NextRequest) {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const parsed = await parseJsonBody(request);
    if (!parsed.ok) return parsed.response;

    const validation = validateTaskCreate(parsed.data);
    if (!validation.ok) {
        return jsonResponse({ error: validation.error }, 400);
    }

    // Confirm caller owns the target project (enforced by RLS as well)
    const { data: project, error: projectError } = await auth.client
        .from('projects')
        .select('id')
        .eq('id', validation.value.project_id)
        .maybeSingle();

    if (projectError) {
        return jsonResponse({ error: 'Failed to verify project.' }, 500);
    }
    if (!project) {
        return jsonResponse({ error: 'Project not found.' }, 404);
    }

    const { data, error } = await auth.client
        .from('tasks')
        .insert({
            title: validation.value.title,
            description: validation.value.description,
            project_id: validation.value.project_id,
            assignee_id: validation.value.assignee_id,
            status: validation.value.status,
            priority: validation.value.priority,
            due_date: validation.value.due_date,
        })
        .select('*')
        .single();

    if (error) {
        return jsonResponse({ error: 'Failed to create task.' }, 500);
    }

    return jsonResponse({ data, message: 'Task created.' }, 201);
}
