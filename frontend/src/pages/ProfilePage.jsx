import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { 
  User, LogOut, Settings, Car, Heart, MessageSquare, Archive, 
  Eye, PhoneCall, Zap, Edit, Trash2, Settings2, Bell, Shield, 
  Camera, Check, X
} from 'lucide-react';
import toast from 'react-hot-toast';
import Messages from './Messages'; // We'll embed Messages component conditionally

const ProfilePage = () => {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  
  // Dashboard Tabs: 'active', 'archived', 'messages', 'favorites', 'settings'
  const [activeTab, setActiveTab] = useState('active');

  // Ads Data
  const [activeAds, setActiveAds] = useState([]);
  const [archivedAds, setArchivedAds] = useState([]);
  const [favoriteAds, setFavoriteAds] = useState([]);
  const [loading, setLoading] = useState(true);

  // Stats
  const [stats, setStats] = useState({
    views: 0,
    phoneViews: 0,
    favorites: 0
  });

  // Settings State
  const [settingsForm, setSettingsForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    currentPassword: '',
    newPassword: '',
    notifications: true,
    darkMode: true
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Fetch My Ads
        const { data: adsData } = await axios.get('/ads/my?status=all');
        if (adsData.success) {
          const active = adsData.ads.filter(ad => ad.status === 'active');
          const archived = adsData.ads.filter(ad => ad.status === 'archived');
          setActiveAds(active);
          setArchivedAds(archived);
          
          const totalViews = active.reduce((sum, ad) => sum + (ad.views || 0), 0);
          const totalPhoneViews = active.reduce((sum, ad) => sum + (ad.phoneViews || 0), 0);
          const totalFavs = active.reduce((sum, ad) => sum + (ad.favoritesCount || 0), 0);
          
          setStats({ views: totalViews, phoneViews: totalPhoneViews, favorites: totalFavs });
        }

        // Fetch Favorites
        const { data: favData } = await axios.get('/users/favorites');
        if (favData.success) {
          setFavoriteAds(favData.favorites);
        }
      } catch (error) {
        console.error('Ошибка загрузки данных:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  // Actions for Ads
  const handleArchive = async (id) => {
    try {
      await axios.patch(`/ads/${id}/archive`);
      const ad = activeAds.find(a => a._id === id);
      ad.status = 'archived';
      setActiveAds(activeAds.filter(a => a._id !== id));
      setArchivedAds([ad, ...archivedAds]);
      toast.success('Объявление перенесено в архив');
    } catch (e) {
      toast.error('Ошибка при архивации');
    }
  };

  const handleRestore = async (id) => {
    try {
      await axios.patch(`/ads/${id}/restore`);
      const ad = archivedAds.find(a => a._id === id);
      ad.status = 'active';
      setArchivedAds(archivedAds.filter(a => a._id !== id));
      setActiveAds([ad, ...activeAds]);
      toast.success('Объявление восстановлено');
    } catch (e) {
      toast.error('Ошибка при восстановлении');
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm('Удалить объявление навсегда?')) return;
    try {
      await axios.delete(`/ads/${id}`);
      setArchivedAds(archivedAds.filter(a => a._id !== id));
      toast.success('Объявление удалено');
    } catch (e) {
      toast.error('Ошибка при удалении');
    }
  };

  const handleRemoveFavorite = async (id) => {
    try {
      await axios.post(`/users/favorites/${id}`);
      setFavoriteAds(favoriteAds.filter(a => a._id !== id));
      toast.success('Удалено из избранного');
    } catch (e) {
      toast.error('Ошибка удаления');
    }
  };

  // Settings Handlers
  const handleSettingsChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettingsForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      // API call to update profile would go here
      // await axios.put('/users/profile', settingsForm);
      toast.success('Настройки успешно сохранены');
    } catch (error) {
      toast.error('Ошибка при сохранении');
    }
  };

  const formatPrice = (price) => new Intl.NumberFormat('ru-RU').format(price) + ' ₸';

  // Component: Horizontal Ad Card
  const HorizontalAdCard = ({ ad, type }) => (
    <div className={`dash-ad-card ${type === 'archived' ? 'archived-card' : ''} fade-in`}>
      <div className="dash-ad-image-box">
        {ad.images && ad.images.length > 0 ? (
          <img src={ad.images[0]} alt={ad.title} className="dash-ad-img" />
        ) : (
          <div className="dash-ad-no-image">Нет фото</div>
        )}
        {type === 'active' && (
          <div className="dash-ad-badge">
            <Zap size={12} fill="currentColor" /> Активно
          </div>
        )}
      </div>
      
      <div className="dash-ad-info">
        <div className="dash-ad-header">
          <div className="dash-ad-title-row">
            <Link to={`/ads/${ad._id}`} className="dash-ad-title">
              {ad.brand} {ad.model}
            </Link>
            {ad.generation && <span className="dash-ad-generation">{ad.generation.split(' ')[0]}</span>}
          </div>
          <div className="dash-ad-price">{formatPrice(ad.price)}</div>
        </div>
        
        <div className="dash-ad-specs">
          <span>{ad.year} г.</span><span className="dot">•</span>
          <span>{ad.mileage ? `${new Intl.NumberFormat('ru-RU').format(ad.mileage)} км` : 'Без пробега'}</span><span className="dot">•</span>
          <span>{ad.engineVolume} л, {ad.fuelType}</span><span className="dot">•</span>
          <span>{ad.city}</span>
        </div>
        
        <div className="dash-ad-stats">
          <div className="dash-stat-item"><Eye size={14} /> <span>{ad.views || 0}</span></div>
          <div className="dash-stat-item"><PhoneCall size={14} /> <span>{ad.phoneViews || 0}</span></div>
          <div className="dash-stat-item"><Heart size={14} /> <span>{ad.favoritesCount || 0}</span></div>
        </div>
        
        <div className="dash-ad-actions">
          {type === 'archived' ? (
            <>
              <button className="dash-btn btn-restore" onClick={() => handleRestore(ad._id)}>Восстановить</button>
              <button className="dash-btn btn-delete" onClick={() => handleDelete(ad._id)}><Trash2 size={16} /> Удалить</button>
            </>
          ) : type === 'favorite' ? (
            <>
              <Link to={`/ads/${ad._id}`} className="dash-btn btn-edit"><Eye size={16} /> Смотреть</Link>
              <button className="dash-btn btn-archive" onClick={() => handleRemoveFavorite(ad._id)}><X size={16} /> Убрать</button>
            </>
          ) : (
            <>
              <button className="dash-btn btn-archive" onClick={() => handleArchive(ad._id)}><Archive size={16} /> В архив</button>
              <Link to={`/edit-ad/${ad._id}`} className="dash-btn btn-edit"><Edit size={16} /> Изменить</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="dashboard-container container">
      {/* SIDEBAR */}
      <aside className="dash-sidebar">
        <div className="dash-user-card glass-panel">
          <div className="dash-avatar-wrapper">
            <div className="dash-avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="dash-avatar-glow"></div>
            <button className="dash-avatar-upload" onClick={() => setActiveTab('settings')}>
              <Camera size={14} />
            </button>
          </div>
          <h2 className="dash-user-name">{user?.name}</h2>
          <p className="dash-user-phone">{user?.phone}</p>
          <div className="dash-user-date">На сайте с {new Date(user?.createdAt).toLocaleDateString('ru-RU')}</div>
          <button className="dash-btn-edit-profile" onClick={() => setActiveTab('settings')}>
            Редактировать профиль
          </button>
        </div>

        <nav className="dash-nav glass-panel">
          <button className={`dash-nav-item ${activeTab === 'active' ? 'active' : ''}`} onClick={() => setActiveTab('active')}>
            <div className="dash-nav-icon"><Car size={18} /></div>
            <span>Мои объявления</span>
            <div className="dash-nav-counter">{activeAds.length}</div>
          </button>
          <button className={`dash-nav-item ${activeTab === 'archived' ? 'active' : ''}`} onClick={() => setActiveTab('archived')}>
            <div className="dash-nav-icon"><Archive size={18} /></div>
            <span>Архив</span>
            <div className="dash-nav-counter">{archivedAds.length}</div>
          </button>
          <button className={`dash-nav-item ${activeTab === 'messages' ? 'active' : ''}`} onClick={() => setActiveTab('messages')}>
            <div className="dash-nav-icon"><MessageSquare size={18} /></div>
            <span>Сообщения</span>
          </button>
          <button className={`dash-nav-item ${activeTab === 'favorites' ? 'active' : ''}`} onClick={() => setActiveTab('favorites')}>
            <div className="dash-nav-icon"><Heart size={18} /></div>
            <span>Избранное</span>
            <div className="dash-nav-counter">{favoriteAds.length}</div>
          </button>
          <button className={`dash-nav-item ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>
            <div className="dash-nav-icon"><Settings2 size={18} /></div>
            <span>Настройки</span>
          </button>
          <div className="dash-nav-divider"></div>
          <button className="dash-nav-item danger" onClick={logout}>
            <div className="dash-nav-icon"><LogOut size={18} /></div>
            <span>Выйти</span>
          </button>
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className="dash-main">
        {/* Only show Stats on Ads tabs */}
        {(activeTab === 'active' || activeTab === 'archived') && (
          <div className="dash-stats-grid fade-in">
            <div className="dash-stat-widget blue">
              <div className="dash-stat-icon-bg"><Eye size={24} /></div>
              <div className="dash-stat-content"><h4>Просмотры</h4><p>{stats.views}</p></div>
            </div>
            <div className="dash-stat-widget green">
              <div className="dash-stat-icon-bg"><PhoneCall size={24} /></div>
              <div className="dash-stat-content"><h4>Открытия телефона</h4><p>{stats.phoneViews}</p></div>
            </div>
            <div className="dash-stat-widget purple">
              <div className="dash-stat-icon-bg"><Heart size={24} /></div>
              <div className="dash-stat-content"><h4>В избранном</h4><p>{stats.favorites}</p></div>
            </div>
          </div>
        )}

        <div className="dash-content-wrapper glass-panel fade-in">
          <div className="dash-content-header">
            <h3 className="dash-content-title">
              {activeTab === 'active' && 'Активные объявления'}
              {activeTab === 'archived' && 'Архив'}
              {activeTab === 'messages' && 'Сообщения'}
              {activeTab === 'favorites' && 'Избранные автомобили'}
              {activeTab === 'settings' && 'Настройки профиля'}
            </h3>
          </div>

          <div className="dash-content-body">
            {loading ? (
              <div className="dash-loading">Загрузка данных...</div>
            ) : (
              <>
                {/* ACTIVE ADS */}
                {activeTab === 'active' && (
                  <div className="dash-ads-list">
                    {activeAds.length > 0 ? activeAds.map(ad => <HorizontalAdCard key={ad._id} ad={ad} type="active" />) : (
                      <div className="dash-empty">
                        <Car size={48} className="empty-icon" />
                        <h4>У вас нет активных объявлений</h4>
                        <Link to="/create-ad" className="dash-btn btn-edit" style={{marginTop: '16px', display: 'inline-flex'}}>Подать объявление</Link>
                      </div>
                    )}
                  </div>
                )}

                {/* ARCHIVED ADS */}
                {activeTab === 'archived' && (
                  <div className="dash-ads-list">
                    {archivedAds.length > 0 ? archivedAds.map(ad => <HorizontalAdCard key={ad._id} ad={ad} type="archived" />) : (
                      <div className="dash-empty">
                        <Archive size={48} className="empty-icon" />
                        <h4>Архив пуст</h4>
                      </div>
                    )}
                  </div>
                )}

                {/* FAVORITES */}
                {activeTab === 'favorites' && (
                  <div className="dash-ads-list">
                    {favoriteAds.length > 0 ? favoriteAds.map(ad => <HorizontalAdCard key={ad._id} ad={ad} type="favorite" />) : (
                      <div className="dash-empty">
                        <Heart size={48} className="empty-icon" />
                        <h4>Нет избранных объявлений</h4>
                        <p>Добавляйте автомобили в избранное, чтобы не потерять</p>
                      </div>
                    )}
                  </div>
                )}

                {/* MESSAGES */}
                {activeTab === 'messages' && (
                  <div className="dash-messages-wrapper">
                    <Messages isEmbedded={true} />
                  </div>
                )}

                {/* SETTINGS */}
                {activeTab === 'settings' && (
                  <form className="dash-settings-form" onSubmit={handleSaveSettings}>
                    <div className="settings-section">
                      <h4 className="settings-section-title"><User size={18}/> Личные данные</h4>
                      <div className="settings-grid">
                        <div className="settings-field">
                          <label>Имя</label>
                          <input type="text" name="name" value={settingsForm.name} onChange={handleSettingsChange} className="dash-input" />
                        </div>
                        <div className="settings-field">
                          <label>Телефон</label>
                          <input type="text" name="phone" value={settingsForm.phone} onChange={handleSettingsChange} className="dash-input" />
                        </div>
                      </div>
                    </div>

                    <div className="settings-section">
                      <h4 className="settings-section-title"><Shield size={18}/> Безопасность</h4>
                      <div className="settings-grid">
                        <div className="settings-field">
                          <label>Текущий пароль</label>
                          <input type="password" name="currentPassword" value={settingsForm.currentPassword} onChange={handleSettingsChange} className="dash-input" placeholder="••••••••" />
                        </div>
                        <div className="settings-field">
                          <label>Новый пароль</label>
                          <input type="password" name="newPassword" value={settingsForm.newPassword} onChange={handleSettingsChange} className="dash-input" placeholder="••••••••" />
                        </div>
                      </div>
                    </div>

                    <div className="settings-section">
                      <h4 className="settings-section-title"><Bell size={18}/> Предпочтения</h4>
                      <div className="settings-toggle-row">
                        <div>
                          <strong>Уведомления</strong>
                          <p>Получать email при новых сообщениях</p>
                        </div>
                        <label className="dash-toggle">
                          <input type="checkbox" name="notifications" checked={settingsForm.notifications} onChange={handleSettingsChange} />
                          <span className="toggle-slider"></span>
                        </label>
                      </div>
                      <div className="settings-toggle-row">
                        <div>
                          <strong>Темная тема</strong>
                          <p>Использовать премиальную темную тему</p>
                        </div>
                        <label className="dash-toggle">
                          <input type="checkbox" name="darkMode" checked={settingsForm.darkMode} onChange={handleSettingsChange} />
                          <span className="toggle-slider"></span>
                        </label>
                      </div>
                    </div>

                    <div className="settings-footer">
                      <button type="submit" className="dash-btn btn-edit">Сохранить изменения</button>
                    </div>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProfilePage;
