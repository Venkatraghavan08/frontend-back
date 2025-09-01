
import React, { useEffect, useState } from 'react';
import api from '../api/client';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function ManagerDashboard(){
  const [users, setUsers] = useState([]);
  const [daily, setDaily] = useState(0);
  const [series, setSeries] = useState([]);
  const [req, setReq] = useState({ type:'leave', details:'' });

  const load = async ()=>{
    const u = (await api.get('/manager/users')).data;
    setUsers(u);
    const today = new Date().toISOString().slice(0,10);
    const month = today.slice(0,7);
    const stats = (await api.get(`/transactions/stats?day=${today}&month=${month}`)).data;
    setDaily(stats.dailyTotal);
    setSeries(stats.monthlySeries);
  };

  useEffect(()=>{ load(); },[]);

  const approveUser = async (id)=>{
    await api.post(`/users/${id}/approve`);
    load();
  };

  const onReq = async (e)=>{
    e.preventDefault();
    await api.post('/manager/requests', req);
    alert('Request submitted');
    setReq({ type:'leave', details:'' });
  };

  const data = {
    labels: series.map(s=>s.date),
    datasets: [{
      label: 'Monthly Transactions (₹)',
      data: series.map(s=>s.total),
      tension: .3
    }]
  };

  return (
    <div className="container fade-in">
      <div className="grid cols-2">
        <div className="card">
          <h2>Pending Users</h2>
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Type</th><th>Action</th></tr></thead>
            <tbody>
              {users.filter(u=>u.status==='pending').map(u=>(
                <tr key={u._id}>
                  <td>{u.name}</td><td>{u.email}</td><td>{u.accountType}</td>
                  <td><button className="btn ok" onClick={()=>approveUser(u._id)}>Approve</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h2>Totals</h2>
          <div className="tag">Today's total: ₹{daily}</div>
          <Line data={data} />
        </div>
        <div className="card">
          <h2>All Accounts</h2>
          <table className="table">
            <thead><tr><th>Name</th><th>Account</th><th>Type</th><th>Balance</th><th>Status</th></tr></thead>
            <tbody>
              {users.map(u=>(
                <tr key={u._id}>
                  <td>{u.name}</td><td>{u.accountNumber || '-'}</td><td>{u.accountType}</td><td>₹{u.balance}</td><td>{u.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h2>Requests (Leave / Compensation)</h2>
          <form className="form" onSubmit={onReq}>
            <select value={req.type} onChange={e=>setReq({...req, type:e.target.value})}>
              <option value="leave">Leave</option>
              <option value="compensation">Compensation</option>
            </select>
            <input className="input" placeholder="Details" value={req.details} onChange={e=>setReq({...req, details:e.target.value})} />
            <button className="btn solid">Submit</button>
          </form>
        </div>
      </div>
    </div>
  );
}
