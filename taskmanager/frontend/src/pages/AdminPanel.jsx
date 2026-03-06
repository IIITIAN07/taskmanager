import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useToast } from '../components/Toast';

export default function AdminPanel() {
  const { addToast } = useToast();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
      ]);
      setStats(statsRes.data.data);
      setUsers(usersRes.data.data.users);
    } catch (err) {
      addToast('Failed to load admin data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const toggleStatus = async (userId) => {
    try {
      const res = await api.patch(`/admin/users/${userId}/toggle-status`);
      const updated = res.data.data.user;
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_active: updated.is_active } : u));
      addToast(`User ${updated.is_active ? 'activated' : 'deactivated'}`);
    } catch (err) {
      addToast('Failed to update user', 'error');
    }
  };

  if (loading) return <div className="loading"><div className="spinner"></div> Loading admin panel...</div>;

  return (
    <div className="container" style={{paddingBottom:'3rem'}}>
      <div className="page-header">
        <h1 className="page-title">Admin Panel</h1>
        <p className="page-subtitle">System overview and user management</p>
      </div>

      {stats && (
        <div className="stats-grid" style={{marginBottom:'2rem'}}>
          <div className="stat-card">
            <div className="stat-label">Total Users</div>
            <div className="stat-value">{stats.totalUsers}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Tasks</div>
            <div className="stat-value">{stats.totalTasks}</div>
          </div>
          {stats.tasksByStatus?.map(s => (
            <div key={s.status} className="stat-card">
              <div className="stat-label">{s.status.replace('_', ' ')}</div>
              <div className="stat-value">{s.count}</div>
            </div>
          ))}
        </div>
      )}

      <div className="admin-section">
        <h2 className="section-title">👥 User Management</h2>
        <div style={{overflowX:'auto'}}>
          <table>
            <thead>
              <tr>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td><strong>{u.username}</strong></td>
                  <td style={{color:'#64748b'}}>{u.email}</td>
                  <td>
                    <span style={{
                      background: u.role === 'admin' ? '#ede9fe' : '#f1f5f9',
                      color: u.role === 'admin' ? '#7c3aed' : '#475569',
                      padding:'2px 10px',borderRadius:999,fontSize:'0.75rem',fontWeight:600
                    }}>{u.role}</span>
                  </td>
                  <td>
                    <span style={{
                      background: u.is_active ? '#d1fae5' : '#fee2e2',
                      color: u.is_active ? '#065f46' : '#dc2626',
                      padding:'2px 10px',borderRadius:999,fontSize:'0.75rem',fontWeight:600
                    }}>{u.is_active ? 'Active' : 'Inactive'}</span>
                  </td>
                  <td style={{color:'#64748b'}}>{new Date(u.created_at).toLocaleDateString()}</td>
                  <td>
                    {u.role !== 'admin' && (
                      <button
                        className={`btn btn-sm ${u.is_active ? 'btn-danger' : 'btn-success'}`}
                        onClick={() => toggleStatus(u.id)}
                      >
                        {u.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
