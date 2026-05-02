import '../App.css';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Spinner from '../components/Spinner';
import API from '../api/axios';
import { requestNotificationPermission, showNotification } from '../utils/notifications';

const PatientDashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [labReports, setLabReports] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [bills, setBills] = useState([]);
  const [activeTab, setActiveTab] = useState('appointments');
  const [showBooking, setShowBooking] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [bookingData, setBookingData] = useState({
    doctor_id: '', appointment_date: '', notes: ''
  });
  const [profileData, setProfileData] = useState({
    abha_id: '', date_of_birth: '', blood_group: '',
    phone: '', address: '', emergency_contact: ''
  });
  const [loading, setLoading] = useState(true);
  const [bookingMsg, setBookingMsg] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [profileMsg, setProfileMsg] = useState('');

  const bookingMsgRef = useRef(null);
  const bookingErrorRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, apptRes, docRes, labRes, prescRes, billRes] = await Promise.all([
          API.get('/patient/profile/'),
          API.get('/patient/appointments/'),
          API.get('/patient/doctors/'),
          API.get('/lab/patient/'),
          API.get('/pharmacy/patient/'),
          API.get('/billing/patient/'),
        ]);
        setProfile(profileRes.data);
        setProfileData({
          abha_id: profileRes.data.abha_id || '',
          date_of_birth: profileRes.data.date_of_birth || '',
          blood_group: profileRes.data.blood_group || '',
          phone: profileRes.data.phone || '',
          address: profileRes.data.address || '',
          emergency_contact: profileRes.data.emergency_contact || '',
        });
        setAppointments(apptRes.data);
        setDoctors(docRes.data);
        setLabReports(labRes.data);
        setPrescriptions(prescRes.data);
        setBills(billRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();

    // Request notification permission when patient logs in
    requestNotificationPermission();
  }, []);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      await API.put('/patient/profile/update/', profileData);
      setProfileMsg('Profile updated successfully! ✅');
      setShowEditProfile(false);
      const res = await API.get('/patient/profile/');
      setProfile(res.data);
    } catch (err) {
      setProfileMsg(err.response?.data?.msg || 'Update failed');
    }
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setBookingError('');
    setBookingMsg('');
    try {
      await API.post('/patient/appointments/book/', bookingData);
      setBookingMsg('Appointment booked successfully! ✅');
      setShowBooking(false);
      setBookingData({ doctor_id: '', appointment_date: '', notes: '' });
      const res = await API.get('/patient/appointments/');
      setAppointments(res.data);
      showNotification(
        '🏥 Appointment Booked!',
        'Your appointment has been booked successfully. Waiting for doctor confirmation.'
      );
      setTimeout(() => {
        bookingMsgRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    } catch (err) {
      const errorMsg = err.response?.data?.msg || 'Booking failed';
      setBookingError(errorMsg);
      setTimeout(() => {
        bookingErrorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    }
  };

  const handleCancel = async (id) => {
    try {
      await API.put(`/patient/appointments/${id}/cancel/`);
      setAppointments(prev =>
        prev.map(a => a.id === id ? { ...a, status: 'cancelled' } : a)
      );
      showNotification(
        '❌ Appointment Cancelled',
        'Your appointment has been cancelled.'
      );
    } catch (err) {
      alert('Cancel failed');
    }
  };

  const handlePayBill = async (id) => {
    try {
      await API.put(`/billing/${id}/pay/`);
      setBills(prev =>
        prev.map(b => b.id === id ? { ...b, status: 'paid' } : b)
      );
      showNotification(
        '💳 Payment Successful!',
        'Your bill has been paid successfully.'
      );
    } catch (err) {
      alert('Payment failed');
    }
  };

  if (loading) return <Spinner />;

  const tabs = [
    { key: 'appointments', label: '📅 Appointments' },
    { key: 'lab', label: '🧪 Lab Reports' },
    { key: 'pharmacy', label: '💊 Prescriptions' },
    { key: 'billing', label: '💰 Bills' },
  ];

  return (
    <div className="dashboard">
      <Navbar />
      <div className="dashboard-content">

        <div className="dashboard-welcome">
          <h2>Welcome, {user?.name} 👋</h2>
          <p>Manage your health</p>
        </div>

        {bookingMsg && (
          <div ref={bookingMsgRef} className="success-box">
            {bookingMsg}
          </div>
        )}
        {profileMsg && (
          <div className="success-box">{profileMsg}</div>
        )}

        {/* Profile Card */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0 }}>👤 My Profile</h3>
            <button className="btn-blue" onClick={() => setShowEditProfile(!showEditProfile)}>
              {showEditProfile ? 'Cancel' : '✏️ Edit Profile'}
            </button>
          </div>

          {showEditProfile ? (
            <form onSubmit={handleProfileUpdate}>
              <div className="booking-grid">
                <div className="form-group">
                  <label>ABHA ID</label>
                  <input type="text" placeholder="Enter ABHA ID"
                    value={profileData.abha_id}
                    onChange={e => setProfileData({ ...profileData, abha_id: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Date of Birth</label>
                  <input type="date"
                    value={profileData.date_of_birth}
                    onChange={e => setProfileData({ ...profileData, date_of_birth: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Blood Group</label>
                  <select value={profileData.blood_group}
                    onChange={e => setProfileData({ ...profileData, blood_group: e.target.value })}>
                    <option value="">Select</option>
                    {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input type="text" placeholder="Phone number"
                    value={profileData.phone}
                    onChange={e => setProfileData({ ...profileData, phone: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <input type="text" placeholder="Your address"
                    value={profileData.address}
                    onChange={e => setProfileData({ ...profileData, address: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Emergency Contact</label>
                  <input type="text" placeholder="Emergency contact name & number"
                    value={profileData.emergency_contact}
                    onChange={e => setProfileData({ ...profileData, emergency_contact: e.target.value })}
                  />
                </div>
              </div>
              <button type="submit" className="btn-primary"
                style={{ marginTop: '16px', width: 'auto', padding: '10px 28px' }}>
                Save Profile
              </button>
            </form>
          ) : (
            <div className="profile-grid">
              <div className="profile-item"><p>ABHA ID</p><p>{profile?.abha_id || 'Not linked'}</p></div>
              <div className="profile-item"><p>Blood Group</p><p>{profile?.blood_group || 'Not set'}</p></div>
              <div className="profile-item"><p>Phone</p><p>{profile?.phone || 'Not set'}</p></div>
              <div className="profile-item"><p>Date of Birth</p><p>{profile?.date_of_birth || 'Not set'}</p></div>
              <div className="profile-item"><p>Address</p><p>{profile?.address || 'Not set'}</p></div>
              <div className="profile-item"><p>Emergency Contact</p><p>{profile?.emergency_contact || 'Not set'}</p></div>
            </div>
          )}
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
          <div>
            <button className="btn-book" onClick={() => {
              setShowBooking(!showBooking);
              setBookingError('');
              setBookingMsg('');
            }}>
              {showBooking ? '✕ Close' : '+ Book Appointment'}
            </button>

            {showBooking && (
              <div className="card">
                <h3>📅 Book New Appointment</h3>
                <form onSubmit={handleBook}>
                  <div className="booking-grid">
                    <div className="form-group">
                      <label>Select Doctor</label>
                      <select value={bookingData.doctor_id}
                        onChange={e => setBookingData({ ...bookingData, doctor_id: e.target.value })}
                        required>
                        <option value="">-- Select Doctor --</option>
                        {doctors.map(doc => (
                          <option key={doc.id} value={doc.id}>
                            Dr. {doc.name} — {doc.specialization}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Date & Time</label>
                      <input type="datetime-local"
                        value={bookingData.appointment_date}
                        onChange={e => setBookingData({ ...bookingData, appointment_date: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Notes (optional)</label>
                      <input type="text" placeholder="Symptoms or reason"
                        value={bookingData.notes}
                        onChange={e => setBookingData({ ...bookingData, notes: e.target.value })}
                      />
                    </div>
                  </div>

                  {bookingError && (
                    <div ref={bookingErrorRef} className="error-box"
                      style={{ marginTop: '16px' }}>
                      ⚠️ {bookingError}
                    </div>
                  )}

                  <button type="submit" className="btn-primary"
                    style={{ marginTop: '16px', width: 'auto', padding: '12px 32px' }}>
                    Confirm Booking
                  </button>
                </form>
              </div>
            )}

            <div className="card">
              <h3>📋 My Appointments</h3>
              {appointments.length === 0 ? (
                <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>
                  No appointments yet. Book your first one!
                </p>
              ) : (
                appointments.map(appt => (
                  <div key={appt.id} className="appt-item">
                    <div className="appt-info">
                      <h4>Dr. {appt.doctor_name}</h4>
                      <p>{appt.specialization} — {appt.department}</p>
                      <p>{new Date(appt.appointment_date).toLocaleString()}</p>
                    </div>
                    <div className="appt-right">
                      <span className={`badge badge-${appt.status}`}>{appt.status}</span>
                      {appt.status === 'pending' && (
                        <button className="btn-red" onClick={() => handleCancel(appt.id)}>
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ── LAB REPORTS TAB ── */}
        {activeTab === 'lab' && (
          <div className="card">
            <h3>🧪 My Lab Reports</h3>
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
                  <p>Dr. {report.doctor_name} • Requested: {new Date(report.created_at).toLocaleDateString()}</p>
                  
                  {report.status === 'scheduled' && report.confirmed_schedule && (
                    <div style={{ background: '#e0f2fe', padding: '8px', borderRadius: '4px', marginTop: '8px' }}>
                      <strong style={{color: '#0284c7'}}>📅 Scheduled for: {new Date(report.confirmed_schedule).toLocaleString()}</strong>
                    </div>
                  )}

                  {report.status === 'pending' && report.preferred_schedule && (
                    <div style={{ background: '#fef3c7', padding: '8px', borderRadius: '4px', marginTop: '8px' }}>
                      <strong style={{color: '#d97706'}}>⏳ Preferred: {new Date(report.preferred_schedule).toLocaleString()} (Waiting for Lab Staff confirmation)</strong>
                    </div>
                  )}

                  {report.status === 'completed' && (
                    <div className="lab-result" style={{ marginTop: '12px' }}>
                      <strong>Test Results:</strong><br/>
                      {report.result}
                      {report.report_file && (
                        <div style={{ marginTop: '8px' }}>
                          <a href={`http://127.0.0.1:8000${report.report_file}`} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ padding: '6px 12px', fontSize: '12px', display: 'inline-block' }}>
                            📄 View Attached PDF
                          </a>
                        </div>
                      )}
                    </div>
                  )}
                  {report.notes && <p style={{ marginTop: '6px', fontSize: '13px' }}>Notes: {report.notes}</p>}
                </div>
              ))
            )}
          </div>
        )}

        {/* ── PRESCRIPTIONS TAB ── */}
        {activeTab === 'pharmacy' && (
          <div className="card">
            <h3>💊 My Prescriptions</h3>
            {prescriptions.length === 0 ? (
              <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>
                No prescriptions yet
              </p>
            ) : (
              prescriptions.map(presc => (
                <div key={presc.id} className="prescription-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <h4>Dr. {presc.doctor_name}</h4>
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
        )}

        {/* ── BILLING TAB ── */}
        {activeTab === 'billing' && (
          <div className="card">
            <h3>💰 My Bills</h3>
            {bills.length === 0 ? (
              <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>
                No bills yet
              </p>
            ) : (
              bills.map(bill => (
                <div key={bill.id} className="bill-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <h4 style={{ fontWeight: '600' }}>Dr. {bill.doctor_name}</h4>
                    <span className={`badge ${bill.status === 'paid' ? 'badge-confirmed' : 'badge-pending'}`}>
                      {bill.status}
                    </span>
                  </div>
                  <div className="bill-row"><span>Consultation Fee</span><span>₹ {bill.consultation_fee}</span></div>
                  <div className="bill-row"><span>Medicine Charges</span><span>₹ {bill.medicine_charges}</span></div>
                  <div className="bill-row"><span>Lab Charges</span><span>₹ {bill.lab_charges}</span></div>
                  <div className="bill-total"><span>Total Amount</span><span>₹ {bill.total_amount}</span></div>
                  {bill.status === 'unpaid' && (
                    <button className="btn-green"
                      style={{ marginTop: '12px' }}
                      onClick={() => handlePayBill(bill.id)}>
                      💳 Pay Now
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default PatientDashboard;