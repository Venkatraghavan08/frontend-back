
import React, { useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function Login(){
  const nav = useNavigate();
  const { login } = useAuth();
  const [role, setRole] = useState('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e)=>{
    e.preventDefault();
    try{
      const { data } = await api.post('/auth/login', { email, password });
      if(data.role !== role){
        // allow login even if role dropdown differs, but warn
      }
      login(data);
      if(data.role==='admin') nav('/admin');
      else if(data.role==='manager') nav('/manager');
      else nav('/user');
    }catch(err){
      setError(err?.response?.data?.error || 'Login failed');
    }
  };

  const fillCreds = (r)=>{
    setRole(r);
    if(r==='admin'){ setEmail('admin@bank.com'); setPassword('Admin@123'); }
    if(r==='manager'){ setEmail('manager@bank.com'); setPassword('Manager@123'); }
  };

  return (
    <div className="container fade-in">
      <div className="hero">
        <div className="card" style={{flex:1}}>
          <h2>Login</h2>
          <div className="section-title">Role</div>
          <select value={role} onChange={(e)=>{ setRole(e.target.value); fillCreds(e.target.value); }}>
            <option value="user">User</option>
            <option value="manager">Manager</option>
            <option value="admin">Admin</option>
          </select>

          <form className="form" onSubmit={handleSubmit}>
            <input className="input" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
            <input className="input" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
            {error && <div className="tag" style={{color:'var(--danger)'}}>{error}</div>}
            <div className="actions">
              <button className="btn solid" type="submit">Login</button>
              <Link to="/register" className="btn link">Create Account</Link>
            </div>
          </form>
          <div className="section-title">Tips</div>
          <div className="kbd">Admin: admin@bank.com / Admin@123</div>
          <div className="kbd">Manager: manager@bank.com / Manager@123</div>
        </div>
      </div>
    </div>
  );
}
