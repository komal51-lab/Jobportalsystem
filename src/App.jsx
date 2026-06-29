import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import Login from './components/Login';
import Register from './components/Register';

function App() {
  const { user, setUser } = useAuth();
  const [screen, setScreen] = useState('LOGIN'); 
  const [jobs, setJobs] = useState([]);
  const [activeTab, setActiveTab] = useState('EXPLORE'); // USER Tabs: 'EXPLORE', 'TRACKING'
  const [newJob, setNewJob] = useState({ title: '', company: '', location: '', description: '' });

  useEffect(() => {
    if (user && user.token) {
      setScreen('PORTAL');
      fetchJobs();
    }
  }, [user, activeTab]);

  const fetchJobs = () => {
    const endpoint = user?.role === 'ROLE_ADMIN' ? '/api/jobs/all' : '/api/jobs/active';
    fetch(`http://localhost:8080${endpoint}`)
      .then((res) => res.json())
      .then((data) => setJobs(data))
      .catch((err) => console.error("Error loading jobs:", err));
  };

  const handleLoginSuccess = (backendUserData) => {
    setUser(backendUserData);
    setScreen('PORTAL');
  };

  const handleLogout = () => {
    setUser(null);
    setScreen('LOGIN');
  };

  const handleStatusChange = (id, status) => {
    fetch(`http://localhost:8080/api/jobs/${id}/status?status=${status}`, { method: 'PUT' })
      .then(() => fetchJobs());
  };

  const handlePostJob = (e) => {
    e.preventDefault();
    fetch('http://localhost:8080/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newJob),
    })
      .then(() => {
        alert("Job submitted for approval successfully!");
        setNewJob({ title: '', company: '', location: '', description: '' });
        fetchJobs();
      });
  };

  const handleApply = (id) => {
    fetch(`http://localhost:8080/api/jobs/${id}/apply?username=${user.username}`, { method: 'POST' })
      .then((res) => res.text())
      .then((msg) => {
        alert(msg);
        fetchJobs();
      });
  };

  if (screen === 'LOGIN') return <Login onLoginSuccess={handleLoginSuccess} onSwitchToRegister={() => setScreen('REGISTER')} />;
  if (screen === 'REGISTER') return <Register onSwitchToLogin={() => setScreen('LOGIN')} />;

  return (
    <div style={{ fontFamily: 'Segoe UI, sans-serif', padding: '20px', backgroundColor: '#f4f6f9', minHeight: '100vh' }}>
      {/* Navbar Container */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#2c3e50', color: '#fff', padding: '15px 30px', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
        <h2 style={{ margin: 0, letterSpacing: '1px' }}>💼 Multi-Role JobPortal</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ fontSize: '0.95rem' }}>Active Profile: <strong style={{ color: '#1abc9c' }}>{user?.username}</strong> ({user?.role})</div>
          <button onClick={handleLogout} style={{ background: '#e74c3c', color: '#fff', border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Logout</button>
        </div>
      </header>

      {/* Navigation Sub-Tabs for Job Seekers */}
      {user?.role === 'ROLE_USER' && (
        <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
          <button onClick={() => setActiveTab('EXPLORE')} style={{ ...tabStyle, background: activeTab === 'EXPLORE' ? '#3498db' : '#fff', color: activeTab === 'EXPLORE' ? '#fff' : '#333' }}>🔍 Explore Positions</button>
          <button onClick={() => setActiveTab('TRACKING')} style={{ ...tabStyle, background: activeTab === 'TRACKING' ? '#3498db' : '#fff', color: activeTab === 'TRACKING' ? '#fff' : '#333' }}>📊 Track My Applications</button>
        </div>
      )}

      {/* Dashboard Grid System */}
      <main style={{ marginTop: '25px', display: 'grid', gridTemplateColumns: (user?.role === 'ROLE_USER' && activeTab === 'EXPLORE') ? '1fr 2fr' : '1fr', gap: '25px' }}>
        
        {/* 1. JOB POSTING (Only Visible to Job Seekers in Explore Mode) */}
        {user?.role === 'ROLE_USER' && activeTab === 'EXPLORE' && (
          <section style={panelCardStyle}>
            <h3 style={{ marginTop: 0, color: '#2c3e50', borderBottom: '2px solid #ecf0f1', paddingBottom: '10px' }}>➕ Submit a Job Opening</h3>
            <form onSubmit={handlePostJob} style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '15px' }}>
              <input type="text" placeholder="Job Title" value={newJob.title} onChange={e => setNewJob({...newJob, title: e.target.value})} required style={inputStyle}/>
              <input type="text" placeholder="Company Name" value={newJob.company} onChange={e => setNewJob({...newJob, company: e.target.value})} required style={inputStyle}/>
              <input type="text" placeholder="Location" value={newJob.location} onChange={e => setNewJob({...newJob, location: e.target.value})} required style={inputStyle}/>
              <textarea placeholder="Job Requirements & Details" value={newJob.description} onChange={e => setNewJob({...newJob, description: e.target.value})} required style={{...inputStyle, height: '100px', resize: 'none'}}/>
              <button type="submit" style={{ background: '#2ecc71', color: '#fff', border: 'none', padding: '12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' }}>Submit Post</button>
            </form>
          </section>
        )}

        {/* 2. JOB LISTINGS / TRACKING / ADMIN APPROVAL QUEUE */}
        <section style={panelCardStyle}>
          <h3 style={{ marginTop: 0, color: '#2c3e50', borderBottom: '2px solid #ecf0f1', paddingBottom: '10px' }}>
            📋 {user?.role === 'ROLE_ADMIN' ? "🛡️ Admin Approval Management System" : activeTab === 'EXPLORE' ? "Open Positions" : "Your Applied Track Record"}
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '15px' }}>
            {/* Filter rendering based on selected Tab Contexts */}
            {jobs
              .filter(job => {
                if (user?.role === 'ROLE_ADMIN' || activeTab === 'EXPLORE') return true;
                return job.applicants.includes(user?.username); // Filter only user applied entries
              })
              .map((job) => (
                <div key={job.id} style={{ ...jobCardStyle, borderLeft: job.status === 'PENDING' ? '6px solid #f1c40f' : job.status === 'APPROVED' ? '6px solid #2ecc71' : '6px solid #e74c3c' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={{ margin: 0, fontSize: '1.2rem', color: '#2c3e50' }}>{job.title}</h4>
                    <span style={{ fontSize: '0.8rem', padding: '4px 10px', borderRadius: '12px', fontWeight: 'bold', background: job.status === 'PENDING' ? '#fef9e7' : job.status === 'APPROVED' ? '#e8f8f5' : '#fadbd8', color: job.status === 'PENDING' ? '#f1c40f' : job.status === 'APPROVED' ? '#2ecc71' : '#e74c3c' }}>
                      {job.status}
                    </span>
                  </div>
                  <p style={{ color: '#7f8c8d', margin: '5px 0', fontSize: '0.95rem' }}><strong>{job.company}</strong> — <em>{job.location}</em></p>
                  <p style={{ fontSize: '0.95rem', color: '#34495e', marginTop: '10px' }}>{job.description}</p>
                  
                  {/* Dynamic Action: APPLYING */}
                  {user?.role === 'ROLE_USER' && activeTab === 'EXPLORE' && (
                    <div style={{ marginTop: '15px' }}>
                      <button 
                        onClick={() => handleApply(job.id)} 
                        disabled={job.applicants.includes(user.username)}
                        style={{ ...actionBtnStyle, background: job.applicants.includes(user.username) ? '#bdc3c7' : '#3498db', cursor: job.applicants.includes(user.username) ? 'not-allowed' : 'pointer' }}
                      >
                        {job.applicants.includes(user.username) ? '✔️ Already Applied' : '📩 Apply Now'}
                      </button>
                    </div>
                  )}

                  {/* Dynamic Action: TRACKING (Counter info badge) */}
                  {activeTab === 'TRACKING' && (
                    <div style={{ marginTop: '10px', fontSize: '0.85rem', color: '#27ae60', fontWeight: 'bold' }}>
                      🟢 Status: Your application profile has been logged by the employer.
                    </div>
                  )}

                  {/* Dynamic Action: ADMIN APPROVAL ACTIONS */}
                  {user?.role === 'ROLE_ADMIN' && (
                    <div style={{ marginTop: '15px', background: '#f8f9fa', padding: '12px', borderRadius: '6px' }}>
                      <div style={{ fontSize: '0.85rem', marginBottom: '10px', color: '#555' }}>📋 Total Claimed Applicants: <strong>{job.applicants.length} Users</strong></div>
                      {job.status === 'PENDING' && (
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <button onClick={() => handleStatusChange(job.id, 'APPROVED')} style={{ ...actionBtnStyle, background: '#2ecc71' }}>Approve Post</button>
                          <button onClick={() => handleStatusChange(job.id, 'REJECTED')} style={{ ...actionBtnStyle, background: '#e74c3c' }}>Reject Post</button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
            ))}
            {jobs.length === 0 && <p style={{ color: '#95a5a6', textAlign: 'center' }}>No records found matching current category parameters.</p>}
          </div>
        </section>
      </main>
    </div>
  );
}

// Styling Blueprints
const panelCardStyle = { background: '#fff', padding: '25px', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' };
const inputStyle = { padding: '10px', borderRadius: '4px', border: '1px solid #dcdde1', width: '100%', fontSize: '0.95rem' };
const jobCardStyle = { background: '#fff', padding: '20px', borderRadius: '6px', boxShadow: '0 2px 4px rgba(0,0,0,0.03)', border: '1px solid #eef2f3' };
const actionBtnStyle = { color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '4px', fontWeight: 'bold', fontSize: '0.9rem', transition: '0.2s' };
const tabStyle = { padding: '10px 20px', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' };

export default App;