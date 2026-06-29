import React, { useState } from 'react';

function Register({ onSwitchToLogin }) {
  const [formData, setFormData] = useState({ username: '', email: '', password: '', role: 'ROLE_USER' });
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    fetch('http://localhost:8080/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    })
      .then((res) => {
        if (res.ok) {
          alert('Registration Successful! Please Login.');
          onSwitchToLogin(); // Automatically moves user to login page
        } else {
          setMessage('Registration failed. Username or Email might exist.');
        }
      })
      .catch((err) => console.error('Error during registration:', err));
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <h3 style={{ textAlign: 'center', marginBottom: '20px', color: '#333' }}>Create an Account</h3>
        {message && <p style={{ color: 'red', textAlign: 'center' }}>{message}</p>}
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <input 
            type="text" placeholder="Username" required style={inputStyle}
            value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} 
          />
          <input 
            type="email" placeholder="Email Address" required style={inputStyle}
            value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} 
          />
          <input 
            type="password" placeholder="Password" required style={inputStyle}
            value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} 
          />
          
          <label style={{ fontSize: '0.9rem', color: '#666' }}>Select Profile Role:</label>
          <select 
            style={inputStyle} value={formData.role} 
            onChange={e => setFormData({...formData, role: e.target.value})}
          >
            <option value="ROLE_USER">Job Seeker (USER)</option>
            <option value="ROLE_ADMIN">Portal Administrator (ADMIN)</option>
          </select>

          <button type="submit" style={btnStyle}>Register</button>
        </form>
        
        <p style={{ textAlign: 'center', marginTop: '15px', fontSize: '0.9rem' }}>
          Already have an account? <span onClick={onSwitchToLogin} style={{ color: '#007bff', cursor: 'pointer', fontWeight: 'bold' }}>Login here</span>
        </p>
      </div>
    </div>
  );
}

// Reuse styles for layout cleanly
const containerStyle = { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', backgroundColor: '#f8f9fa' };
const cardStyle = { background: '#fff', padding: '30px', borderRadius: '10px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px' };
const inputStyle = { padding: '12px', borderRadius: '5px', border: '1px solid #ced4da', width: '100%', fontSize: '1rem' };
const btnStyle = { background: '#28a745', color: '#fff', border: 'none', padding: '12px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', marginTop: '10px' };

export default Register;