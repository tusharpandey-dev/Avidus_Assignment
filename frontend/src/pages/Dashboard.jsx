import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Users, CheckSquare, Clock, CheckCircle } from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (user?.role === 'Admin') {
        try {
          const config = {
            headers: {
              Authorization: `Bearer ${user.token}`,
            },
          };
          const response = await axios.get(`${import.meta.env.VITE_API_URL}/users/stats`, config);
          setStats(response.data);
        } catch (error) {
          console.error('Error fetching stats:', error);
        }
      }
      setLoading(false);
    };

    fetchStats();
  }, [user]);

  return (
    <div>
      <h1 className="mb-2">Dashboard</h1>
      
      <div className="card mb-2">
        <h2>Welcome, {user?.name}!</h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          You are logged in as <span className={`badge ${user?.role === 'Admin' ? 'badge-admin' : 'badge-user'}`}>{user?.role}</span>
        </p>
      </div>

      {user?.role === 'Admin' && !loading && (
        <>
          <h3 className="mb-1">System Overview</h3>
          <div className="dashboard-grid">
            <div className="stat-card">
              <div className="stat-icon">
                <Users size={24} />
              </div>
              <div className="stat-details">
                <h4>Total Users</h4>
                <p>{stats.totalUsers}</p>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon">
                <CheckSquare size={24} />
              </div>
              <div className="stat-details">
                <h4>Total Tasks</h4>
                <p>{stats.totalTasks}</p>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success-color)' }}>
                <CheckCircle size={24} />
              </div>
              <div className="stat-details">
                <h4>Completed Tasks</h4>
                <p>{stats.completedTasks}</p>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning-color)' }}>
                <Clock size={24} />
              </div>
              <div className="stat-details">
                <h4>Pending Tasks</h4>
                <p>{stats.pendingTasks}</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
