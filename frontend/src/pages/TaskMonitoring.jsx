import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Plus, Edit2, Trash2, CheckCircle, Clock } from 'lucide-react';

const TaskMonitoring = () => {
  const { user } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ id: null, title: '', description: '', status: 'Pending' });

  const isAdmin = user?.role === 'Admin';

  const fetchTasks = async () => {
    try {
      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };
      const endpoint = isAdmin ? '/tasks/all' : '/tasks';
      const response = await axios.get(`${import.meta.env.VITE_API_URL}${endpoint}`, config);
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };
      
      if (formData.id) {
        // Update
        const response = await axios.put(
          `${import.meta.env.VITE_API_URL}/tasks/${formData.id}`,
          { title: formData.title, description: formData.description, status: formData.status },
          config
        );
        setTasks(tasks.map(t => t._id === formData.id ? response.data : t));
      } else {
        // Create
        const response = await axios.post(
          `${import.meta.env.VITE_API_URL}/tasks`,
          { title: formData.title, description: formData.description },
          config
        );
        setTasks([...tasks, response.data]);
      }
      
      closeModal();
      if(isAdmin) fetchTasks(); // Refresh to get populated user data if admin
    } catch (error) {
      console.error('Error saving task:', error);
      alert(error.response?.data?.message || 'Error saving task');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        const config = {
          headers: { Authorization: `Bearer ${user.token}` },
        };
        await axios.delete(`${import.meta.env.VITE_API_URL}/tasks/${id}`, config);
        setTasks(tasks.filter((t) => t._id !== id));
      } catch (error) {
        console.error('Error deleting task:', error);
        alert(error.response?.data?.message || 'Error deleting task');
      }
    }
  };

  const openModal = (task = null) => {
    if (task) {
      setFormData({ id: task._id, title: task.title, description: task.description, status: task.status });
    } else {
      setFormData({ id: null, title: '', description: '', status: 'Pending' });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setFormData({ id: null, title: '', description: '', status: 'Pending' });
  };

  if (loading) return <div>Loading tasks...</div>;

  return (
    <div>
      <div className="flex justify-between align-center mb-2">
        <h1>{isAdmin ? 'Task Monitoring' : 'My Tasks'}</h1>
        {!isAdmin && (
          <button className="btn btn-primary" onClick={() => openModal()}>
            <Plus size={18} /> New Task
          </button>
        )}
      </div>
      
      <div className="dashboard-grid">
        {tasks.map((task) => (
          <div key={task._id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="flex justify-between align-center mb-1">
              <span className={`badge ${task.status === 'Completed' ? 'badge-active' : task.status === 'In Progress' ? 'badge-admin' : 'badge-warning'}`} style={{ backgroundColor: task.status === 'Pending' ? 'rgba(245, 158, 11, 0.2)' : undefined, color: task.status === 'Pending' ? 'var(--warning-color)' : undefined }}>
                {task.status === 'Completed' ? <CheckCircle size={12} style={{marginRight: 4, display: 'inline', verticalAlign: 'middle'}}/> : <Clock size={12} style={{marginRight: 4, display: 'inline', verticalAlign: 'middle'}}/>}
                {task.status}
              </span>
              <div className="flex gap-1">
                {(!isAdmin || task.user?._id === user._id) && (
                  <button className="btn btn-outline" style={{ padding: '0.3rem', border: 'none' }} onClick={() => openModal(task)}>
                    <Edit2 size={16} />
                  </button>
                )}
                <button className="btn btn-danger" style={{ padding: '0.3rem', background: 'transparent', color: 'var(--danger-color)' }} onClick={() => handleDelete(task._id)}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            
            <h3 style={{ margin: '0.5rem 0' }}>{task.title}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', flex: 1 }}>{task.description}</p>
            
            <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              {isAdmin && task.user && (
                <div style={{ marginBottom: '0.3rem' }}><strong>User:</strong> {task.user.name}</div>
              )}
              <div><strong>Created:</strong> {new Date(task.createdAt).toLocaleDateString()}</div>
            </div>
          </div>
        ))}
      </div>

      {tasks.length === 0 && (
        <div className="card text-center" style={{ padding: '3rem' }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>No tasks found.</p>
          {!isAdmin && (
            <button className="btn btn-primary" onClick={() => openModal()}>
              Create your first task
            </button>
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="card" style={{ width: '100%', maxWidth: '500px' }}>
            <h2 className="mb-2">{formData.id ? 'Edit Task' : 'New Task'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Title</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea 
                  className="form-control" 
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows="4"
                  required
                />
              </div>
              {formData.id && (
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select 
                    className="form-control" 
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              )}
              <div className="flex justify-between mt-2">
                <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">{formData.id ? 'Save Changes' : 'Create Task'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskMonitoring;
