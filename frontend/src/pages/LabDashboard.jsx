import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import '../App.css';

const LabDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [scheduleData, setScheduleData] = useState({ id: null, date: '' });
  const [resultData, setResultData] = useState({ id: null, result: '', file: null });
  const navigate = useNavigate();

  const fetchOrders = useCallback(async () => {
    try {
      const res = await API.get('/lab/staff/orders/');
      setOrders(res.data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate('/login');
      } else {
        setError('Failed to load lab orders');
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleSchedule = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/lab/staff/order/${scheduleData.id}/schedule/`, {
        confirmed_schedule: scheduleData.date
      });
      setScheduleData({ id: null, date: '' });
      fetchOrders();
    } catch (err) {
      alert('Failed to schedule order: ' + (err.response?.data?.msg || ''));
    }
  };


  const handleComplete = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('result', resultData.result);
      if (resultData.file) {
        formData.append('report_file', resultData.file);
      }

      await API.put(`/lab/staff/order/${resultData.id}/complete/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResultData({ id: null, result: '', file: null });
      fetchOrders();
    } catch (err) {
      alert('Failed to complete order: ' + (err.response?.data?.msg || ''));
    }
  };

  if (loading) return <div className="loading">Loading Lab Dashboard...</div>;

  const pendingOrders = orders.filter(o => o.status === 'pending');
  const scheduledOrders = orders.filter(o => o.status === 'scheduled');
  const completedOrders = orders.filter(o => o.status === 'completed');

  return (
    <div className="dashboard">
      <Navbar />

      <div className="dashboard-content">
        <div className="dashboard-welcome">
          <h2>🔬 Lab Portal</h2>
          <p>Laboratory Information Management System</p>
        </div>

        {error && <div className="error-box">{error}</div>}

        <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr' }}>
          
          <div className="card">
            <h2>📥 Pending Orders ({pendingOrders.length})</h2>
            {pendingOrders.length === 0 ? <p>No pending orders.</p> : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Test Name</th>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Preferred Schedule</th>
                    <th>Notes</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingOrders.map(order => (
                    <tr key={order.id}>
                      <td>{order.report_name}</td>
                      <td>{order.patient_name}</td>
                      <td>{order.doctor_name}</td>
                      <td>{order.preferred_schedule ? new Date(order.preferred_schedule).toLocaleString() : 'Not specified'}</td>
                      <td>{order.notes}</td>
                      <td>
                        {scheduleData.id === order.id ? (
                          <form onSubmit={handleSchedule} style={{display: 'flex', gap: '5px'}}>
                            <input 
                              type="datetime-local" 
                              required 
                              value={scheduleData.date}
                              onChange={(e) => setScheduleData({...scheduleData, date: e.target.value})}
                            />
                            <button type="submit" className="btn-primary" style={{padding: '5px'}}>Confirm</button>
                            <button type="button" onClick={() => setScheduleData({id: null, date: ''})} className="btn-secondary" style={{padding: '5px'}}>Cancel</button>
                          </form>
                        ) : (
                          <button onClick={() => setScheduleData({id: order.id, date: ''})} className="btn-primary">Schedule Test</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="card">
            <h2>⏳ Scheduled Tests ({scheduledOrders.length})</h2>
            {scheduledOrders.length === 0 ? <p>No scheduled tests.</p> : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Test Name</th>
                    <th>Patient</th>
                    <th>Confirmed Time</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {scheduledOrders.map(order => (
                    <tr key={order.id}>
                      <td>{order.report_name}</td>
                      <td>{order.patient_name}</td>
                      <td>{new Date(order.confirmed_schedule).toLocaleString()}</td>
                      <td>
                        {resultData.id === order.id ? (
                          <form onSubmit={handleComplete} style={{display: 'flex', gap: '5px', flexDirection: 'column'}}>
                            <textarea 
                              placeholder="Enter test results here..."
                              value={resultData.result}
                              onChange={(e) => setResultData({...resultData, result: e.target.value})}
                              style={{minHeight: '60px'}}
                            />
                            <input 
                              type="file" 
                              accept=".pdf,.doc,.docx,.jpg,.png" 
                              onChange={(e) => setResultData({...resultData, file: e.target.files[0]})}
                              style={{fontSize: '0.8rem'}}
                            />
                            <div style={{display: 'flex', gap: '5px'}}>
                              <button type="submit" className="btn-primary">Submit Result</button>
                              <button type="button" onClick={() => setResultData({id: null, result: '', file: null})} className="btn-secondary">Cancel</button>
                            </div>
                          </form>
                        ) : (
                          <button onClick={() => setResultData({id: order.id, result: '', file: null})} className="btn-primary">Enter Results</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="card">
            <h2>✅ Completed Reports ({completedOrders.length})</h2>
            {completedOrders.length === 0 ? <p>No completed reports.</p> : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Test Name</th>
                    <th>Patient</th>
                    <th>Completed On</th>
                    <th>Result</th>
                  </tr>
                </thead>
                <tbody>
                  {completedOrders.slice(0, 10).map(order => ( // Show only last 10
                    <tr key={order.id}>
                      <td>{order.report_name}</td>
                      <td>{order.patient_name}</td>
                      <td>{new Date(order.created_at).toLocaleDateString()}</td>
                      <td>{order.result.length > 50 ? order.result.substring(0, 50) + '...' : order.result}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default LabDashboard;
