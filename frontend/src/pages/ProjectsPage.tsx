import { useState, useEffect, useCallback, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { api, getErrorMessage } from '../lib/api';
import {
  PROJECT_STATUSES,
  STATUS_LABELS,
  type ApiResponse,
  type Project,
  type ProjectStatus,
} from '../types';

export function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newStatus, setNewStatus] = useState<ProjectStatus>('active');
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStatus, setEditStatus] = useState<ProjectStatus>('active');

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = statusFilter ? { status: statusFilter } : undefined;
      const res = await api.get<ApiResponse<Project[]>>('/projects', { params });
      setProjects(res.data.data ?? []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load projects.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void fetchProjects();
  }, [fetchProjects]);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newName.trim()) {
      setError('Project name is required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await api.post('/projects', {
        name: newName.trim(),
        description: newDescription.trim() || null,
        status: newStatus,
      });
      setNewName('');
      setNewDescription('');
      setNewStatus('active');
      setShowCreate(false);
      await fetchProjects();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create project.'));
    } finally {
      setSaving(false);
    }
  }

  function startEdit(project: Project) {
    setEditingId(project.id);
    setEditName(project.name);
    setEditDescription(project.description ?? '');
    setEditStatus(project.status);
  }

  async function handleUpdate(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    if (!editName.trim()) {
      setError('Project name is required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await api.patch(`/projects/${id}`, {
        name: editName.trim(),
        description: editDescription.trim() || null,
        status: editStatus,
      });
      setEditingId(null);
      await fetchProjects();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update project.'));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(project: Project) {
    if (!window.confirm(`Delete project "${project.name}" and all its tasks?`)) return;
    setError(null);
    try {
      await api.delete(`/projects/${project.id}`);
      await fetchProjects();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete project.'));
    }
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>Projects</h1>
          <p className="muted">Create and manage your personal projects.</p>
        </div>
        <div className="header-controls">
          <div className="inline-field">
            <label htmlFor="project-status-filter" className="sr-only">
              Filter by status
            </label>
            <select
              id="project-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All statuses</option>
              {PROJECT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowCreate((prev) => !prev)}
          >
            {showCreate ? 'Cancel' : 'New project'}
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {showCreate && (
        <section className="card form-panel" aria-labelledby="new-project-heading">
          <h2 id="new-project-heading">Create project</h2>
          <form onSubmit={handleCreate} className="stack-form">
            <div className="field">
              <label htmlFor="new-project-name">Name</label>
              <input
                id="new-project-name"
                type="text"
                required
                maxLength={120}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="new-project-desc">Description</label>
              <textarea
                id="new-project-desc"
                rows={3}
                maxLength={2000}
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="new-project-status">Status</label>
              <select
                id="new-project-status"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as ProjectStatus)}
              >
                {PROJECT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Creating...' : 'Create project'}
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
          Loading projects...
        </p>
      ) : projects.length === 0 ? (
        <section className="card state-card">
          <h2>No projects yet</h2>
          <p className="muted">Create your first project to start organizing tasks.</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowCreate(true)}
          >
            New project
          </button>
        </section>
      ) : (
        <ul className="card-grid" aria-label="Projects list">
          {projects.map((project) => (
            <li key={project.id} className="card project-card">
              {editingId === project.id ? (
                <form
                  onSubmit={(e) => handleUpdate(e, project.id)}
                  className="stack-form"
                >
                  <div className="field">
                    <label htmlFor={`edit-name-${project.id}`}>Name</label>
                    <input
                      id={`edit-name-${project.id}`}
                      type="text"
                      required
                      maxLength={120}
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor={`edit-desc-${project.id}`}>Description</label>
                    <textarea
                      id={`edit-desc-${project.id}`}
                      rows={2}
                      maxLength={2000}
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor={`edit-status-${project.id}`}>Status</label>
                    <select
                      id={`edit-status-${project.id}`}
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as ProjectStatus)}
                    >
                      {PROJECT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {STATUS_LABELS[s]}
                        </option>
                      ))}
                    </select>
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
                <>
                  <div className="card-top">
                    <span className={`badge badge-${project.status}`}>
                      {STATUS_LABELS[project.status]}
                    </span>
                  </div>
                  <h2>
                    <Link to={`/projects/${project.id}`}>{project.name}</Link>
                  </h2>
                  <p className="muted card-desc">
                    {project.description || 'No description provided.'}
                  </p>
                  <div className="card-actions">
                    <Link to={`/projects/${project.id}`} className="btn btn-secondary">
                      Open tasks
                    </Link>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => startEdit(project)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => handleDelete(project)}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </Layout>
  );
}
