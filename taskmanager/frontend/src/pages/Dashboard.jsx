import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import TaskModal from '../components/TaskModal';

const PriorityChip = ({ p }) => <span className={`chip chip-priority-${p}`}>{p}</span>;
const StatusChip = ({ s }) => <span className={`chip chip-status-${s}`}>{s.replace('_', ' ')}</span>;

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const { addToast } = useToast();
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1, limit: 9 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filters, setFilters] = useState({ status: '', priority: '' });
  const [modal, setModal] = useState({ open: false, task: null });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const fetchTasks = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: pagination.limit };
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      const res = await api.get('/tasks', { params });
      setTasks(res.data.data.tasks);
      setPagination(res.data.data.pagination);
    } catch (err) {
      addToast('Failed to load tasks', 'error');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchTasks(1); }, [fetchTasks]);

  const handleCreate = async (form) => {
    setSaving(true);
    try {
      await api.post('/tasks', form);
      addToast('Task created!');
      setModal({ open: false, task: null });
      fetchTasks(1);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create task', 'error');
    } finally { setSaving(false); }
  };

  const handleUpdate = async (form) => {
    setSaving(true);
    try {
      await api.put(`/tasks/${modal.task.id}`, form);
      addToast('Task updated!');
      setModal({ open: false, task: null });
      fetchTasks(pagination.page);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update task', 'error');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      addToast('Task deleted');
      setDeleteConfirm(null);
      fetchTasks(pagination.page);
    } catch (err) {
      addToast('Failed to delete task', 'error');
    }
  };

  const stats = {
    total: pagination.total,
    completed: tasks.filter(t => t.status === 'completed').length,
    inProgress: tasks.filter(t => t.status === 'in_progress').length,
    high: tasks.filter(t => t.priority === 'high').length,
  };

  return (
    <div className="container" style={{paddingBottom:'3rem'}}>
      <div className="page-header">
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-end'}}>
          <div>
            <h1 className="page-title">My Tasks</h1>
            <p className="page-subtitle">Hello, {user?.username}! {isAdmin && '(Admin)'}</p>
          </div>
          <button className="btn btn-primary" onClick={() => setModal({ open: true, task: null })}>
            + New Task
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Tasks</div>
          <div className="stat-value">{pagination.total}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Completed</div>
          <div className="stat-value" style={{color:'#10b981'}}>{stats.completed}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">In Progress</div>
          <div className="stat-value" style={{color:'#3b82f6'}}>{stats.inProgress}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">High Priority</div>
          <div className="stat-value" style={{color:'#ef4444'}}>{stats.high}</div>
        </div>
      </div>

      <div className="filter-bar">
        <select value={filters.status} onChange={e => setFilters(p => ({...p, status: e.target.value}))}>
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <select value={filters.priority} onChange={e => setFilters(p => ({...p, priority: e.target.value}))}>
          <option value="">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        {(filters.status || filters.priority) && (
          <button className="btn btn-secondary btn-sm" onClick={() => setFilters({ status: '', priority: '' })}>
            Clear filters
          </button>
        )}
      </div>

      {loading ? (
        <div className="loading"><div className="spinner"></div> Loading tasks...</div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>No tasks found</h3>
          <p>Create your first task to get started.</p>
          <button className="btn btn-primary" style={{marginTop:'1rem'}} onClick={() => setModal({ open: true, task: null })}>
            + Create Task
          </button>
        </div>
      ) : (
        <>
          <div className="tasks-grid">
            {tasks.map(task => (
              <div key={task.id} className={`task-card priority-${task.priority} status-${task.status}`}>
                <div className="task-header">
                  <h3 className={`task-title ${task.status === 'completed' ? 'completed' : ''}`}>{task.title}</h3>
                  <div className="task-actions">
                    <button className="btn btn-icon btn-secondary btn-sm" title="Edit" onClick={() => setModal({ open: true, task })}>✎</button>
                    <button className="btn btn-icon btn-danger btn-sm" title="Delete" onClick={() => setDeleteConfirm(task.id)}>✕</button>
                  </div>
                </div>
                {task.description && <p className="task-description">{task.description}</p>}
                <div className="task-meta">
                  <StatusChip s={task.status} />
                  <PriorityChip p={task.priority} />
                  {isAdmin && <span className="chip" style={{background:'#f1f5f9',color:'#64748b'}}>@{task.username}</span>}
                </div>
                {task.due_date && (
                  <p className="task-date">📅 Due: {new Date(task.due_date).toLocaleString()}</p>
                )}
              </div>
            ))}
          </div>
          {pagination.pages > 1 && (
            <div className="pagination">
              <span className="pagination-info">Page {pagination.page} of {pagination.pages} · {pagination.total} tasks</span>
              <div className="pagination-btns">
                <button className="btn btn-secondary btn-sm" disabled={pagination.page <= 1} onClick={() => fetchTasks(pagination.page - 1)}>← Prev</button>
                <button className="btn btn-secondary btn-sm" disabled={pagination.page >= pagination.pages} onClick={() => fetchTasks(pagination.page + 1)}>Next →</button>
              </div>
            </div>
          )}
        </>
      )}

      {modal.open && (
        <TaskModal task={modal.task} loading={saving}
          onClose={() => setModal({ open: false, task: null })}
          onSave={modal.task ? handleUpdate : handleCreate}
        />
      )}

      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal" style={{maxWidth:380}} onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">Delete Task?</h3>
            <p style={{color:'#64748b',margin:'1rem 0'}}>This action cannot be undone.</p>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
