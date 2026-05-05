export function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

export function formatRelativeDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now - date;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return formatDate(dateStr);
}

export function isOverdue(dueDate) {
  if (!dueDate) return false;
  return new Date(dueDate) < new Date();
}

export function getDaysUntilDue(dueDate) {
  if (!dueDate) return null;
  const diff = new Date(dueDate) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export const PROJECT_COLORS = [
  '#6366f1', '#8b5cf6', '#a855f7', '#ec4899',
  '#f43f5e', '#ef4444', '#f97316', '#f59e0b',
  '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6'
];

export const STATUS_CONFIG = {
  'todo': { label: 'To Do', color: '#6b7280', bg: 'rgba(107, 114, 128, 0.15)' },
  'in-progress': { label: 'In Progress', color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.15)' },
  'review': { label: 'In Review', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)' },
  'done': { label: 'Done', color: '#22c55e', bg: 'rgba(34, 197, 94, 0.15)' }
};

export const PRIORITY_CONFIG = {
  'low': { label: 'Low', color: '#22c55e', icon: '↓' },
  'medium': { label: 'Medium', color: '#f59e0b', icon: '→' },
  'high': { label: 'High', color: '#f97316', icon: '↑' },
  'urgent': { label: 'Urgent', color: '#ef4444', icon: '⚡' }
};
