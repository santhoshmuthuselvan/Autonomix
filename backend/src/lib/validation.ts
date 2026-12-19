export const PROJECT_STATUSES = ['active', 'archived', 'completed'] as const;
export const TASK_STATUSES = ['todo', 'in_progress', 'review', 'done'] as const;
export const TASK_PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];
export type TaskStatus = (typeof TASK_STATUSES)[number];
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidUuid(value: unknown): value is string {
    return typeof value === 'string' && UUID_REGEX.test(value);
}

export function isValidIsoDate(value: unknown): value is string {
    if (typeof value !== 'string' || !ISO_DATE_REGEX.test(value)) {
        return false;
    }
    const parsed = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

export function isValidEmail(value: unknown): value is string {
    return typeof value === 'string' && EMAIL_REGEX.test(value.trim());
}

export type ValidationResult<T> =
    | { ok: true; value: T }
    | { ok: false; error: string };

export interface AuthCredentials {
    email: string;
    password: string;
    name?: string;
}

export function validateRegisterInput(body: unknown): ValidationResult<AuthCredentials> {
    if (!body || typeof body !== 'object') {
        return { ok: false, error: 'Request body must be a JSON object.' };
    }
    const raw = body as Record<string, unknown>;
    if (!isValidEmail(raw.email)) {
        return { ok: false, error: 'Please provide a valid email address.' };
    }
    if (typeof raw.password !== 'string' || raw.password.length < 8) {
        return { ok: false, error: 'Password must be at least 8 characters long.' };
    }
    const name = typeof raw.name === 'string' ? raw.name.trim() : '';
    if (name.length > 100) {
        return { ok: false, error: 'Name must be 100 characters or fewer.' };
    }
    return {
        ok: true,
        value: {
            email: raw.email.trim().toLowerCase(),
            password: raw.password,
            ...(name ? { name } : {}),
        },
    };
}

export function validateLoginInput(body: unknown): ValidationResult<Omit<AuthCredentials, 'name'>> {
    if (!body || typeof body !== 'object') {
        return { ok: false, error: 'Request body must be a JSON object.' };
    }
    const raw = body as Record<string, unknown>;
    if (!isValidEmail(raw.email)) {
        return { ok: false, error: 'Please provide a valid email address.' };
    }
    if (typeof raw.password !== 'string' || raw.password.length === 0) {
        return { ok: false, error: 'Password is required.' };
    }
    return {
        ok: true,
        value: {
            email: raw.email.trim().toLowerCase(),
            password: raw.password,
        },
    };
}

export interface ProjectCreateInput {
    name: string;
    description: string | null;
    status: ProjectStatus;
}

export interface ProjectUpdateInput {
    name?: string;
    description?: string | null;
    status?: ProjectStatus;
}

export function validateProjectCreate(body: unknown): ValidationResult<ProjectCreateInput> {
    if (!body || typeof body !== 'object') {
        return { ok: false, error: 'Request body must be a JSON object.' };
    }
    const raw = body as Record<string, unknown>;
    const name = typeof raw.name === 'string' ? raw.name.trim() : '';
    if (name.length < 1 || name.length > 120) {
        return { ok: false, error: 'Project name must be between 1 and 120 characters.' };
    }
    let description: string | null = null;
    if (raw.description !== undefined && raw.description !== null) {
        if (typeof raw.description !== 'string' || raw.description.length > 2000) {
            return { ok: false, error: 'Description must be 2000 characters or fewer.' };
        }
        description = raw.description.trim() || null;
    }
    const status = raw.status === undefined ? 'active' : raw.status;
    if (!PROJECT_STATUSES.includes(status as ProjectStatus)) {
        return { ok: false, error: `Status must be one of: ${PROJECT_STATUSES.join(', ')}.` };
    }
    return { ok: true, value: { name, description, status: status as ProjectStatus } };
}

export function validateProjectUpdate(body: unknown): ValidationResult<ProjectUpdateInput> {
    if (!body || typeof body !== 'object') {
        return { ok: false, error: 'Request body must be a JSON object.' };
    }
    const raw = body as Record<string, unknown>;
    const update: ProjectUpdateInput = {};

    if (raw.name !== undefined) {
        const name = typeof raw.name === 'string' ? raw.name.trim() : '';
        if (name.length < 1 || name.length > 120) {
            return { ok: false, error: 'Project name must be between 1 and 120 characters.' };
        }
        update.name = name;
    }
    if (raw.description !== undefined) {
        if (raw.description === null) {
            update.description = null;
        } else if (typeof raw.description === 'string' && raw.description.length <= 2000) {
            update.description = raw.description.trim() || null;
        } else {
            return { ok: false, error: 'Description must be 2000 characters or fewer.' };
        }
    }
    if (raw.status !== undefined) {
        if (!PROJECT_STATUSES.includes(raw.status as ProjectStatus)) {
            return { ok: false, error: `Status must be one of: ${PROJECT_STATUSES.join(', ')}.` };
        }
        update.status = raw.status as ProjectStatus;
    }

    if (Object.keys(update).length === 0) {
        return { ok: false, error: 'At least one field must be provided for update.' };
    }
    return { ok: true, value: update };
}

export interface TaskCreateInput {
    title: string;
    description: string | null;
    project_id: string;
    assignee_id: string | null;
    status: TaskStatus;
    priority: TaskPriority;
    due_date: string | null;
}

export interface TaskUpdateInput {
    title?: string;
    description?: string | null;
    assignee_id?: string | null;
    status?: TaskStatus;
    priority?: TaskPriority;
    due_date?: string | null;
}

export function validateTaskCreate(body: unknown): ValidationResult<TaskCreateInput> {
    if (!body || typeof body !== 'object') {
        return { ok: false, error: 'Request body must be a JSON object.' };
    }
    const raw = body as Record<string, unknown>;
    const title = typeof raw.title === 'string' ? raw.title.trim() : '';
    if (title.length < 1 || title.length > 200) {
        return { ok: false, error: 'Task title must be between 1 and 200 characters.' };
    }
    if (!isValidUuid(raw.project_id)) {
        return { ok: false, error: 'A valid project_id UUID is required.' };
    }
    let description: string | null = null;
    if (raw.description !== undefined && raw.description !== null) {
        if (typeof raw.description !== 'string' || raw.description.length > 4000) {
            return { ok: false, error: 'Description must be 4000 characters or fewer.' };
        }
        description = raw.description.trim() || null;
    }
    let assignee_id: string | null = null;
    if (raw.assignee_id !== undefined && raw.assignee_id !== null && raw.assignee_id !== '') {
        if (!isValidUuid(raw.assignee_id)) {
            return { ok: false, error: 'assignee_id must be a valid UUID.' };
        }
        assignee_id = raw.assignee_id;
    }
    const status = raw.status === undefined ? 'todo' : raw.status;
    if (!TASK_STATUSES.includes(status as TaskStatus)) {
        return { ok: false, error: `Status must be one of: ${TASK_STATUSES.join(', ')}.` };
    }
    const priority = raw.priority === undefined ? 'medium' : raw.priority;
    if (!TASK_PRIORITIES.includes(priority as TaskPriority)) {
        return { ok: false, error: `Priority must be one of: ${TASK_PRIORITIES.join(', ')}.` };
    }
    let due_date: string | null = null;
    if (raw.due_date !== undefined && raw.due_date !== null && raw.due_date !== '') {
        if (!isValidIsoDate(raw.due_date)) {
            return { ok: false, error: 'due_date must be a valid YYYY-MM-DD date.' };
        }
        due_date = raw.due_date;
    }

    return {
        ok: true,
        value: {
            title,
            description,
            project_id: raw.project_id,
            assignee_id,
            status: status as TaskStatus,
            priority: priority as TaskPriority,
            due_date,
        },
    };
}

export function validateTaskUpdate(body: unknown): ValidationResult<TaskUpdateInput> {
    if (!body || typeof body !== 'object') {
        return { ok: false, error: 'Request body must be a JSON object.' };
    }
    const raw = body as Record<string, unknown>;
    const update: TaskUpdateInput = {};

    if (raw.title !== undefined) {
        const title = typeof raw.title === 'string' ? raw.title.trim() : '';
        if (title.length < 1 || title.length > 200) {
            return { ok: false, error: 'Task title must be between 1 and 200 characters.' };
        }
        update.title = title;
    }
    if (raw.description !== undefined) {
        if (raw.description === null) {
            update.description = null;
        } else if (typeof raw.description === 'string' && raw.description.length <= 4000) {
            update.description = raw.description.trim() || null;
        } else {
            return { ok: false, error: 'Description must be 4000 characters or fewer.' };
        }
    }
    if (raw.assignee_id !== undefined) {
        if (raw.assignee_id === null || raw.assignee_id === '') {
            update.assignee_id = null;
        } else if (isValidUuid(raw.assignee_id)) {
            update.assignee_id = raw.assignee_id;
        } else {
            return { ok: false, error: 'assignee_id must be a valid UUID.' };
        }
    }
    if (raw.status !== undefined) {
        if (!TASK_STATUSES.includes(raw.status as TaskStatus)) {
            return { ok: false, error: `Status must be one of: ${TASK_STATUSES.join(', ')}.` };
        }
        update.status = raw.status as TaskStatus;
    }
    if (raw.priority !== undefined) {
        if (!TASK_PRIORITIES.includes(raw.priority as TaskPriority)) {
            return { ok: false, error: `Priority must be one of: ${TASK_PRIORITIES.join(', ')}.` };
        }
        update.priority = raw.priority as TaskPriority;
    }
    if (raw.due_date !== undefined) {
        if (raw.due_date === null || raw.due_date === '') {
            update.due_date = null;
        } else if (isValidIsoDate(raw.due_date)) {
            update.due_date = raw.due_date;
        } else {
            return { ok: false, error: 'due_date must be a valid YYYY-MM-DD date.' };
        }
    }

    if (Object.keys(update).length === 0) {
        return { ok: false, error: 'At least one field must be provided for update.' };
    }
    return { ok: true, value: update };
}
