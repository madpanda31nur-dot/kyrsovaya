import { useState, useEffect } from 'react';
import axios from 'axios';
import AdCard from '../components/AdCard';
import { useFavorites } from '../context/FavoritesContext';
import { Heart } from 'lucide-react';

const FavoritesPage = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const { loadFavorites } = useFavorites();

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const { data } = await axios.get('/favorites');
        if (data.success) {
          setFavorites(data.favorites);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchFavorites();
    loadFavorites(); // Синхронизируем контекст
  }, [loadFavorites]);

  return (
    <div className="favorites-page container">
      <h1 className="page-title"><Heart className="title-icon" /> Избранные объявления</h1>
      
      {loading ? (
        <div className="loading-spinner">Загрузка...</div>
      ) : favorites.length > 0 ? (
        <div className="ads-grid">
          {favorites.map(ad => (
            <AdCard key={ad._id} ad={ad} />
          ))}
        </div>
      ) : (
        <div className="empty-state glass-panel">
          <Heart size={48} className="empty-icon" />
          <h3>У вас пока нет избранных объявлений</h3>
          <p>Добавляйте понравившиеся автомобили, чтобы не потерять их</p>
        </div>
      )}
    </div>
  );
};

export default FavoritesPage;
