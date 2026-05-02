import '../App.css';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Spinner from '../components/Spinner';
import API from '../api/axios';
import { downloadBillPDF } from '../utils/generatePDF';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, PieChart, Pie, Cell, Legend, ResponsiveContainer
} from 'recharts';

const COLORS = ['#2563eb', '#f59e0b', '#10b981', '#ef4444'];

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [appointments, setAppointments] = useState([]);
  const [profile, setProfile] = useState(null);
  const [labReports, setLabReports] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [bills, setBills] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [activeTab, setActiveTab] = useState('appointments');
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [profileData, setProfileData] = useState({
    specialization: '', department: '', license_number: '', available_days: []
  });
  const [profileMsg, setProfileMsg] = useState('');
  const [loading, setLoading] = useState(true);

  // Lab
  const [showLabForm, setShowLabForm] = useState(false);
  const [labData, setLabData] = useState({
    patient_id: '', report_name: '', report_type: '', result: '', notes: '', preferred_schedule: ''
  });
  const [labMsg, setLabMsg] = useState('');

  // Pharmacy
  const [showPrescForm, setShowPrescForm] = useState(false);
  const [prescData, setPrescData] = useState({
    appointment_id: '', patient_id: '', notes: '',
    medicines: [{ medicine_name: '', dosage: '', frequency: '', duration: '', instructions: '' }]
  });
  const [prescMsg, setPrescMsg] = useState('');

  // Billing
  const [showBillForm, setShowBillForm] = useState(false);
  const [billData, setBillData] = useState({
    patient_id: '', appointment_id: '',
    consultation_fee: '', medicine_charges: '', lab_charges: ''
  });
  const [billMsg, setBillMsg] = useState('');

  // Search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const [dashRes, apptRes, profileRes, labRes, prescRes, billRes, analyticsRes] = await Promise.all([
        API.get('/doctor/dashboard/'),
        API.get('/doctor/appointments/'),
        API.get('/doctor/profile/'),
        API.get('/lab/doctor/'),
        API.get('/pharmacy/doctor/'),
        API.get('/billing/doctor/'),
        API.get('/doctor/analytics/'),
      ]);
      setStats(dashRes.data);
      setAppointments(apptRes.data);
      setProfile(profileRes.data);
      setLabReports(labRes.data);
      setPrescriptions(prescRes.data);
      setBills(billRes.data);
      setAnalytics(analyticsRes.data);
      setProfileData({
        specialization: profileRes.data.specialization || '',
        department: profileRes.data.department || '',
        license_number: profileRes.data.license_number || '',
        available_days: profileRes.data.available_days || [],
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      await API.put('/doctor/profile/update/', profileData);
      setProfileMsg('Profile updated successfully! ✅');
      setShowEditProfile(false);
      const res = await API.get('/doctor/profile/');
      setProfile(res.data);
    } catch (err) {
      setProfileMsg(err.response?.data?.msg || 'Update failed');
    }
  };

  const toggleDay = (day) => {
    setProfileData(prev => ({
      ...prev,
      available_days: prev.available_days.includes(day)
        ? prev.available_days.filter(d => d !== day)
        : [...prev.available_days, day]
    }));
  };

  const updateStatus = async (id, status) => {
    try {
      await API.put(`/doctor/appointments/${id}/`, { status });
      setAppointments(prev =>
        prev.map(a => a.id === id ? { ...a, status } : a)
      );
    } catch (err) {
      alert('Update failed');
    }
  };

  const handleLabSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/lab/', labData);
      setLabMsg('Lab report added ✅');
      setShowLabForm(false);
      setLabData({ patient_id: '', report_name: '', report_type: '', result: '', notes: '' });
      const res = await API.get('/lab/doctor/');
      setLabReports(res.data);
    } catch (err) {
      setLabMsg(err.response?.data?.msg || 'Failed to add report');
    }
  };

  const addMedicineRow = () => {
    setPrescData(prev => ({
      ...prev,
      medicines: [...prev.medicines,
        { medicine_name: '', dosage: '', frequency: '', duration: '', instructions: '' }]
    }));
  };

  const removeMedicineRow = (index) => {
    setPrescData(prev => ({
      ...prev,
      medicines: prev.medicines.filter((_, i) => i !== index)
    }));
  };

  const updateMedicine = (index, field, value) => {
    setPrescData(prev => {
      const updated = [...prev.medicines];
      updated[index][field] = value;
      return { ...prev, medicines: updated };
    });
  };

  const handlePrescSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/pharmacy/', prescData);
      setPrescMsg('Prescription created ✅');
      setShowPrescForm(false);
      setPrescData({
        appointment_id: '', patient_id: '', notes: '',
        medicines: [{ medicine_name: '', dosage: '', frequency: '', duration: '', instructions: '' }]
      });
      const res = await API.get('/pharmacy/doctor/');
      setPrescriptions(res.data);
    } catch (err) {
      setPrescMsg(err.response?.data?.msg || 'Failed to create prescription');
    }
  };

  const handleBillSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/billing/', billData);
      setBillMsg('Bill created ✅');
      setShowBillForm(false);
      setBillData({
        patient_id: '', appointment_id: '',
        consultation_fee: '', medicine_charges: '', lab_charges: ''
      });
      const res = await API.get('/billing/doctor/');
      setBills(res.data);
    } catch (err) {
      setBillMsg(err.response?.data?.msg || 'Failed to create bill');
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearchLoading(true);
    setHasSearched(true);
    try {
      const res = await API.get(`/doctor/search-patients/?query=${searchQuery}`);
      setSearchResults(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setSearchLoading(false);
    }
  };

  if (loading) return <Spinner />;

  const tabs = [
    { key: 'appointments', label: '📅 Appointments' },
    { key: 'profile', label: '🩺 Profile' },
    { key: 'lab', label: '🧪 Lab Reports' },
    { key: 'pharmacy', label: '💊 Pharmacy' },
    { key: 'billing', label: '💰 Billing' },
    { key: 'analytics', label: '📊 Analytics' },
    { key: 'search', label: '🔍 Search Patients' },
  ];

  return (
    <div className="dashboard">
      <Navbar />
      <div className="dashboard-content">

        <div className="dashboard-welcome">
          <h2>Good day, Dr. {user?.name} 👨‍⚕️</h2>
          <p>Here's your dashboard overview</p>
        </div>

        {profileMsg && <div className="success-box">{profileMsg}</div>}

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <p>Today's Patients</p>
            <h3>{stats.todayCount || 0}</h3>
          </div>
          <div className="stat-card yellow">
            <p>Pending Appointments</p>
            <h3>{stats.pendingCount || 0}</h3>
          </div>
          <div className="stat-card green">
            <p>Total Patients</p>
            <h3>{stats.totalPatients || 0}</h3>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', flexWrap: 'wrap' }}>
          {tabs.map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              style={{
                padding: '10px 20px', borderRadius: '10px', border: 'none',
                cursor: 'pointer', fontWeight: '600', fontSize: '14px',
                background: activeTab === tab.key ? '#2563eb' : '#e2e8f0',
                color: activeTab === tab.key ? 'white' : '#64748b',
              }}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── APPOINTMENTS TAB ── */}
        {activeTab === 'appointments' && (
          <div className="card">
            <h3>📅 Appointments</h3>
            {appointments.length === 0 ? (
              <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>
                No appointments yet
              </p>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Date & Time</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map(appt => (
                      <tr key={appt.id}>
                        <td>{appt.patient_name}</td>
                        <td>{new Date(appt.appointment_date).toLocaleString()}</td>
                        <td>
                          <span className={`badge badge-${appt.status}`}>
                            {appt.status}
                          </span>
                        </td>
                        <td>
                          <div className="btn-actions">
                            {appt.status === 'pending' && (
                              <>
                                <button className="btn-green"
                                  onClick={() => updateStatus(appt.id, 'confirmed')}>
                                  Confirm
                                </button>
                                <button className="btn-red"
                                  onClick={() => updateStatus(appt.id, 'cancelled')}>
                                  Cancel
                                </button>
                              </>
                            )}
                            {appt.status === 'confirmed' && (
                              <button className="btn-blue"
                                onClick={() => updateStatus(appt.id, 'completed')}>
                                Mark Done
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── PROFILE TAB ── */}
        {activeTab === 'profile' && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0 }}>🩺 My Profile</h3>
              <button className="btn-blue"
                onClick={() => setShowEditProfile(!showEditProfile)}>
                {showEditProfile ? 'Cancel' : '✏️ Edit Profile'}
              </button>
            </div>
            {showEditProfile ? (
              <form onSubmit={handleProfileUpdate}>
                <div className="booking-grid">
                  <div className="form-group">
                    <label>Specialization</label>
                    <input type="text" placeholder="e.g. Cardiologist"
                      value={profileData.specialization}
                      onChange={e => setProfileData({ ...profileData, specialization: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Department</label>
                    <input type="text" placeholder="e.g. Cardiology"
                      value={profileData.department}
                      onChange={e => setProfileData({ ...profileData, department: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>License Number</label>
                    <input type="text" placeholder="Medical license number"
                      value={profileData.license_number}
                      onChange={e => setProfileData({ ...profileData, license_number: e.target.value })} />
                  </div>
                </div>
                <div className="form-group" style={{ marginTop: '16px' }}>
                  <label>Available Days</label>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '8px' }}>
                    {DAYS.map(day => (
                      <button type="button" key={day} onClick={() => toggleDay(day)}
                        style={{
                          padding: '6px 14px', borderRadius: '20px',
                          border: '1px solid #ddd', cursor: 'pointer', fontSize: '13px',
                          background: profileData.available_days.includes(day) ? '#2563eb' : 'white',
                          color: profileData.available_days.includes(day) ? 'white' : '#555',
                        }}>
                        {day}
                      </button>
                    ))}
                  </div>
                </div>
                <button type="submit" className="btn-primary"
                  style={{ marginTop: '16px', width: 'auto', padding: '10px 28px' }}>
                  Save Profile
                </button>
              </form>
            ) : (
              <div className="profile-grid">
                <div className="profile-item">
                  <p>Specialization</p><p>{profile?.specialization || 'Not set'}</p>
                </div>
                <div className="profile-item">
                  <p>Department</p><p>{profile?.department || 'Not set'}</p>
                </div>
                <div className="profile-item">
                  <p>License Number</p><p>{profile?.license_number || 'Not set'}</p>
                </div>
                <div className="profile-item">
                  <p>Available Days</p>
                  <p>{profile?.available_days?.join(', ') || 'Not set'}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── LAB REPORTS TAB ── */}
        {activeTab === 'lab' && (
          <div>
            {labMsg && <div className="success-box">{labMsg}</div>}
            <button className="btn-book" onClick={() => setShowLabForm(!showLabForm)}>
              {showLabForm ? '✕ Close' : '+ Add Lab Report'}
            </button>
            {showLabForm && (
              <div className="card">
                <h3>🧪 Add Lab Report</h3>
                <form onSubmit={handleLabSubmit}>
                  <div className="booking-grid">
                    <div className="form-group">
                      <label>Select Patient</label>
                      <select value={labData.patient_id}
                        onChange={e => setLabData({ ...labData, patient_id: e.target.value })}
                        required>
                        <option value="">-- Select Patient --</option>
                        {appointments.filter((a, i, arr) =>
                          arr.findIndex(x => x.patient_name === a.patient_name) === i
                        ).map(appt => (
                          <option key={appt.id} value={appt.patient_id}>
                            {appt.patient_name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Report Name</label>
                      <input type="text" placeholder="e.g. Blood Test"
                        value={labData.report_name}
                        onChange={e => setLabData({ ...labData, report_name: e.target.value })}
                        required />
                    </div>
                    <div className="form-group">
                      <label>Report Type</label>
                      <select value={labData.report_type}
                        onChange={e => setLabData({ ...labData, report_type: e.target.value })}>
                        <option value="">Select Type</option>
                        <option>Blood Test</option>
                        <option>Urine Test</option>
                        <option>X-Ray</option>
                        <option>MRI</option>
                        <option>CT Scan</option>
                        <option>ECG</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Preferred Schedule</label>
                      <input type="datetime-local" 
                        value={labData.preferred_schedule || ''}
                        onChange={e => setLabData({ ...labData, preferred_schedule: e.target.value })}
                        required />
                    </div>
                  </div>
                  <div className="form-group" style={{ marginTop: '12px' }}>
                    <label>Doctor Notes</label>
                    <input type="text" placeholder="Additional notes"
                      value={labData.notes}
                      onChange={e => setLabData({ ...labData, notes: e.target.value })} />
                  </div>
                  <button type="submit" className="btn-primary"
                    style={{ marginTop: '16px', width: 'auto', padding: '10px 28px' }}>
                    Request Lab Order
                  </button>
                </form>
              </div>
            )}
            <div className="card">
              <h3>🧪 Lab Reports Issued</h3>
              {labReports.length === 0 ? (
                <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>
                  No lab reports yet
                </p>
              ) : (
                labReports.map(report => (
                  <div key={report.id} className="lab-item">
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <h4>{report.report_name}</h4>
                      <span className={`badge badge-${report.status}`}>
                        {report.status}
                      </span>
                    </div>
                    <p>Patient: {report.patient_name} • Requested: {new Date(report.created_at).toLocaleDateString()}</p>
                    
                    {report.status === 'scheduled' && report.confirmed_schedule && (
                      <div style={{ background: '#e0f2fe', padding: '8px', borderRadius: '4px', marginTop: '8px' }}>
                        <strong style={{color: '#0284c7'}}>📅 Scheduled for: {new Date(report.confirmed_schedule).toLocaleString()}</strong>
                      </div>
                    )}

                    {report.status === 'pending' && report.preferred_schedule && (
                      <div style={{ background: '#fef3c7', padding: '8px', borderRadius: '4px', marginTop: '8px' }}>
                        <strong style={{color: '#d97706'}}>⏳ Preferred: {new Date(report.preferred_schedule).toLocaleString()} (Waiting for confirmation)</strong>
                      </div>
                    )}

                    {report.status === 'completed' && report.result && (
                      <div className="lab-result" style={{ marginTop: '12px' }}>
                        <strong>Test Results:</strong><br/>
                        {report.result}
                      </div>
                    )}
                    {report.notes && (
                      <p style={{ marginTop: '6px', fontSize: '13px' }}>Notes: {report.notes}</p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ── PHARMACY TAB ── */}
        {activeTab === 'pharmacy' && (
          <div>
            {prescMsg && <div className="success-box">{prescMsg}</div>}
            <button className="btn-book" onClick={() => setShowPrescForm(!showPrescForm)}>
              {showPrescForm ? '✕ Close' : '+ Write Prescription'}
            </button>
            {showPrescForm && (
              <div className="card">
                <h3>💊 Write Prescription</h3>
                <form onSubmit={handlePrescSubmit}>
                  <div className="booking-grid">
                    <div className="form-group">
                      <label>Select Appointment</label>
                      <select value={prescData.appointment_id}
                        onChange={e => {
                          const appt = appointments.find(a => a.id === parseInt(e.target.value));
                          setPrescData({
                            ...prescData,
                            appointment_id: e.target.value,
                            patient_id: appt?.patient_id || ''
                          });
                        }} required>
                        <option value="">-- Select Appointment --</option>
                        {appointments
                          .filter(a => a.status === 'confirmed' || a.status === 'completed')
                          .map(appt => (
                            <option key={appt.id} value={appt.id}>
                              {appt.patient_name} — {new Date(appt.appointment_date).toLocaleDateString()}
                            </option>
                          ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Notes</label>
                      <input type="text" placeholder="General notes"
                        value={prescData.notes}
                        onChange={e => setPrescData({ ...prescData, notes: e.target.value })} />
                    </div>
                  </div>
                  <div style={{ marginTop: '16px' }}>
                    <label style={{ fontWeight: '600', fontSize: '14px' }}>Medicines</label>
                    {prescData.medicines.map((med, index) => (
                      <div key={index} className="medicine-row" style={{ marginTop: '10px' }}>
                        <div className="form-group">
                          <label>Medicine Name</label>
                          <input type="text" placeholder="e.g. Paracetamol"
                            value={med.medicine_name}
                            onChange={e => updateMedicine(index, 'medicine_name', e.target.value)}
                            required />
                        </div>
                        <div className="form-group">
                          <label>Dosage</label>
                          <input type="text" placeholder="e.g. 500mg"
                            value={med.dosage}
                            onChange={e => updateMedicine(index, 'dosage', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label>Frequency</label>
                          <input type="text" placeholder="e.g. 3x daily"
                            value={med.frequency}
                            onChange={e => updateMedicine(index, 'frequency', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label>Duration</label>
                          <input type="text" placeholder="e.g. 5 days"
                            value={med.duration}
                            onChange={e => updateMedicine(index, 'duration', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label>Instructions</label>
                          <input type="text" placeholder="e.g. After food"
                            value={med.instructions}
                            onChange={e => updateMedicine(index, 'instructions', e.target.value)} />
                        </div>
                        {prescData.medicines.length > 1 && (
                          <button type="button" className="btn-remove"
                            onClick={() => removeMedicineRow(index)}>✕</button>
                        )}
                      </div>
                    ))}
                    <button type="button" className="btn-add-medicine" onClick={addMedicineRow}>
                      + Add Another Medicine
                    </button>
                  </div>
                  <button type="submit" className="btn-primary"
                    style={{ marginTop: '16px', width: 'auto', padding: '10px 28px' }}>
                    Save Prescription
                  </button>
                </form>
              </div>
            )}
            <div className="card">
              <h3>💊 Prescriptions Written</h3>
              {prescriptions.length === 0 ? (
                <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>
                  No prescriptions yet
                </p>
              ) : (
                prescriptions.map(presc => (
                  <div key={presc.id} className="prescription-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <h4>Patient: {presc.patient_name}</h4>
                      <span style={{ fontSize: '13px', color: '#64748b' }}>
                        {new Date(presc.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    {presc.notes && <p>Notes: {presc.notes}</p>}
                    {presc.medicines?.map((med, i) => (
                      <div key={i} className="medicine-item">
                        <strong>{med.medicine_name}</strong> — {med.dosage}<br />
                        <span>{med.frequency} for {med.duration} • {med.instructions}</span>
                      </div>
                    ))}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ── BILLING TAB ── */}
        {activeTab === 'billing' && (
          <div>
            {billMsg && <div className="success-box">{billMsg}</div>}
            <button className="btn-book" onClick={() => setShowBillForm(!showBillForm)}>
              {showBillForm ? '✕ Close' : '+ Generate Bill'}
            </button>
            {showBillForm && (
              <div className="card">
                <h3>💰 Generate Bill</h3>
                <form onSubmit={handleBillSubmit}>
                  <div className="booking-grid">
                    <div className="form-group">
                      <label>Select Appointment</label>
                      <select value={billData.appointment_id}
                        onChange={e => {
                          const appt = appointments.find(a => a.id === parseInt(e.target.value));
                          setBillData({
                            ...billData,
                            appointment_id: e.target.value,
                            patient_id: appt?.patient_id || ''
                          });
                        }} required>
                        <option value="">-- Select Appointment --</option>
                        {appointments.filter(a => a.status === 'completed').map(appt => (
                          <option key={appt.id} value={appt.id}>
                            {appt.patient_name} — {new Date(appt.appointment_date).toLocaleDateString()}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Consultation Fee (₹)</label>
                      <input type="number" placeholder="e.g. 500"
                        value={billData.consultation_fee}
                        onChange={e => setBillData({ ...billData, consultation_fee: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Medicine Charges (₹)</label>
                      <input type="number" placeholder="e.g. 200"
                        value={billData.medicine_charges}
                        onChange={e => setBillData({ ...billData, medicine_charges: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Lab Charges (₹)</label>
                      <input type="number" placeholder="e.g. 300"
                        value={billData.lab_charges}
                        onChange={e => setBillData({ ...billData, lab_charges: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Total (₹)</label>
                      <input type="text" readOnly
                        value={`₹ ${(
                          parseFloat(billData.consultation_fee || 0) +
                          parseFloat(billData.medicine_charges || 0) +
                          parseFloat(billData.lab_charges || 0)
                        ).toFixed(2)}`}
                        style={{ background: '#f0fdf4', fontWeight: '700', color: '#16a34a' }} />
                    </div>
                  </div>
                  <button type="submit" className="btn-primary"
                    style={{ marginTop: '16px', width: 'auto', padding: '10px 28px' }}>
                    Generate Bill
                  </button>
                </form>
              </div>
            )}
            <div className="card">
              <h3>💰 Bills Generated</h3>
              {bills.length === 0 ? (
                <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>
                  No bills yet
                </p>
              ) : (
                bills.map(bill => (
                  <div key={bill.id} className="bill-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <h4 style={{ fontWeight: '600' }}>Patient: {bill.patient_name}</h4>
                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <span className={`badge ${bill.status === 'paid' ? 'badge-confirmed' : 'badge-pending'}`}>
                          {bill.status}
                        </span>
                        <button className="btn-blue"
                          onClick={() => downloadBillPDF(bill, bill.patient_name, user?.name)}>
                          ⬇️ PDF
                        </button>
                      </div>
                    </div>
                    <div className="bill-row"><span>Consultation Fee</span><span>₹ {bill.consultation_fee}</span></div>
                    <div className="bill-row"><span>Medicine Charges</span><span>₹ {bill.medicine_charges}</span></div>
                    <div className="bill-row"><span>Lab Charges</span><span>₹ {bill.lab_charges}</span></div>
                    <div className="bill-total"><span>Total Amount</span><span>₹ {bill.total_amount}</span></div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ── ANALYTICS TAB ── */}
        {activeTab === 'analytics' && (
          <div>
            <div className="revenue-box">
              <p>💰 This Month's Revenue</p>
              <h2>₹ {analytics?.monthlyRevenue?.toFixed(2) || '0.00'}</h2>
            </div>
            <div className="analytics-grid">
              <div className="analytics-card">
                <h4>📅 Appointments — Last 7 Days</h4>
                {analytics?.dailyAppointments?.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={analytics.dailyAppointments}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="date"
                        tickFormatter={d => new Date(d).toLocaleDateString('en-IN', {
                          day: '2-digit', month: 'short'
                        })}
                        fontSize={12} />
                      <YAxis fontSize={12} allowDecimals={false} />
                      <Tooltip
                        labelFormatter={d => new Date(d).toLocaleDateString()}
                        formatter={(val) => [val, 'Appointments']} />
                      <Line type="monotone" dataKey="count" stroke="#2563eb"
                        strokeWidth={3} dot={{ fill: '#2563eb', r: 5 }} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>No data yet</p>
                )}
              </div>
              <div className="analytics-card">
                <h4>📊 Appointment Status Breakdown</h4>
                {analytics?.statusBreakdown?.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie
                        data={analytics.statusBreakdown}
                        dataKey="count"
                        nameKey="status"
                        cx="50%" cy="50%"
                        outerRadius={80}>
                        {analytics.statusBreakdown.map((_, index) => (
                          <Cell key={index} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Legend />
                      <Tooltip formatter={(val, name) => [val, name]} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>No data yet</p>
                )}
              </div>
            </div>
            <div className="analytics-card">
              <h4>🏆 Most Visited Patients</h4>
              {analytics?.topPatients?.length > 0 ? (
                analytics.topPatients.map((p, i) => (
                  <div key={i} className="top-patient-item">
                    <span>#{i + 1} {p.name}</span>
                    <span className="visit-badge">{p.visits} visits</span>
                  </div>
                ))
              ) : (
                <p style={{ color: '#94a3b8', textAlign: 'center', padding: '16px' }}>No data yet</p>
              )}
            </div>
          </div>
        )}

        {/* ── SEARCH PATIENTS TAB ── */}
        {activeTab === 'search' && (
          <div className="card">
            <h3>🔍 Search Patients</h3>
            <div className="search-box">
              <input
                type="text"
                placeholder="Search by name, email, phone or ABHA ID..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
              />
              <button className="btn-primary"
                style={{ width: 'auto', padding: '12px 24px' }}
                onClick={handleSearch}>
                {searchLoading ? 'Searching...' : 'Search'}
              </button>
            </div>

            {hasSearched && (
              searchResults.length === 0 ? (
                <p className="no-results">No patients found for "{searchQuery}"</p>
              ) : (
                searchResults.map((patient, i) => (
                  <div key={i} className="search-result-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h4>👤 {patient.name}</h4>
                      <span className="visit-badge">{patient.total_visits} visits</span>
                    </div>
                    <div className="search-result-grid">
                      <div>
                        <p>Email</p>
                        <p>{patient.email || 'Not set'}</p>
                      </div>
                      <div>
                        <p>Phone</p>
                        <p>{patient.phone || 'Not set'}</p>
                      </div>
                      <div>
                        <p>Blood Group</p>
                        <p>{patient.blood_group || 'Not set'}</p>
                      </div>
                      <div>
                        <p>ABHA ID</p>
                        <p>{patient.abha_id || 'Not linked'}</p>
                      </div>
                      <div>
                        <p>Date of Birth</p>
                        <p>{patient.date_of_birth
                          ? new Date(patient.date_of_birth).toLocaleDateString()
                          : 'Not set'}
                        </p>
                      </div>
                      <div>
                        <p>Last Visit</p>
                        <p>{patient.last_visit
                          ? new Date(patient.last_visit).toLocaleDateString()
                          : 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default DoctorDashboard;