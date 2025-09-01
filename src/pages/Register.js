
import React, { useState } from 'react';
import api from '../api/client';
import { useNavigate } from 'react-router-dom';

export default function Register(){
  const nav = useNavigate();
  const [form, setForm] = useState({ name:'', email:'', password:'', accountType:'savings', initialDeposit: 0 });
  const [msg, setMsg] = useState('');

  const onChange = (e)=> setForm({...form, [e.target.name]: e.target.name==='initialDeposit' ? Number(e.target.value) : e.target.value });

  const submit = async (e)=>{
    e.preventDefault();
    const { data } = await api.post('/auth/register', form);
    setMsg(data.message);
    setTimeout(()=> nav('/login'), 1200);
  };

  return (
    <div className="container fade-in">
      <div className="card">
        <h2>Create Account</h2>
        <form className="form" onSubmit={submit}>
          <input className="input" name="name" placeholder="Full Name" value={form.name} onChange={onChange} required />
          <input className="input" name="email" placeholder="Email" value={form.email} onChange={onChange} required />
          <input className="input" name="password" type="password" placeholder="Password" value={form.password} onChange={onChange} required />
          <div className="row">
            <select name="accountType" value={form.accountType} onChange={onChange}>
              <option value="savings">Savings</option>
              <option value="current">Current</option>
            </select>
            <input className="input" name="initialDeposit" type="number" min="0" placeholder="Initial Deposit" value={form.initialDeposit} onChange={onChange} required />
          </div>
          <button className="btn solid">Submit</button>
        </form>
        {msg && <div className="tag">{msg}</div>}
        <div className="section-title">Note</div>
        <div className="kbd">A manager must approve your account before you can login.</div>
      </div>
    </div>
  );
}
