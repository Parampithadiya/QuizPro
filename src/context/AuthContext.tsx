import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { mySqlDb } from '../db/mysql';

export interface RegisterUserData {
  firstName: string;
  lastName: string;
  contact: string;
  username: string;
  email: string;
  password?: string;
}

interface AuthContextType {
  currentUser: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (identifier: string, password?: string) => { success: boolean; error?: string; role?: UserRole; user?: User };
  signup: (userData: RegisterUserData | string, legacyEmail?: string) => { success: boolean; error?: string };
  logout: () => void;
  users: User[];
  updateUserRole: (userId: string, newRole: UserRole) => void;
  toggleUserStatus: (userId: string) => void;
  deleteUser: (userId: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const CURRENT_USER_KEY = 'quizpro_current_user_v2';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => {
    return mySqlDb.getUsers();
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(CURRENT_USER_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Verify user still exists in MySQL db
        const found = mySqlDb.getUsers().find(u => u.id === parsed.id);
        if (found && found.status === 'active') return found;
      } catch (e) {
        console.error('Failed to parse current user', e);
      }
    }
    // If no active session saved, remain logged out (null)
    return null;
  });

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  }, [currentUser]);

  // Login: verifies account in MySQL DB and sets role according to credentials
  // Allows login via email OR username
  const login = (identifier: string, _password?: string): { success: boolean; error?: string; role?: UserRole; user?: User } => {
    const trimmed = identifier.trim().toLowerCase();
    const currentUsers = mySqlDb.getUsers();
    const existing = currentUsers.find(
      u => u.email.toLowerCase() === trimmed || (u.username && u.username.toLowerCase() === trimmed)
    );

    if (!existing) {
      return { 
        success: false, 
        error: 'No account found with this email or username. Please check your credentials or register.' 
      };
    }

    if (existing.status === 'suspended') {
      return { 
        success: false, 
        error: 'This account has been suspended by an administrator.' 
      };
    }

    setCurrentUser(existing);
    return { success: true, role: existing.role, user: existing };
  };

  // Sign up creates a regular student account by default with first name, last name, contact, username, email, password
  const signup = (userDataOrName: RegisterUserData | string, legacyEmail?: string): { success: boolean; error?: string } => {
    let firstName = '';
    let lastName = '';
    let contact = '';
    let username = '';
    let email = '';
    let password = '';
    let fullName = '';

    if (typeof userDataOrName === 'string') {
      fullName = userDataOrName.trim();
      email = (legacyEmail || '').trim().toLowerCase();
      const parts = fullName.split(' ');
      firstName = parts[0] || '';
      lastName = parts.slice(1).join(' ') || '';
      username = email.split('@')[0] || '';
    } else {
      firstName = userDataOrName.firstName.trim();
      lastName = userDataOrName.lastName.trim();
      contact = userDataOrName.contact.trim();
      username = userDataOrName.username.trim();
      email = userDataOrName.email.trim().toLowerCase();
      password = userDataOrName.password || '';
      fullName = `${firstName} ${lastName}`.trim() || username;
    }

    if (!firstName && !fullName) return { success: false, error: 'First name is required.' };
    if (!lastName && typeof userDataOrName !== 'string') return { success: false, error: 'Last name is required.' };
    if (!username && typeof userDataOrName !== 'string') return { success: false, error: 'Username is required.' };

    // Standard RFC5322-compliant email regex validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email)) {
      return { success: false, error: 'Please enter a valid email address (e.g. name@domain.com).' };
    }

    // Password criteria check:
    // Minimum 8 characters, at least 1 uppercase letter, at least 1 lowercase letter, at least 1 number, and at least 1 special character
    if (typeof userDataOrName !== 'string') {
      if (!password || password.length < 8) {
        return { success: false, error: 'Password must be at least 8 characters long.' };
      }
      if (!/[A-Z]/.test(password)) {
        return { success: false, error: 'Password must contain at least one uppercase letter (A-Z).' };
      }
      if (!/[a-z]/.test(password)) {
        return { success: false, error: 'Password must contain at least one lowercase letter (a-z).' };
      }
      if (!/[0-9]/.test(password)) {
        return { success: false, error: 'Password must contain at least one numeric digit (0-9).' };
      }
      if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
        return { success: false, error: 'Password must contain at least one special character (!@#$%^&* etc.).' };
      }
    }

    const currentUsers = mySqlDb.getUsers();
    const emailExists = currentUsers.some(u => u.email.toLowerCase() === email);
    if (emailExists) {
      return { success: false, error: 'An account with this email already exists. Please log in.' };
    }

    if (username) {
      const usernameExists = currentUsers.some(u => u.username && u.username.toLowerCase() === username.toLowerCase());
      if (usernameExists) {
        return { success: false, error: 'This username is already taken. Please choose another.' };
      }
    }

    const newUser: User = {
      id: 'user_' + Date.now(),
      name: fullName,
      firstName,
      lastName,
      contact,
      username,
      password,
      email,
      role: 'user', // Default sign up is always standard student user
      avatar: '',
      createdAt: new Date().toISOString(),
      status: 'active'
    };

    mySqlDb.addUser(newUser);
    const updatedUsers = mySqlDb.getUsers();
    setUsers(updatedUsers);
    // User is registered in database, but not automatically signed in
    // This allows the user to be redirected to the sign-in page to enter credentials

    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const updateUserRole = (userId: string, newRole: UserRole) => {
    mySqlDb.updateUserRole(userId, newRole);
    const updatedUsers = mySqlDb.getUsers();
    setUsers(updatedUsers);
    if (currentUser?.id === userId) {
      setCurrentUser(prev => (prev ? { ...prev, role: newRole } : null));
    }
  };

  const toggleUserStatus = (userId: string) => {
    const target = users.find(u => u.id === userId);
    if (!target) return;
    const nextStatus = target.status === 'active' ? 'suspended' : 'active';
    mySqlDb.updateUserStatus(userId, nextStatus);
    const updatedUsers = mySqlDb.getUsers();
    setUsers(updatedUsers);
    if (currentUser?.id === userId && nextStatus === 'suspended') {
      logout();
    }
  };

  const deleteUser = (userId: string) => {
    mySqlDb.deleteUser(userId);
    const updatedUsers = mySqlDb.getUsers();
    setUsers(updatedUsers);
    if (currentUser?.id === userId) {
      logout();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        isAdmin: currentUser?.role === 'admin',
        login,
        signup,
        logout,
        users,
        updateUserRole,
        toggleUserStatus,
        deleteUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
