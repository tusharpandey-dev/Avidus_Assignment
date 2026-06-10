import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Trash2, Shield, User as UserIcon } from 'lucide-react';

const UserManagement = () => {
  const { user } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/users`, config);
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [user]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this user? This will also delete all their tasks.')) {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        };
        await axios.delete(`${import.meta.env.VITE_API_URL}/users/${id}`, config);
        setUsers(users.filter((u) => u._id !== id));
      } catch (error) {
        console.error('Error deleting user:', error);
        alert(error.response?.data?.message || 'Error deleting user');
      }
    }
  };

  const handleStatusChange = async (id, currentStatus) => {
    const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };
      const response = await axios.put(
        `${import.meta.env.VITE_API_URL}/users/${id}/status`,
        { status: newStatus },
        config
      );
      
      setUsers(users.map((u) => (u._id === id ? response.data : u)));
    } catch (error) {
      console.error('Error updating status:', error);
      alert(error.response?.data?.message || 'Error updating status');
    }
  };

  if (loading) return <div>Loading users...</div>;

  return (
    <div>
      <h1 className="mb-2">User Management</h1>
      
      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>
                    <div className="flex align-center gap-1">
                      <div className="stat-icon" style={{ width: 36, height: 36, margin: 0 }}>
                        <UserIcon size={18} />
                      </div>
                      <span style={{ fontWeight: 500 }}>{u.name}</span>
                    </div>
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`badge ${u.role === 'Admin' ? 'badge-admin' : 'badge-user'}`}>
                      {u.role === 'Admin' ? <><Shield size={12} style={{marginRight: 4, display: 'inline', verticalAlign: 'middle'}}/>Admin</> : 'User'}
                    </span>
                  </td>
                  <td>
                    <button 
                      className={`badge ${u.status === 'Active' ? 'badge-active' : 'badge-inactive'}`}
                      style={{ border: 'none', cursor: 'pointer' }}
                      onClick={() => handleStatusChange(u._id, u.status)}
                      disabled={u._id === user._id}
                      title={u._id === user._id ? "Cannot change your own status" : "Click to toggle status"}
                    >
                      {u.status}
                    </button>
                  </td>
                  <td>
                    <button 
                      className="btn btn-danger" 
                      style={{ padding: '0.4rem 0.8rem' }}
                      onClick={() => handleDelete(u._id)}
                      disabled={u._id === user._id}
                      title={u._id === user._id ? "Cannot delete yourself" : "Delete user"}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center" style={{ padding: '2rem' }}>
                    No users found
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

export default UserManagement;
