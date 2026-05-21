import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { Heart, Eye, Phone, MessageCircle, MapPin, Calendar, Activity, Info, TrendingUp, BarChart3, Wrench } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import toast from 'react-hot-toast';

const AdDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const navigate = useNavigate();
  
  const [ad, setAd] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);
  const [showPhone, setShowPhone] = useState(false);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    const fetchAd = async () => {
      try {
        const { data } = await axios.get(`/ads/${id}`);
        if (data.success) {
          setAd(data.ad);
        }
        
        try {
          const analyticsData = await axios.get(`/ads/${id}/analytics`);
          if (analyticsData.data.success) {
            setAnalytics(analyticsData.data.analytics);
          }
        } catch (e) {
          console.error("No analytics data found", e);
        }
      } catch (error) {
        toast.error('Объявление не найдено');
      } finally {
        setLoading(false);
      }
    };
    fetchAd();
  }, [id]);

  const handlePhoneReveal = async () => {
    if (!user) {
      toast.error('Авторизуйтесь, чтобы увидеть номер');
      return;
    }
    setShowPhone(true);
    try {
      await axios.patch(`/ads/${id}/phone-view`);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSendMessage = async () => {
    if (!user) {
      toast.error('Авторизуйтесь, чтобы написать продавцу');
      return;
    }
    if (ad.owner?._id === user._id || ad.owner === user._id) {
      toast.error('Вы не можете написать самому себе');
      return;
    }
    
    try {
      toast.success('Создание чата...');
      const { data } = await axios.post('/messages/conversations', {
        adId: ad._id,
        receiverId: ad.owner._id || ad.owner,
        text: 'Здравствуйте! Я по поводу вашего объявления.'
      });
      
      if (data.success) {
        navigate(`/messages/${data.conversation._id}`);
      }
    } catch (e) {
      console.error(e);
      toast.error('Ошибка при создании диалога');
      navigate('/messages');
    }
  };
  if (loading) return <div className="loading-spinner">Загрузка...</div>;
  if (!ad) return <div className="container">Объявление не найдено</div>;

  const favorite = isFavorite(ad._id);

  const getImageUrl = (url) => {
    if (!url) return "/default-car.jpg";
    if (url.startsWith('http')) return url;
    return url.startsWith('/') ? `http://localhost:5000${url}` : `http://localhost:5000/${url}`;
  };

  return (
    <div className="ad-detail-page container">
      <div className="ad-header">
        <h1 className="ad-title">{ad.title}</h1>
        <div className="ad-price">{new Intl.NumberFormat('ru-RU').format(ad.price)} ₸</div>
      </div>
      
      <div className="ad-grid">
        <div className="ad-main">
          {/* Галерея */}
          <div className="ad-gallery glass-panel">
            {ad.images && ad.images.length > 0 ? (
              <>
                <div className="main-image-container">
                  <button className="slider-btn prev" onClick={() => setCurrentImage((prev) => (prev === 0 ? ad.images.length - 1 : prev - 1))}>&#10094;</button>
                  <img 
                    src={getImageUrl(ad.images?.[currentImage])} 
                    alt="Car" 
                    className="main-image" 
                    onError={(e) => { 
                      e.target.onerror = null; 
                      e.target.src = "/default-car.jpg"; 
                    }}
                  />
                  <button className="slider-btn next" onClick={() => setCurrentImage((prev) => (prev === ad.images.length - 1 ? 0 : prev + 1))}>&#10095;</button>
                  <div className="image-indicators">
                    {ad.images.map((_, idx) => (
                      <span key={idx} className={`indicator ${idx === currentImage ? 'active' : ''}`} onClick={() => setCurrentImage(idx)}></span>
                    ))}
                  </div>
                  <div className="fullscreen-btn" onClick={() => document.querySelector('.main-image').requestFullscreen()}>&#x26F6; Fullscreen</div>
                </div>
                <div className="thumbnail-list">
                  {ad.images.map((img, idx) => (
                    <img 
                      key={idx} 
                      src={getImageUrl(img)} 
                      onError={(e) => { 
                        e.target.onerror = null; 
                        e.target.src = "/default-car.jpg"; 
                      }} 
                      alt="Thumb" 
                      className={`thumbnail ${idx === currentImage ? 'active' : ''}`}
                      onClick={() => setCurrentImage(idx)}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="no-image-large">
                <img src="/default-car.jpg" alt="No image" className="fallback-image" style={{width: '100%', height: '400px', objectFit: 'cover', opacity: 0.5}} />
                <span>Нет фотографий</span>
              </div>
            )}
          </div>

          {/* Характеристики */}
          <div className="ad-specs glass-panel">
            <h3>Характеристики</h3>
            <ul className="specs-list">
              <li><span>Город</span> <b>{ad.city}</b></li>
              <li><span>Кузов</span> <b>{ad.bodyType}</b></li>
              <li><span>Объем двигателя</span> <b>{ad.engineVolume} л, {ad.fuelType}</b></li>
              <li><span>Коробка передач</span> <b>{ad.transmission}</b></li>
              <li><span>Руль</span> <b>{ad.steeringWheel}</b></li>
              <li><span>Привод</span> <b>{ad.driveType}</b></li>
              <li><span>Пробег</span> <b>{ad.mileage} км</b></li>
              <li><span>Цвет</span> <b>{ad.color || 'Не указан'}</b></li>
            </ul>
          </div>

          {/* Описание */}
          {ad.description && (
            <div className="ad-description glass-panel">
              <h3>Описание от продавца</h3>
              <p>{ad.description}</p>
            </div>
          )}

          {/* УМНАЯ АНАЛИТИКА ЦЕН (AutoHub AI) */}
          {analytics && (
            <div className="analytics-dashboard">
              <div className="analytics-header">
                <Activity size={28} color="#60a5fa" />
                <h3 className="analytics-title">Рыночная аналитика</h3>
                <span className="ai-badge">AutoHub AI</span>
              </div>

              <div className="analytics-grid">
                <div className="price-metrics">
                  <div className="metric-card">
                    <span className="metric-label"><TrendingUp size={16} /> Средняя цена рынка</span>
                    <span className="metric-value">{new Intl.NumberFormat('ru-RU').format(analytics.averageMarketPrice)} ₸</span>
                  </div>
                  
                  <div className="metric-card">
                    <span className="metric-label"><Wrench size={16} /> Стоимость доработок</span>
                    <span className="metric-value">+{new Intl.NumberFormat('ru-RU').format(analytics.modificationPrice + analytics.tuningPrice)} ₸</span>
                  </div>

                  <div className="metric-card highlight">
                    <span className="metric-label"><Info size={16} /> Оценка AutoHub AI</span>
                    <span className="metric-value neon-blue">{new Intl.NumberFormat('ru-RU').format(analytics.estimatedPrice)} ₸</span>
                  </div>

                  {(() => {
                    const diff = ad.price - analytics.estimatedPrice;
                    const percent = Math.round(Math.abs(diff) / analytics.estimatedPrice * 100);
                    
                    if (diff < 0) {
                      return (
                        <div className="price-status-badge status-good">
                          ✓ Цена ниже рынка на {percent}% (Выгодное предложение)
                        </div>
                      );
                    } else if (diff === 0) {
                      return (
                        <div className="price-status-badge status-fair">
                          ≈ Справедливая цена
                        </div>
                      );
                    } else {
                      return (
                        <div className="price-status-badge status-high">
                          ↑ Цена выше рынка на {percent}%
                        </div>
                      );
                    }
                  })()}
                </div>

                <div className="chart-container">
                  <h4 className="chart-title"><BarChart3 size={16} /> Price Comparison</h4>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={
                        analytics.marketData ? [
                          { name: 'Kolesa', price: analytics.marketData['Kolesa.kz'] },
                          { name: 'OLX', price: analytics.marketData['OLX Auto'] },
                          { name: 'Drom', price: analytics.marketData['Drom'] },
                          { name: 'Auto.ru', price: analytics.marketData['Auto.ru'] }
                        ] : []
                      }
                      margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
                    >
                      <Tooltip 
                        formatter={(value) => new Intl.NumberFormat('ru-RU').format(value) + ' ₸'}
                        contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                      />
                      <Bar dataKey="price" radius={[4, 4, 0, 0]}>
                        {
                          (analytics.marketData ? [
                            { name: 'Kolesa', price: analytics.marketData['Kolesa.kz'] },
                            { name: 'OLX', price: analytics.marketData['OLX Auto'] },
                            { name: 'Drom', price: analytics.marketData['Drom'] },
                            { name: 'Auto.ru', price: analytics.marketData['Auto.ru'] }
                          ] : []).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#3b82f6' : '#60a5fa'} />
                          ))
                        }
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {analytics.modificationDetails && analytics.modificationDetails.length > 0 && (
                <div className="modifications-list">
                  <h4>Дополнительные модификации:</h4>
                  <div className="mod-tags">
                    {analytics.modificationDetails.map((mod, idx) => (
                      <div className="mod-tag" key={idx}>
                        {mod.name} 
                        <span className="price">+{new Intl.NumberFormat('ru-RU').format(mod.price)} ₸</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="ad-sidebar">
          {/* Панель продавца */}
          <div className="seller-panel glass-panel">
            <h3 className="seller-name">{ad.owner?.name}</h3>
            <p className="seller-date">На сайте с {new Date(ad.owner?.createdAt).getFullYear()} года</p>
            
            <button 
              className={`btn-primary btn-phone ${showPhone ? 'revealed' : ''}`}
              onClick={handlePhoneReveal}
            >
              <Phone size={18} />
              {showPhone ? ad.owner?.phone : 'Показать номер'}
            </button>
            
            <button className="btn-secondary btn-message" onClick={handleSendMessage}>
              <MessageCircle size={18} />
              Написать сообщение
            </button>
            
            <button 
              className={`btn-favorite-large ${favorite ? 'active' : ''}`}
              onClick={() => user ? toggleFavorite(ad._id) : toast.error('Авторизуйтесь')}
            >
              <Heart size={18} fill={favorite ? 'currentColor' : 'none'} />
              {favorite ? 'В избранном' : 'Добавить в избранное'}
            </button>
          </div>

          {/* Статистика */}
          <div className="ad-stats glass-panel">
            <div className="stat-item"><Eye size={16} /> Просмотров: {ad.views}</div>
            <div className="stat-item"><Phone size={16} /> Просмотров телефона: {ad.phoneViews}</div>
            <div className="stat-item"><Heart size={16} /> В избранном: {ad.favoritesCount}</div>
            <div className="stat-item"><Calendar size={16} /> Опубликовано: {new Date(ad.createdAt).toLocaleDateString('ru-RU')}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdDetailPage;
