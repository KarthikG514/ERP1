import React, { createContext, useContext, useState } from 'react';

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
    const [auth, setAuth] = useState(() => JSON.parse(localStorage.getItem('erp_auth') || 'null'));

    const login = (data) => {
        localStorage.setItem('erp_auth', JSON.stringify(data));
        setAuth(data);
    };

    const logout = () => {
        localStorage.removeItem('erp_auth');
        setAuth(null);
    };

    return <AuthCtx.Provider value={{ auth, login, logout }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
