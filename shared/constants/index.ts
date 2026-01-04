// Shared constants for Autonomix

export const API_ENDPOINTS = {
    HEALTH: '/api/health',
    AUTH: {
        LOGIN: '/api/auth/login',
        LOGOUT: '/api/auth/logout',
        REGISTER: '/api/auth/register',
    },
    PROJECTS: '/api/projects',
    TASKS: '/api/tasks',
} as const;

export const TASK_STATUSES = ['todo', 'in_progress', 'review', 'done'] as const;
export const TASK_PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const;
export const PROJECT_STATUSES = ['active', 'archived', 'completed'] as const;
