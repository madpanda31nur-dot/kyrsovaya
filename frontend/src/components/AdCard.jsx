import { Link, useNavigate } from 'react-router-dom';
import { Heart, Eye, PhoneCall } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const AdCard = ({ ad }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const favorite = isFavorite(ad._id);

  const handleFavoriteClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error("Необходимо авторизоваться");
      return;
    }
    await toggleFavorite(ad._id);
  };

  // Форматирование цены
  const formatPrice = (price) => {
    return new Intl.NumberFormat('ru-RU').format(price) + ' ₸';
  };

  const getImageUrl = (url) => {
    if (!url) return "/BMW.png";
    if (url.startsWith('http')) return url;
    return url.startsWith('/') ? `http://localhost:5000${url}` : `http://localhost:5000/${url}`;
  };
  const imageUrl = getImageUrl(ad.images?.[0]);

  return (
    <Link to={`/ads/${ad._id}`} className="ad-card">
      <div className="ad-card-image">
        {ad.images && ad.images.length > 0 ? (
          <>
            <img 
              src={imageUrl} 
              alt={ad.title} 
              className="ad-card-img" 
              onError={(e) => { 
                e.target.onerror = null; 
                e.target.src = "/BMW.png"; 
              }}
            />
            <div className="ad-card-image-overlay"></div>
            <div className="ad-card-photo-count">
              <span>{ad.images.length} фото</span>
            </div>
          </>
        ) : (
          <div className="no-image-placeholder">Нет фото</div>
        )}
        <button 
          className={`ad-card-favorite ${favorite ? 'active' : ''}`}
          onClick={handleFavoriteClick}
        >
          <Heart size={20} fill={favorite ? 'currentColor' : 'none'} />
        </button>
      </div>
      
      <div className="ad-card-content">
        <h3 className="ad-card-title">{ad.title}</h3>
        <p className="ad-card-price">{formatPrice(ad.price)}</p>
        
        <div className="ad-card-details">
          <span>{ad.year} г.</span>
          <span>{ad.mileage ? `${ad.mileage} км` : 'Без пробега'}</span>
          <span>{ad.engineVolume} л, {ad.fuelType}</span>
        </div>
        
        <div className="ad-card-footer">
          <span className="ad-card-city">{ad.city}</span>
          <div className="ad-card-stats">
            <span><Eye size={14} /> {ad.views || 0}</span>
            <span><PhoneCall size={14} /> {ad.phoneViews || 0}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default AdCard;
