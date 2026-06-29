import React, { useState } from 'react';

function Login({ onLoginSuccess, onSwitchToRegister }) {
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    fetch('http://localhost:8080/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    })
      .then((res) => {
        if (!res.ok) throw new Error('Invalid Credentials');
        return res.json();
      })
      .then((data) => {
        // data directly matching backend format: { token, username, role }
        onLoginSuccess(data);
      })
      .catch((err) => {
        setError('Invalid username or password!');
        console.error(err);
      });
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <h3 style={{ textAlign: 'center', marginBottom: '20px', color: '#333' }}>Account Login</h3>
        {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <input 
            type="text" placeholder="Username" required style={inputStyle}
            value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} 
          />
          <input 
            type="password" placeholder="Password" required style={inputStyle}
            value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} 
          />
          <button type="submit" style={{ ...btnStyle, background: '#007bff' }}>Login</button>
        </form>
        
        <p style={{ textAlign: 'center', marginTop: '15px', fontSize: '0.9rem' }}>
          Don't have an account? <span onClick={onSwitchToRegister} style={{ color: '#28a745', cursor: 'pointer', fontWeight: 'bold' }}>Register here</span>
        </p>
      </div>
    </div>
  );
}

const containerStyle = { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', backgroundColor: '#f8f9fa' };
const cardStyle = { background: '#fff', padding: '30px', borderRadius: '10px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px' };
const inputStyle = { padding: '12px', borderRadius: '5px', border: '1px solid #ced4da', width: '100%', fontSize: '1rem' };
const btnStyle = { color: '#fff', border: 'none', padding: '12px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', marginTop: '10px' };

export default Login;