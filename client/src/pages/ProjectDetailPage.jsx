import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { projectsAPI, tasksAPI, usersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Common/Modal';
import { STATUS_CONFIG, PRIORITY_CONFIG, formatDate, isOverdue } from '../utils/helpers';
import toast from 'react-hot-toast';
import './ProjectDetailPage.css';

const COLUMNS = ['todo', 'in-progress', 'review', 'done'];

export default function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', assignee: '', priority: 'medium', dueDate: '', status: 'todo' });
  const [memberEmail, setMemberEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const [draggedTask, setDraggedTask] = useState(null);

  const isAdmin = project?.members?.some(m => (m.user?._id || m.user) === user?._id && m.role === 'admin');

  const fetchData = useCallback(async () => {
    try {
      const [projRes, tasksRes] = await Promise.all([
        projectsAPI.getById(id),
        tasksAPI.getByProject(id)
      ]);
      setProject(projRes.data);
      setTasks(tasksRes.data);
    } catch {
      toast.error('Failed to load project');
      navigate('/projects');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openCreateTask = (status = 'todo') => {
    setEditingTask(null);
    setTaskForm({ title: '', description: '', assignee: '', priority: 'medium', dueDate: '', status });
    setShowTaskModal(true);
  };

  const openEditTask = (task) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title, description: task.description || '',
      assignee: task.assignee?._id || '', priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.split('T')[0] : '', status: task.status
    });
    setShowTaskModal(true);
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingTask) {
        const res = await tasksAPI.update(editingTask._id, taskForm);
        setTasks(prev => prev.map(t => t._id === editingTask._id ? res.data : t));
        toast.success('Task updated!');
      } else {
        const res = await tasksAPI.create(id, taskForm);
        setTasks(prev => [res.data, ...prev]);
        toast.success('Task created!');
      }
      setShowTaskModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save task');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await tasksAPI.delete(taskId);
      setTasks(prev => prev.filter(t => t._id !== taskId));
      toast.success('Task deleted');
      setShowTaskModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete task');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await projectsAPI.addMember(id, { email: memberEmail, role: 'member' });
      setProject(res.data);
      setMemberEmail('');
      setShowMemberModal(false);
      toast.success('Member added!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add member');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm('Remove this member?')) return;
    try {
      const res = await projectsAPI.removeMember(id, userId);
      setProject(res.data);
      toast.success('Member removed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove member');
    }
  };

  const handleDeleteProject = async () => {
    if (!window.confirm('Delete this project and all its tasks? This cannot be undone.')) return;
    try {
      await projectsAPI.delete(id);
      toast.success('Project deleted');
      navigate('/projects');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete project');
    }
  };

  // Drag and drop
  const handleDragStart = (e, task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
    e.target.style.opacity = '0.5';
  };
  const handleDragEnd = (e) => { e.target.style.opacity = '1'; setDraggedTask(null); };
  const handleDragOver = (e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; };
  const handleDrop = async (e, newStatus) => {
    e.preventDefault();
    if (!draggedTask || draggedTask.status === newStatus) return;
    // Optimistic update
    setTasks(prev => prev.map(t => t._id === draggedTask._id ? { ...t, status: newStatus } : t));
    try {
      await tasksAPI.update(draggedTask._id, { status: newStatus });
    } catch {
      setTasks(prev => prev.map(t => t._id === draggedTask._id ? { ...t, status: draggedTask.status } : t));
      toast.error('Failed to update task status');
    }
  };

  if (loading) return <div className="page-loader"><div className="app-loader__spinner" /></div>;
  if (!project) return null;

  return (
    <div className="project-detail">
      <div className="project-detail__header">
        <div className="project-detail__header-left">
          <button className="btn btn--ghost btn--sm" onClick={() => navigate('/projects')}>← Back</button>
          <div>
            <h1 className="project-detail__title">
              <span className="project-detail__dot" style={{ background: project.color }} />
              {project.name}
            </h1>
            {project.description && <p className="project-detail__desc">{project.description}</p>}
          </div>
        </div>
        <div className="project-detail__actions">
          <button className="btn btn--secondary btn--sm" onClick={() => setShowMemberModal(true)}>👥 Members ({project.members?.length || 0})</button>
          {isAdmin && <button className="btn btn--danger btn--sm" onClick={handleDeleteProject}>🗑 Delete</button>}
        </div>
      </div>

      {/* Kanban Board */}
      <div className="kanban">
        {COLUMNS.map(status => {
          const columnTasks = tasks.filter(t => t.status === status);
          const conf = STATUS_CONFIG[status];
          return (
            <div key={status} className="kanban__column"
              onDragOver={handleDragOver} onDrop={(e) => handleDrop(e, status)}>
              <div className="kanban__column-header">
                <div className="kanban__column-title">
                  <span className="kanban__column-dot" style={{ background: conf.color }} />
                  <span>{conf.label}</span>
                  <span className="kanban__column-count">{columnTasks.length}</span>
                </div>
                <button className="kanban__add-btn" onClick={() => openCreateTask(status)} title="Add task">+</button>
              </div>
              <div className="kanban__cards">
                {columnTasks.map(task => (
                  <div key={task._id} className={`kanban__card glass ${isOverdue(task.dueDate) && task.status !== 'done' ? 'kanban__card--overdue' : ''}`}
                    draggable onDragStart={(e) => handleDragStart(e, task)} onDragEnd={handleDragEnd}
                    onClick={() => openEditTask(task)}>
                    <div className="kanban__card-header">
                      <span className="kanban__card-priority" style={{ color: PRIORITY_CONFIG[task.priority]?.color }}>
                        {PRIORITY_CONFIG[task.priority]?.icon} {PRIORITY_CONFIG[task.priority]?.label}
                      </span>
                    </div>
                    <p className="kanban__card-title">{task.title}</p>
                    {task.description && <p className="kanban__card-desc">{task.description}</p>}
                    <div className="kanban__card-footer">
                      {task.assignee && (
                        <div className="kanban__card-assignee">
                          <span className="avatar-xs" style={{ background: project.color }}>{task.assignee.avatar}</span>
                          <span>{task.assignee.name?.split(' ')[0]}</span>
                        </div>
                      )}
                      {task.dueDate && (
                        <span className={`kanban__card-due ${isOverdue(task.dueDate) && task.status !== 'done' ? 'kanban__card-due--overdue' : ''}`}>
                          📅 {formatDate(task.dueDate)}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Task Modal */}
      <Modal isOpen={showTaskModal} onClose={() => setShowTaskModal(false)} title={editingTask ? 'Edit Task' : 'Create Task'}>
        <form onSubmit={handleSaveTask}>
          <div className="form-group">
            <label className="form-label">Title</label>
            <input className="form-input" placeholder="Task title" value={taskForm.title}
              onChange={e => setTaskForm({...taskForm, title: e.target.value})} required />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" placeholder="Describe the task..." value={taskForm.description}
              onChange={e => setTaskForm({...taskForm, description: e.target.value})} rows={3} />
          </div>
          <div className="form-row">
            <div className="form-group form-group--half">
              <label className="form-label">Status</label>
              <select className="form-select" value={taskForm.status} onChange={e => setTaskForm({...taskForm, status: e.target.value})}>
                {COLUMNS.map(s => <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>)}
              </select>
            </div>
            <div className="form-group form-group--half">
              <label className="form-label">Priority</label>
              <select className="form-select" value={taskForm.priority} onChange={e => setTaskForm({...taskForm, priority: e.target.value})}>
                {Object.entries(PRIORITY_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group form-group--half">
              <label className="form-label">Assignee</label>
              <select className="form-select" value={taskForm.assignee} onChange={e => setTaskForm({...taskForm, assignee: e.target.value})}>
                <option value="">Unassigned</option>
                {project.members?.map(m => (
                  <option key={m.user?._id} value={m.user?._id}>{m.user?.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group form-group--half">
              <label className="form-label">Due Date</label>
              <input className="form-input" type="date" value={taskForm.dueDate}
                onChange={e => setTaskForm({...taskForm, dueDate: e.target.value})} />
            </div>
          </div>
          <div className="form-actions">
            {editingTask && <button type="button" className="btn btn--danger btn--sm" onClick={() => handleDeleteTask(editingTask._id)}>Delete</button>}
            <div style={{flex:1}} />
            <button type="button" className="btn btn--secondary" onClick={() => setShowTaskModal(false)}>Cancel</button>
            <button type="submit" className="btn btn--primary" disabled={saving}>{saving ? 'Saving...' : editingTask ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      {/* Members Modal */}
      <Modal isOpen={showMemberModal} onClose={() => setShowMemberModal(false)} title="Team Members" size="sm">
        <div className="members-list">
          {project.members?.map(m => (
            <div key={m.user?._id} className="member-item">
              <div className="member-item__info">
                <div className="avatar-sm" style={{ background: project.color }}>{m.user?.avatar}</div>
                <div>
                  <p className="member-item__name">{m.user?.name}</p>
                  <p className="member-item__email">{m.user?.email}</p>
                </div>
              </div>
              <div className="member-item__actions">
                <span className={`role-badge role-badge--${m.role}`}>{m.role}</span>
                {isAdmin && m.user?._id !== project.owner?._id && (
                  <button className="btn btn--ghost btn--sm" onClick={() => handleRemoveMember(m.user?._id)}>✕</button>
                )}
              </div>
            </div>
          ))}
        </div>
        {isAdmin && (
          <form onSubmit={handleAddMember} className="add-member-form">
            <input className="form-input" placeholder="Enter email to add member" value={memberEmail}
              onChange={e => setMemberEmail(e.target.value)} type="email" required />
            <button type="submit" className="btn btn--primary btn--sm" disabled={saving}>{saving ? '...' : 'Add'}</button>
          </form>
        )}
      </Modal>
    </div>
  );
}
