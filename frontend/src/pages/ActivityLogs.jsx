import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Activity } from 'lucide-react';

const ActivityLogs = () => {
  const { user } = useContext(AuthContext);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const config = {
          headers: { Authorization: `Bearer ${user.token}` },
        };
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/activities`, config);
        setLogs(response.data);
      } catch (error) {
        console.error('Error fetching logs:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, [user]);

  const getActionColor = (action) => {
    if (action.includes('Created')) return 'var(--success-color)';
    if (action.includes('Deleted')) return 'var(--danger-color)';
    if (action.includes('Updated')) return 'var(--warning-color)';
    if (action.includes('Login')) return 'var(--primary-color)';
    return 'var(--text-secondary)';
  };

  if (loading) return <div>Loading activity logs...</div>;

  return (
    <div>
      <h1 className="mb-2">Activity Logs</h1>
      
      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>User</th>
                <th>Action</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log._id}>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td>
                    {log.user ? (
                      <div className="flex align-center gap-1">
                        <span style={{ fontWeight: 500 }}>{log.user.name}</span>
                        <span className={`badge ${log.user.role === 'Admin' ? 'badge-admin' : 'badge-user'}`} style={{ fontSize: '0.65rem' }}>
                          {log.user.role}
                        </span>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--text-secondary)' }}>System / Deleted User</span>
                    )}
                  </td>
                  <td>
                    <span style={{ 
                      color: getActionColor(log.action),
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}>
                      <Activity size={14} />
                      {log.action}
                    </span>
                  </td>
                  <td>{log.details}</td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan="4" className="text-center" style={{ padding: '2rem' }}>
                    No activity logs found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ActivityLogs;
