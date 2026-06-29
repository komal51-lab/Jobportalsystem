import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    // 1. Agar USER testing karni hai toh niche 'ROLE_USER' rehne dein
    // 2. Agar ADMIN testing karni hai toh bas 'ROLE_USER' ko badalkar 'ROLE_ADMIN' kar dijiye!
    const [user, setUser] = useState({
        username: "Komal_Wankhede",
        role: "ROLE_USER", // <-- IS LINE KO CHANGE KAREIN: "ROLE_USER" ya "ROLE_ADMIN"
        token: "mock-jwt-token"
    });

    // Helper function taaki agar aap directly frontend se role badalna chahein
    const switchRole = (newRole) => {
        setUser(prev => ({ ...prev, role: newRole }));
    };

    return (
        <AuthContext.Provider value={{ user, setUser, switchRole }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);