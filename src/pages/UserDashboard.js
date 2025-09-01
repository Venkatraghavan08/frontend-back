
import React, { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function UserDashboard(){
  const { user, setUser } = useAuth();
  const [toAccount, setToAccount] = useState('');
  const [amount, setAmount] = useState(0);
  const [note, setNote] = useState('');
  const [tx, setTx] = useState([]);
  const [loanAmount, setLoanAmount] = useState(0);
  const [loans, setLoans] = useState([]);

  const load = async ()=>{
    const t = (await api.get('/transactions/mine')).data;
    setTx(t);
    const l = (await api.get('/loans/mine')).data;
    setLoans(l);
  };

  useEffect(()=>{ load(); },[]);

  const transfer = async (e)=>{
    e.preventDefault();
    try{
      const { data } = await api.post('/transactions/transfer', { toAccount, amount: Number(amount), note });
      setUser(prev=> ({...prev, balance: data.balance}));
      localStorage.setItem('user', JSON.stringify({...user, balance: data.balance}));
      setToAccount(''); setAmount(0); setNote('');
      load();
    }catch(err){
      alert(err?.response?.data?.error || 'Transfer failed');
    }
  };

  const applyLoan = async (e)=>{
    e.preventDefault();
    const { data } = await api.post('/loans/apply', { amount: Number(loanAmount) });
    setLoanAmount(0);
    load();
    alert(data.message);
  };

  return (
    <div className="container fade-in">
      <div className="grid cols-3">
        <div className="card">
          <h2>Account</h2>
          <div className="tag">Type: {user.accountType}</div>
          <div className="tag">Account No: {user.accountNumber}</div>
          <h1>₹{user.balance}</h1>
          <div className="section-title">Actions</div>
          <div className="actions">
            <a className="btn link" href="#transfer">Transfer</a>
            <a className="btn link" href="#transactions">Transactions</a>
            <a className="btn link" href="#loans">Loans</a>
          </div>
        </div>
        <div id="transfer" className="card">
          <h2>Transfer Money</h2>
          <form className="form" onSubmit={transfer}>
            <input className="input" placeholder="To Account Number" value={toAccount} onChange={e=>setToAccount(e.target.value)} required />
            <input className="input" type="number" min="1" placeholder="Amount" value={amount} onChange={e=>setAmount(e.target.value)} required />
            <input className="input" placeholder="Note (optional)" value={note} onChange={e=>setNote(e.target.value)} />
            <button className="btn solid">Send</button>
          </form>
        </div>
        <div className="card" id="loans">
          <h2>Apply for Loan</h2>
          {(user.accountType==='savings' || user.accountType==='current') ? (
            <form className="form" onSubmit={applyLoan}>
              <input className="input" type="number" min="1" placeholder="Loan Amount" value={loanAmount} onChange={e=>setLoanAmount(e.target.value)} />
              <button className="btn solid">Apply</button>
            </form>
          ) : (
            <div className="tag">Open a savings or current account to apply for loans.</div>
          )}
        </div>
      </div>

      <div className="card" id="transactions" style={{marginTop:16}}>
        <h2>Recent Transactions</h2>
        <table className="table">
          <thead><tr><th>When</th><th>From</th><th>To</th><th>Amount</th><th>Note</th></tr></thead>
          <tbody>
            {tx.map(t=>(
              <tr key={t._id}>
                <td>{new Date(t.createdAt).toLocaleString()}</td>
                <td>{t.fromAccount}</td>
                <td>{t.toAccount}</td>
                <td>₹{t.amount}</td>
                <td>{t.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card" style={{marginTop:16}}>
        <h2>Loans</h2>
        <table className="table">
          <thead><tr><th>Date</th><th>Amount</th><th>Status</th></tr></thead>
          <tbody>
            {loans.map(l=>(
              <tr key={l._id}>
                <td>{new Date(l.createdAt).toLocaleString()}</td>
                <td>₹{l.amount}</td>
                <td>{l.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
