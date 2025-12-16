import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

// Definição do objeto de usuário, baseado na tabela 'usuarios'.
interface User {
  id: string;
  nome: string;
  email: string;
  isAdmin: boolean; 
  ranking: number; 
}

// Definição do que o Contexto de Autenticação (AuthContextType) deve fornecer
interface AuthContextType {
  user: User | null; // Null se não estiver logado
  isAuthenticated: boolean;
  login: (email: string, senha: string) => Promise<void>;
  logout: () => void;
  signup: (nome: string, email: string, senha: string) => Promise<void>;
}

// Criação do Contexto
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Hook para usar o contexto
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // Estado do usuário
  const [user, setUser] = useState<User | null>(null);

  // Simula a verificação de token ou sessão ao carregar
  useEffect(() => {
    // Aqui seria feito uma chamada real para verificar se há token no storage
    // Por enquanto, fica vazio até integramos com o backend.
  }, []);

  // Lógica Mockada: No back-end real, esta função faria um POST para /api/login
  const login = async (email: string, senha: string) => {
    // Simulação de delay de API
    await new Promise(resolve => setTimeout(resolve, 1000)); 

    // MOCK: Se for admin@ufv.br, loga como admin (para testar o painel)
    if (email === 'admin@ufv.br' && senha === '123456') {
      setUser({ id: 'admin-id-123', nome: 'Supervisor Admin', email, isAdmin: true, ranking: 100 });
    } else if (email === 'user@ufv.br' && senha === '123456') {
      setUser({ id: 'user-id-456', nome: 'Usuário Comum', email, isAdmin: false, ranking: 5 });
    } else {
      throw new Error('Email ou senha incorretos (MOCK)');
    }
  };

  // Lógica Mockada: No back-end real, faria um POST para /api/signup
  const signup = async (nome: string, email: string, senha: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000)); 
    // MOCK: Cria um usuário padrão (não-admin) após cadastro bem-sucedido
    setUser({ id: `new-user-${Math.random()}`, nome, email, isAdmin: false, ranking: 0 });
  };

  // Limpa o estado do usuário
  const logout = () => {
    setUser(null);
  };

  const contextValue: AuthContextType = {
    user,
    isAuthenticated: !!user,
    login,
    logout,
    signup,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};