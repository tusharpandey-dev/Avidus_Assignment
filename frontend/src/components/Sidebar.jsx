import { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, Users, CheckSquare, Activity, LogOut } from 'lucide-react';
import './Sidebar.css';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>RoleApp</h2>
        <div className="user-info">
          <p className="user-name">{user?.name}</p>
          <span className={`badge ${user?.role === 'Admin' ? 'badge-admin' : 'badge-user'}`}>
            {user?.role}
          </span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </NavLink>

        {user?.role === 'Admin' && (
          <>
            <NavLink to="/users" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              <Users size={20} />
              <span>User Management</span>
            </NavLink>
            <NavLink to="/activity-logs" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              <Activity size={20} />
              <span>Activity Logs</span>
            </NavLink>
          </>
        )}

        <NavLink to="/tasks" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          <CheckSquare size={20} />
          <span>{user?.role === 'Admin' ? 'Task Monitoring' : 'My Tasks'}</span>
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <button onClick={logout} className="btn btn-outline" style={{ width: '100%' }}>
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
