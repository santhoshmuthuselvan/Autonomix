// Shared types for Autonomix
// This file contains TypeScript interfaces shared between frontend and backend

export interface User {
    id: string;
    email: string;
    name: string;
    avatar_url?: string;
    created_at: string;
    updated_at: string;
}

export interface Project {
    id: string;
    name: string;
    description?: string;
    owner_id: string;
    status: 'active' | 'archived' | 'completed';
    created_at: string;
    updated_at: string;
}

export interface Task {
    id: string;
    title: string;
    description?: string;
    project_id: string;
    assignee_id?: string;
    status: 'todo' | 'in_progress' | 'review' | 'done';
    priority: 'low' | 'medium' | 'high' | 'urgent';
    due_date?: string;
    created_at: string;
    updated_at: string;
}

export interface ApiResponse<T> {
    data?: T;
    error?: string;
    message?: string;
}
