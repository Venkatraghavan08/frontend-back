
import React, { useEffect, useState } from 'react';
import api from '../api/client';

export default function AdminDashboard(){
  const [users, setUsers] = useState([]);
  const [loans, setLoans] = useState([]);
  const [managers, setManagers] = useState([]);
  const [task, setTask] = useState({ description:'', managerId:'' });
  const [reqAction, setReqAction] = useState({ requestId:'', status:'approved' });
  const [requests, setRequests] = useState([]);

  const load = async ()=>{
    const u = (await api.get('/users')).data;
    const l = (await api.get('/loans')).data;
    const mgrs = u.filter(x=>x.role==='manager'); // none in this list; fetch via /manager/users if needed
    setUsers(u);
    setLoans(l);
    setManagers(mgrs);
    const r = (await api.get('/manager/requests/mine').catch(()=>({data:[]}))).data; // admin would have separate endpoint; for demo, ignore
    setRequests(r);
  };

  useEffect(()=>{ load(); },[]);

  const approve = async (id)=>{
    await api.post(`/users/${id}/approve`);
    load();
  };
  const terminate = async (id)=>{
    await api.post(`/users/${id}/terminate`);
    load();
  };
  const assignTask = async (e)=>{
    e.preventDefault();
    await api.post('/admin/tasks', task);
    setTask({ description:'', managerId:'' });
    alert('Task assigned');
  };
  const handleReq = async (e)=>{
    e.preventDefault();
    await api.post('/admin/manager-requests', reqAction);
    alert('Request updated');
  };

  return (
    <div className="container fade-in">
      <div className="grid cols-2">
        <div className="card">
          <h2>Users Awaiting Approval</h2>
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Type</th><th>Status</th><th /></tr></thead>
            <tbody>
              {users.filter(u=>u.status!=='approved').map(u=>(
                <tr key={u._id}>
                  <td>{u.name}</td><td>{u.email}</td><td>{u.accountType}</td><td>{u.status}</td>
                  <td><button className="btn ok" onClick={()=>approve(u._id)}>Approve</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h2>All Loans</h2>
          <table className="table">
            <thead><tr><th>User</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {loans.map(l=>(
                <tr key={l._id}>
                  <td>{l.user?.name} <div className="tag">{l.user?.accountNumber}</div></td>
                  <td>₹{l.amount}</td>
                  <td>{l.status}</td>
                  <td className="actions">
                    <button className="btn ok" onClick={()=>api.post(`/loans/${l._id}/approve`).then(load)}>Approve</button>
                    <button className="btn danger" onClick={()=>api.post(`/loans/${l._id}/reject`).then(load)}>Reject</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h2>Assign Task to Manager</h2>
          <form className="form" onSubmit={assignTask}>
            <input className="input" placeholder="Task description" value={task.description} onChange={e=>setTask({...task, description:e.target.value})} />
            <input className="input" placeholder="Manager ID" value={task.managerId} onChange={e=>setTask({...task, managerId:e.target.value})} />
            <button className="btn solid">Assign</button>
          </form>
        </div>
        <div className="card">
          <h2>Terminate User</h2>
          <table className="table">
            <thead><tr><th>Name</th><th>Account</th><th>Status</th><th /></tr></thead>
            <tbody>
              {users.filter(u=>u.status==='approved').map(u=>(
                <tr key={u._id}>
                  <td>{u.name}</td><td>{u.accountNumber}</td><td>{u.status}</td>
                  <td><button className="btn danger" onClick={()=>terminate(u._id)}>Terminate</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
