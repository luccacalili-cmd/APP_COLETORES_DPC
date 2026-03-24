import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  useEffect(() => {
    const checkUserAuth = () => {
      try {
        // Agora buscamos os dados que você já salva no localStorage no momento do login
        const userJson = localStorage.getItem('user_lcalili');
        
        if (userJson) {
          const currentUser = JSON.parse(userJson);
          setUser(currentUser);
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('Falha ao recuperar sessão local:', error);
        setIsAuthenticated(false);
      } finally {
        setIsLoadingAuth(false);
      }
    };

    checkUserAuth();
  }, []);

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    // Limpa o armazenamento local para encerrar a sessão
    localStorage.removeItem('user_lcalili');
    window.location.href = '/login'; // Redireciona para o login
  };

  const navigateToLogin = () => {
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuthenticated, 
      isLoadingAuth,
      isLoadingPublicSettings: false, 
      authError: null, 
      appPublicSettings: null,
      logout,
      navigateToLogin
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};