
import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthCtx = createContext();
export const useAuth = ()=> useContext(AuthCtx);

export const AuthProvider = ({children})=>{
  const [user, setUser] = useState(()=>{
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  });
  const login = (data)=>{
    localStorage.setItem('token', data.token);
    const u = { role: data.role, name: data.name, accountNumber: data.accountNumber, accountType: data.accountType, balance: data.balance };
    setUser(u);
    localStorage.setItem('user', JSON.stringify(u));
  };
  const logout = ()=>{
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };
  return <AuthCtx.Provider value={{user, login, logout, setUser}}>{children}</AuthCtx.Provider>;
};
