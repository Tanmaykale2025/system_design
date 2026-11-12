import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import type { User, LoginCredentials, RegisterCredentials } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<User>;
  register: (credentials: RegisterCredentials) => Promise<User>;
  loginAsDemo: () => Promise<User>;
  logout: () => void;
  isAuthModalOpen: boolean;
  authModalMode: 'login' | 'register';
  openAuthModal: (mode?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  setAuthModalMode: (mode: 'login' | 'register') => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(api.getToken());
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');

  const checkCurrentUser = useCallback(async () => {
    const existingToken = api.getToken();
    if (!existingToken) {
      setUser(null);
      setTokenState(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const currentUser = await api.getMe();
      setUser(currentUser);
      setTokenState(existingToken);
    } catch (err) {
      console.warn('Session expired or invalid token:', err);
      api.logout();
      setUser(null);
      setTokenState(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkCurrentUser();

    const handleExpired = () => {
      setUser(null);
      setTokenState(null);
      window.dispatchEvent(new CustomEvent('sd:user_changed', { detail: null }));
    };

    window.addEventListener('sd:auth_expired', handleExpired);
    return () => window.removeEventListener('sd:auth_expired', handleExpired);
  }, [checkCurrentUser]);

  const login = async (credentials: LoginCredentials): Promise<User> => {
    const response = await api.login(credentials);
    setUser(response.user);
    setTokenState(response.access_token);
    setIsAuthModalOpen(false);
    window.dispatchEvent(new CustomEvent('sd:user_changed', { detail: response.user }));
    return response.user;
  };

  const register = async (credentials: RegisterCredentials): Promise<User> => {
    const response = await api.register(credentials);
    setUser(response.user);
    setTokenState(response.access_token);
    setIsAuthModalOpen(false);
    window.dispatchEvent(new CustomEvent('sd:user_changed', { detail: response.user }));
    return response.user;
  };

  const loginAsDemo = async (): Promise<User> => {
    try {
      const creds = await api.getDemoCredentials();
      return await login(creds);
    } catch {
      // Fallback demo credentials if endpoint fails
      return await login({ email: 'demo@example.com', password: 'demo12345' });
    }
  };

  const logout = () => {
    api.logout();
    setUser(null);
    setTokenState(null);
    window.dispatchEvent(new CustomEvent('sd:user_changed', { detail: null }));
  };

  const openAuthModal = (mode: 'login' | 'register' = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        loginAsDemo,
        logout,
        isAuthModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        setAuthModalMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

