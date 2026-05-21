/**
 * context/AuthContext.jsx
 * Контекст авторизации — хранит пользователя и токен
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

// Настройка базового URL для axios
axios.defaults.baseURL = '/api';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ================================
  // Добавляем токен к каждому запросу
  // ================================
  useEffect(() => {
    const token = localStorage.getItem('kolesa_token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, []);

  // ================================
  // Загрузка пользователя из localStorage при старте
  // ================================
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('kolesa_token');
      const savedUser = localStorage.getItem('kolesa_user');

      if (token && savedUser) {
        try {
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          // Проверяем актуальность токена
          const { data } = await axios.get('/auth/me');
          if (data.success) {
            setUser(data.user);
            localStorage.setItem('kolesa_user', JSON.stringify(data.user));
          }
        } catch {
          // Токен недействителен — очищаем
          localStorage.removeItem('kolesa_token');
          localStorage.removeItem('kolesa_user');
          delete axios.defaults.headers.common['Authorization'];
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  // ================================
  // РЕГИСТРАЦИЯ
  // ================================
  const register = useCallback(async (phone, name, password) => {
    try {
      const { data } = await axios.post('/auth/register', { phone, name, password });
      if (data.success) {
        localStorage.setItem('kolesa_token', data.token);
        localStorage.setItem('kolesa_user', JSON.stringify(data.user));
        axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
        setUser(data.user);
        toast.success('Регистрация прошла успешно! 🎉');
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Ошибка регистрации';
      toast.error(message);
      return { success: false, message };
    }
  }, []);

  // ================================
  // ВХОД
  // ================================
  const login = useCallback(async (phone, password) => {
    try {
      const { data } = await axios.post('/auth/login', { phone, password });
      if (data.success) {
        localStorage.setItem('kolesa_token', data.token);
        localStorage.setItem('kolesa_user', JSON.stringify(data.user));
        axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
        setUser(data.user);
        toast.success(`Добро пожаловать, ${data.user.name}! 👋`);
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Ошибка входа';
      toast.error(message);
      return { success: false, message };
    }
  }, []);

  // ================================
  // ВЫХОД
  // ================================
  const logout = useCallback(() => {
    localStorage.removeItem('kolesa_token');
    localStorage.removeItem('kolesa_user');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    toast.success('Вы вышли из аккаунта');
  }, []);

  // ================================
  // ОБНОВЛЕНИЕ ДАННЫХ ПОЛЬЗОВАТЕЛЯ
  // ================================
  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('kolesa_user', JSON.stringify(updatedUser));
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth должен использоваться внутри AuthProvider');
  return ctx;
};
