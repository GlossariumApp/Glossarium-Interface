import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { authService } from './services/api';
// Importamos a interface User original e renomeamos para ApiUser para clareza
import { User as ApiUser } from './services/types';

interface AppUser {
  id: string;
  nome: string;     
  email: string;     
  isAdmin: boolean;  
  ranking: number;   
}

interface AuthContextType {
  user: AppUser | null;
  isAuthenticated: boolean;
  login: (email: string, senha: string) => Promise<void>;
  logout: () => void;
  signup: (nome: string, email: string, senha: string) => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadStorageData = async () => {
      try {
        const token = await AsyncStorage.getItem('auth_token');
        if (token) {
          const apiUser = await authService.getUser();
          mapAndSetUser(apiUser);
        }
      } catch (error) {
        console.log('Sessão expirada ou erro ao carregar usuário', error);
        await AsyncStorage.removeItem('auth_token');
      } finally {
        setIsLoading(false);
      }
    };
    loadStorageData();
  }, []);


  const mapAndSetUser = (apiUser: ApiUser) => {
      const mappedUser: AppUser = {
          id: String(apiUser.id),
          nome: apiUser.name,
          email: (apiUser as any).email || 'email@api.com', 
          isAdmin: apiUser.role === 'admin',
          ranking: 0 
      };
      setUser(mappedUser);
  };

  const login = async (email: string, senha: string) => {
    try {
        const response = await authService.login(email, senha);
        
        if (response.user) {
            mapAndSetUser(response.user);
        }
    } catch (error) {
        console.error("Erro no login:", error);
        throw error;
    }
  };

  const logout = async () => {
    try {
        await authService.logout();
    } catch (error) {
        console.error("Erro ao deslogar na API", error);
    } finally {
        await AsyncStorage.removeItem('auth_token');
        setUser(null);
    }
  };

  const signup = async (nome: string, email: string, senha: string) => {
    console.warn("Signup ainda não implementado na API");
    throw new Error("Cadastro indisponível no momento.");
  };

  const contextValue: AuthContextType = {
    user,
    isAuthenticated: !!user,
    login,
    logout,
    signup,
    isLoading
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};