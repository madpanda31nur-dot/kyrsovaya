/**
 * context/FavoritesContext.jsx
 * Контекст избранного — синхронизирован с сервером
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const FavoritesContext = createContext(null);

export const FavoritesProvider = ({ children }) => {
  const { user } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [count, setCount] = useState(0);

  // ================================
  // Загружаем избранное при авторизации
  // ================================
  useEffect(() => {
    if (user) {
      loadFavorites();
    } else {
      setFavoriteIds(new Set());
      setCount(0);
    }
  }, [user]);

  const loadFavorites = async () => {
    try {
      const { data } = await axios.get('/favorites');
      if (data.success) {
        const ids = new Set(data.favorites.map(f => f._id));
        setFavoriteIds(ids);
        setCount(data.count);
      }
    } catch {
      // Тихо обрабатываем ошибку
    }
  };

  // ================================
  // Добавить / удалить из избранного
  // ================================
  const toggleFavorite = useCallback(async (adId) => {
    if (!user) return false;

    const isFav = favoriteIds.has(adId);

    try {
      if (isFav) {
        await axios.delete(`/favorites/${adId}`);
        setFavoriteIds(prev => {
          const next = new Set(prev);
          next.delete(adId);
          return next;
        });
        setCount(prev => prev - 1);
      } else {
        await axios.post(`/favorites/${adId}`);
        setFavoriteIds(prev => new Set([...prev, adId]));
        setCount(prev => prev + 1);
      }
      return true;
    } catch {
      return false;
    }
  }, [user, favoriteIds]);

  const isFavorite = useCallback((adId) => favoriteIds.has(adId), [favoriteIds]);

  return (
    <FavoritesContext.Provider value={{ favoriteIds, count, toggleFavorite, isFavorite, loadFavorites }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites должен использоваться внутри FavoritesProvider');
  return ctx;
};
