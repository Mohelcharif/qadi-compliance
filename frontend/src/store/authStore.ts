import { useState, useEffect } from 'react';
import type { User, AuthState } from '../types';

// Simple auth state management without external dependencies
class AuthStore {
  private listeners: Set<() => void> = new Set();
  private state: AuthState = {
    user: null,
    token: null,
    isAuthenticated: false,
  };

  constructor() {
    // Initialize from localStorage
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        this.state = {
          user,
          token,
          isAuthenticated: true,
        };
      } catch (e) {
        this.logout();
      }
    }
  }

  getState(): AuthState {
    return this.state;
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((listener) => listener());
  }

  login(user: User, token: string) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    this.state = { user, token, isAuthenticated: true };
    this.notify();
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.state = { user: null, token: null, isAuthenticated: false };
    this.notify();
  }

  updateUser(user: User) {
    localStorage.setItem('user', JSON.stringify(user));
    this.state = { ...this.state, user };
    this.notify();
  }
}

export const authStore = new AuthStore();

// React hook to use the auth store
export function useAuthStore() {
  const [state, setState] = useState(authStore.getState());

  useEffect(() => {
    const unsubscribe = authStore.subscribe(() => {
      setState(authStore.getState());
    });
    return unsubscribe;
  }, []);

  return {
    ...state,
    login: authStore.login.bind(authStore),
    logout: authStore.logout.bind(authStore),
    updateUser: authStore.updateUser.bind(authStore),
  };
}
