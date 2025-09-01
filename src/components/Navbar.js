
import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar(){
  const { user, logout } = useAuth();
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const nav = useNavigate();
  const loc = useLocation();

  useEffect(()=>{
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  },[theme]);

  const handleLogout = ()=>{
    logout();
    nav('/login');
  };

  const dashPath = user?.role === 'admin' ? '/admin' : user?.role === 'manager' ? '/manager' : '/user';

  return (
    <nav className="nav">
      <div className="brand">MERN Bank Pro</div>
      <div className="spacer" />
      <div className="controls">
        <button className="btn ghost" onClick={()=> setTheme(theme==='dark'?'light':'dark')}>
          {theme === 'dark' ? 'Light' : 'Dark'} Mode
        </button>
        {user ? (
          <>
            <Link className="btn link" to={dashPath}>Dashboard</Link>
            <button className="btn danger" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            {loc.pathname!=='/login' && <Link className="btn link" to="/login">Login</Link>}
            {loc.pathname!=='/register' && <Link className="btn solid" to="/register">Create Account</Link>}
          </>
        )}
      </div>
    </nav>
  );
}
