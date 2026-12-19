import { useState, useEffect, useCallback, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { api, getErrorMessage } from '../lib/api';
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  TASK_PRIORITIES,
  TASK_STATUSES,
  type ApiResponse,
  type Project,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from '../types';

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStatus, setEditStatus] = useState<TaskStatus>('todo');
  const [editPriority, setEditPriority] = useState<TaskPriority>('medium');
  const [editDueDate, setEditDueDate] = useState('');

  const loadData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const taskParams: Record<string, string> = { project_id: id };
      if (statusFilter) taskParams.status = statusFilter;
      if (priorityFilter) taskParams.priority = priorityFilter;

      const [projectRes, tasksRes] = await Promise.all([
        api.get<ApiResponse<Project>>(`/projects/${id}`),
        api.get<ApiResponse<Task[]>>('/tasks', { params: taskParams }),
      ]);
      setProject(projectRes.data.data ?? null);
      setTasks(tasksRes.data.data ?? []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load project tasks.'));
    } finally {
      setLoading(false);
    }
  }, [id, statusFilter, priorityFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleCreateTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!id || !title.trim()) {
      setError('Task title is required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await api.post('/tasks', {
        project_id: id,
        title: title.trim(),
        description: description.trim() || null,
        status,
        priority,
        due_date: dueDate || null,
      });
      setTitle('');
      setDescription('');
      setStatus('todo');
      setPriority('medium');
      setDueDate('');
      setShowCreate(false);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create task.'));
    } finally {
      setSaving(false);
    }
  }

  function startEditTask(task: Task) {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description ?? '');
    setEditStatus(task.status);
    setEditPriority(task.priority);
    setEditDueDate(task.due_date ?? '');
  }

  async function handleUpdateTask(event: FormEvent<HTMLFormElement>, taskId: string) {
    event.preventDefault();
    if (!editTitle.trim()) {
      setError('Task title is required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await api.patch(`/tasks/${taskId}`, {
        title: editTitle.trim(),
        description: editDescription.trim() || null,
        status: editStatus,
        priority: editPriority,
        due_date: editDueDate || null,
      });
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update task.'));
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickStatus(taskId: string, nextStatus: TaskStatus) {
    setError(null);
    try {
      await api.patch(`/tasks/${taskId}`, { status: nextStatus });
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update task status.'));
    }
  }

  async function handleDeleteTask(task: Task) {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    setError(null);
    try {
      await api.delete(`/tasks/${task.id}`);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete task.'));
    }
  }

  return (
    <Layout>
      <p className="breadcrumb">
        <Link to="/projects">&larr; Back to projects</Link>
      </p>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading && !project ? (
        <p className="state-message" aria-live="polite">
          Loading project...
        </p>
      ) : !project ? (
        <section className="card state-card">
          <h1>Project not found</h1>
          <p className="muted">This project does not exist or you do not have access.</p>
          <Link to="/projects" className="btn btn-primary">
            Return to projects
          </Link>
        </section>
      ) : (
        <>
          <div className="page-header">
            <div>
              <div className="title-row">
                <h1>{project.name}</h1>
                <span className={`badge badge-${project.status}`}>
                  {STATUS_LABELS[project.status]}
                </span>
              </div>
              <p className="muted">{project.description || 'No description provided.'}</p>
            </div>
            <div className="header-controls">
              <div className="inline-field">
                <label htmlFor="task-status-filter" className="sr-only">
                  Filter by status
                </label>
                <select
                  id="task-status-filter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="">All statuses</option>
                  {TASK_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="inline-field">
                <label htmlFor="task-priority-filter" className="sr-only">
                  Filter by priority
                </label>
                <select
                  id="task-priority-filter"
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  <option value="">All priorities</option>
                  {TASK_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {PRIORITY_LABELS[p]}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setShowCreate((prev) => !prev)}
              >
                {showCreate ? 'Cancel' : 'New task'}
              </button>
            </div>
          </div>

          {showCreate && (
            <section className="card form-panel" aria-labelledby="new-task-heading">
              <h2 id="new-task-heading">Create task</h2>
              <form onSubmit={handleCreateTask} className="stack-form">
                <div className="field">
                  <label htmlFor="new-task-title">Title</label>
                  <input
                    id="new-task-title"
                    type="text"
                    required
                    maxLength={200}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="new-task-desc">Description</label>
                  <textarea
                    id="new-task-desc"
                    rows={3}
                    maxLength={4000}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
                <div className="field-row">
                  <div className="field">
                    <label htmlFor="new-task-status">Status</label>
                    <select
                      id="new-task-status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value as TaskStatus)}
                    >
                      {TASK_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {STATUS_LABELS[s]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="new-task-priority">Priority</label>
                    <select
                      id="new-task-priority"
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    >
                      {TASK_PRIORITIES.map((p) => (
                        <option key={p} value={p}>
                          {PRIORITY_LABELS[p]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="new-task-due">Due date</label>
                    <input
                      id="new-task-due"
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                    />
                  </div>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Creating...' : 'Create task'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowCreate(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </section>
          )}

          {loading ? (
            <p className="state-message" aria-live="polite">
              Loading tasks...
            </p>
          ) : tasks.length === 0 ? (
            <section className="card state-card">
              <h2>No tasks found</h2>
              <p className="muted">Add a task to start tracking work in this project.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setShowCreate(true)}
              >
                New task
              </button>
            </section>
          ) : (
            <ul className="task-list" aria-label="Tasks list">
              {tasks.map((task) => (
                <li key={task.id} className="card task-row">
                  {editingId === task.id ? (
                    <form
                      onSubmit={(e) => handleUpdateTask(e, task.id)}
                      className="stack-form"
                    >
                      <div className="field">
                        <label htmlFor={`edit-task-title-${task.id}`}>Title</label>
                        <input
                          id={`edit-task-title-${task.id}`}
                          type="text"
                          required
                          maxLength={200}
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                        />
                      </div>
                      <div className="field">
                        <label htmlFor={`edit-task-desc-${task.id}`}>Description</label>
                        <textarea
                          id={`edit-task-desc-${task.id}`}
                          rows={2}
                          maxLength={4000}
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                        />
                      </div>
                      <div className="field-row">
                        <div className="field">
                          <label htmlFor={`edit-task-status-${task.id}`}>Status</label>
                          <select
                            id={`edit-task-status-${task.id}`}
                            value={editStatus}
                            onChange={(e) => setEditStatus(e.target.value as TaskStatus)}
                          >
                            {TASK_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {STATUS_LABELS[s]}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="field">
                          <label htmlFor={`edit-task-priority-${task.id}`}>Priority</label>
                          <select
                            id={`edit-task-priority-${task.id}`}
                            value={editPriority}
                            onChange={(e) => setEditPriority(e.target.value as TaskPriority)}
                          >
                            {TASK_PRIORITIES.map((p) => (
                              <option key={p} value={p}>
                                {PRIORITY_LABELS[p]}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="field">
                          <label htmlFor={`edit-task-due-${task.id}`}>Due date</label>
                          <input
                            id={`edit-task-due-${task.id}`}
                            type="date"
                            value={editDueDate}
                            onChange={(e) => setEditDueDate(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="form-actions">
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                          Save
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="task-content">
                      <div className="task-main">
                        <div className="badge-row">
                          <span className={`badge badge-priority-${task.priority}`}>
                            {PRIORITY_LABELS[task.priority]}
                          </span>
                          {task.due_date && (
                            <span className="due-date">Due {task.due_date}</span>
                          )}
                        </div>
                        <h3>{task.title}</h3>
                        {task.description && <p className="muted">{task.description}</p>}
                      </div>
                      <div className="task-controls">
                        <label htmlFor={`quick-status-${task.id}`} className="sr-only">
                          Status for {task.title}
                        </label>
                        <select
                          id={`quick-status-${task.id}`}
                          value={task.status}
                          onChange={(e) =>
                            handleQuickStatus(task.id, e.target.value as TaskStatus)
                          }
                        >
                          {TASK_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {STATUS_LABELS[s]}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => startEditTask(task)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={() => handleDeleteTask(task)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Layout>
  );
}
