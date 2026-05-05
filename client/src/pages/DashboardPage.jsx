import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { tasksAPI } from '../services/api';
import { getGreeting, formatDate, isOverdue, STATUS_CONFIG, PRIORITY_CONFIG } from '../utils/helpers';
import './DashboardPage.css';

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    tasksAPI.getDashboard()
      .then(res => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loader"><div className="app-loader__spinner" /></div>;

  const stats = data?.stats || {};
  const statCards = [
    { label: 'Total Tasks', value: stats.totalTasks || 0, icon: '☰', color: '#6366f1' },
    { label: 'In Progress', value: stats.inProgress || 0, icon: '▶', color: '#3b82f6' },
    { label: 'Completed', value: stats.done || 0, icon: '✓', color: '#22c55e' },
    { label: 'Overdue', value: stats.overdue || 0, icon: '⚠', color: '#ef4444' },
  ];

  return (
    <div className="dashboard">
      <div className="dashboard__header">
        <div>
          <h1 className="dashboard__greeting">{getGreeting()}, <span className="gradient-text">{user?.name?.split(' ')[0]}</span></h1>
          <p className="dashboard__subtitle">Here&apos;s what&apos;s happening with your projects today</p>
        </div>
      </div>

      <div className="stats-grid">
        {statCards.map((card, i) => (
          <div key={card.label} className="stat-card glass" style={{ animationDelay: `${i * 0.1}s`, '--stat-color': card.color }}>
            <div className="stat-card__icon">{card.icon}</div>
            <div className="stat-card__info">
              <span className="stat-card__value">{card.value}</span>
              <span className="stat-card__label">{card.label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard__grid">
        <div className="dashboard__section">
          <h2 className="section-title">My Upcoming Tasks</h2>
          <div className="task-list">
            {(!data?.myUpcoming || data.myUpcoming.length === 0) ? (
              <div className="empty-state"><span className="empty-state__icon">✨</span><p>No upcoming tasks. You&apos;re all caught up!</p></div>
            ) : (
              data.myUpcoming.map(task => (
                <Link to={`/projects/${task.project?._id || task.project}`} key={task._id} className="task-item glass">
                  <div className="task-item__left">
                    <span className="task-item__priority" style={{ color: PRIORITY_CONFIG[task.priority]?.color }}>{PRIORITY_CONFIG[task.priority]?.icon}</span>
                    <div>
                      <p className="task-item__title">{task.title}</p>
                      <p className="task-item__meta">{task.project?.name || 'Project'}</p>
                    </div>
                  </div>
                  <div className="task-item__right">
                    <span className="status-badge" style={{ color: STATUS_CONFIG[task.status]?.color, background: STATUS_CONFIG[task.status]?.bg }}>
                      {STATUS_CONFIG[task.status]?.label}
                    </span>
                    {task.dueDate && (
                      <span className={`task-item__due ${isOverdue(task.dueDate) ? 'task-item__due--overdue' : ''}`}>
                        {formatDate(task.dueDate)}
                      </span>
                    )}
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="dashboard__section">
          <h2 className="section-title">Overdue Tasks</h2>
          <div className="task-list">
            {(!data?.overdueTasks || data.overdueTasks.length === 0) ? (
              <div className="empty-state"><span className="empty-state__icon">🎉</span><p>No overdue tasks!</p></div>
            ) : (
              data.overdueTasks.map(task => (
                <Link to={`/projects/${task.project?._id || task.project}`} key={task._id} className="task-item glass task-item--overdue">
                  <div className="task-item__left">
                    <span className="task-item__priority" style={{ color: '#ef4444' }}>⚡</span>
                    <div>
                      <p className="task-item__title">{task.title}</p>
                      <p className="task-item__meta">{task.project?.name || 'Project'} • Due {formatDate(task.dueDate)}</p>
                    </div>
                  </div>
                  <span className="status-badge" style={{ color: '#ef4444', background: 'rgba(239,68,68,0.15)' }}>Overdue</span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="dashboard__section">
        <h2 className="section-title">Recent Activity</h2>
        <div className="task-list">
          {(!data?.recentTasks || data.recentTasks.length === 0) ? (
            <div className="empty-state"><span className="empty-state__icon">📋</span><p>No tasks yet. Create a project to get started!</p>
              <Link to="/projects" className="btn btn--primary" style={{marginTop:'1rem'}}>Go to Projects</Link>
            </div>
          ) : (
            data.recentTasks.slice(0, 6).map(task => (
              <Link to={`/projects/${task.project?._id || task.project}`} key={task._id} className="task-item glass">
                <div className="task-item__left">
                  <span className="task-item__priority" style={{ color: PRIORITY_CONFIG[task.priority]?.color }}>{PRIORITY_CONFIG[task.priority]?.icon}</span>
                  <div>
                    <p className="task-item__title">{task.title}</p>
                    <p className="task-item__meta">{task.project?.name || 'Project'}</p>
                  </div>
                </div>
                <span className="status-badge" style={{ color: STATUS_CONFIG[task.status]?.color, background: STATUS_CONFIG[task.status]?.bg }}>
                  {STATUS_CONFIG[task.status]?.label}
                </span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
