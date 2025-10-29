import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  id: number;
  email: string;
  profession: string;
  post: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  register: (email: string, password: string, profession: string, post: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    // Check for stored token on app load
    const storedToken = localStorage.getItem('authToken');
    const storedUser = localStorage.getItem('authUser');

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    } else {
      // Create test user if no users exist
      const storedUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
      if (storedUsers.length === 0) {
        const testUser = {
          id: 999,
          email: 'test@example.com',
          password: 'test123',
          profession: 'Agriculteur',
          post: 'Chef de culture'
        };
        storedUsers.push(testUser);
        localStorage.setItem('registeredUsers', JSON.stringify(storedUsers));

        // Auto-login the test user
        const user = {
          id: testUser.id,
          email: testUser.email,
          profession: testUser.profession,
          post: testUser.post
        };
        const token = 'test-token-' + Date.now();
        setUser(user);
        setToken(token);
        localStorage.setItem('authToken', token);
        localStorage.setItem('authUser', JSON.stringify(user));
      }
    }
  }, []);

  const login = async (email: string, password: string) => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Check if user exists in localStorage (simulated database)
    const storedUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const foundUser = storedUsers.find((u: any) => u.email === email && u.password === password);

    if (foundUser) {
      const user = {
        id: foundUser.id,
        email: foundUser.email,
        profession: foundUser.profession,
        post: foundUser.post
      };
      const token = 'user-token-' + Date.now();

      setUser(user);
      setToken(token);

      // Store in localStorage
      localStorage.setItem('authToken', token);
      localStorage.setItem('authUser', JSON.stringify(user));
    } else {
      throw new Error('Email ou mot de passe incorrect');
    }
  };

  const loginWithGoogle = async () => {
    // Simulate Google OAuth delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Create a simulated Google user
    const googleUser = {
      id: Date.now(),
      email: 'google.user@example.com',
      profession: 'Agriculteur',
      post: 'Utilisateur Google'
    };
    const token = 'google-token-' + Date.now();

    setUser(googleUser);
    setToken(token);

    // Store in localStorage
    localStorage.setItem('authToken', token);
    localStorage.setItem('authUser', JSON.stringify(googleUser));
  };

  const register = async (email: string, password: string, profession: string, post: string) => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Check if user already exists
    const storedUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const existingUser = storedUsers.find((u: any) => u.email === email);

    if (existingUser) {
      throw new Error('Cet email est déjà utilisé');
    }

    // Simple validation
    if (email && password && profession && post) {
      const newUser = {
        id: Date.now(), // Simple ID generation
        email,
        password, // In real app, this would be hashed
        profession,
        post
      };

      // Save to "database" (localStorage)
      storedUsers.push(newUser);
      localStorage.setItem('registeredUsers', JSON.stringify(storedUsers));

      // Create user object without password for state
      const user = {
        id: newUser.id,
        email: newUser.email,
        profession: newUser.profession,
        post: newUser.post
      };
      const token = 'user-token-' + Date.now();

      setUser(user);
      setToken(token);

      // Store in localStorage
      localStorage.setItem('authToken', token);
      localStorage.setItem('authUser', JSON.stringify(user));
    } else {
      throw new Error('Tous les champs sont requis');
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
  };

  const value: AuthContextType = {
    user,
    token,
    login,
    loginWithGoogle,
    register,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};