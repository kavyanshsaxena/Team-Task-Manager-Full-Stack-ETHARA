import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { projectsAPI } from '../services/api';
import Modal from '../components/Common/Modal';
import { PROJECT_COLORS } from '../utils/helpers';
import toast from 'react-hot-toast';
import './ProjectsPage.css';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', color: '#6366f1' });
  const [creating, setCreating] = useState(false);

  const fetchProjects = () => {
    projectsAPI.getAll()
      .then(res => setProjects(res.data))
      .catch(() => toast.error('Failed to load projects'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProjects(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await projectsAPI.create(form);
      setProjects(prev => [res.data, ...prev]);
      setShowCreate(false);
      setForm({ name: '', description: '', color: '#6366f1' });
      toast.success('Project created!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create project');
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <div className="page-loader"><div className="app-loader__spinner" /></div>;

  return (
    <div className="projects-page">
      <div className="projects-page__header">
        <div>
          <h1 className="projects-page__title">Projects</h1>
          <p className="projects-page__subtitle">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn--primary" onClick={() => setShowCreate(true)}>+ New Project</button>
      </div>

      {projects.length === 0 ? (
        <div className="empty-state" style={{ marginTop: '4rem' }}>
          <span className="empty-state__icon">📁</span>
          <p>No projects yet</p>
          <button className="btn btn--primary" style={{ marginTop: '1rem' }} onClick={() => setShowCreate(true)}>
            Create Your First Project
          </button>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((project, i) => {
            const stats = project.taskStats || {};
            const progress = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;
            return (
              <Link to={`/projects/${project._id}`} key={project._id} className="project-card glass" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="project-card__accent" style={{ background: project.color }} />
                <div className="project-card__content">
                  <div className="project-card__header">
                    <h3 className="project-card__name">{project.name}</h3>
                    <span className={`project-card__status project-card__status--${project.status}`}>{project.status}</span>
                  </div>
                  {project.description && <p className="project-card__desc">{project.description}</p>}
                  <div className="project-card__progress">
                    <div className="progress-bar">
                      <div className="progress-bar__fill" style={{ width: `${progress}%`, background: project.color }} />
                    </div>
                    <span className="project-card__progress-text">{progress}% complete</span>
                  </div>
                  <div className="project-card__footer">
                    <div className="project-card__members">
                      {project.members?.slice(0, 4).map((m, idx) => (
                        <div key={m.user?._id || idx} className="avatar-sm" style={{ background: project.color, zIndex: 4 - idx }}>
                          {m.user?.avatar || '?'}
                        </div>
                      ))}
                      {project.members?.length > 4 && <span className="project-card__more">+{project.members.length - 4}</span>}
                    </div>
                    <span className="project-card__task-count">{stats.total || 0} tasks</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create New Project">
        <form onSubmit={handleCreate}>
          <div className="form-group">
            <label className="form-label">Project Name</label>
            <input className="form-input" placeholder="e.g., Website Redesign" value={form.name}
              onChange={e => setForm({...form, name: e.target.value})} required />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" placeholder="What's this project about?" value={form.description}
              onChange={e => setForm({...form, description: e.target.value})} rows={3} />
          </div>
          <div className="form-group">
            <label className="form-label">Color</label>
            <div className="color-picker">
              {PROJECT_COLORS.map(c => (
                <button key={c} type="button" className={`color-picker__swatch ${form.color === c ? 'color-picker__swatch--active' : ''}`}
                  style={{ background: c }} onClick={() => setForm({...form, color: c})} />
              ))}
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn--secondary" onClick={() => setShowCreate(false)}>Cancel</button>
            <button type="submit" className="btn btn--primary" disabled={creating}>{creating ? 'Creating...' : 'Create Project'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
