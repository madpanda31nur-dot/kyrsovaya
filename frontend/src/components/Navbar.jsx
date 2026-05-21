import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { getHelp } from '../utils/chainOfResponsibility';
import {
  Car, Heart, MessageCircle, User, Plus, Search,
  Menu, X, LogOut, ChevronDown, HelpCircle, Bell
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { count: favCount } = useFavorites();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const [helpModal, setHelpModal] = useState(null);
  const profileRef = useRef(null);

  // Закрываем dropdown при клике вне
  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Закрываем мобильное меню при смене страницы
  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // ================================
  // Chain of Responsibility — запрос помощи
  // При нажатии иконки ? активируется цепочка
  // ================================
  const handleHelp = (section) => {
    const helpData = getHelp(section);
    // Отправляем событие в HelpModal через CustomEvent
    window.dispatchEvent(new CustomEvent('showHelp', { detail: helpData }));
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <nav className="navbar">
        <div className="navbar-container">
          {/* ЛОГОТИП */}
          <Link to="/" className="navbar-logo">
            <Car size={28} className="logo-icon" />
            <span className="logo-text">AutoHub</span>
          </Link>

          {/* ПОИСК (десктоп) */}
          <form className="navbar-search" onSubmit={handleSearch}>
            <Search size={18} className="search-icon" />
            <input
              id="navbar-search-input"
              type="text"
              placeholder="Поиск по марке, модели..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
            <button type="submit" className="search-btn">Найти</button>
          </form>

          {/* НАВИГАЦИЯ (десктоп) */}
          <div className="navbar-links">
            {/* Кнопка подать объявление */}
            <Link to="/create-ad" className="btn-post-ad" id="nav-post-ad">
              <Plus size={18} />
              <span>Подать объявление</span>
            </Link>

            {/* Избранное */}
            <Link
              to="/favorites"
              className={`nav-icon ${isActive('/favorites') ? 'active' : ''}`}
              id="nav-favorites"
              title="Избранное"
              onClick={() => !user && navigate('/login')}
            >
              <Heart size={20} />
              {favCount > 0 && <span className="badge">{favCount}</span>}
            </Link>

            {/* Сообщения */}
            <Link
              to="/messages"
              className={`nav-icon ${isActive('/messages') ? 'active' : ''}`}
              id="nav-messages"
              title="Сообщения"
            >
              <MessageCircle size={20} />
            </Link>

            {/* Помощь — запускает Chain of Responsibility */}
            <button
              className="nav-icon"
              id="nav-help"
              title="Помощь"
              onClick={() => {
                // Определяем текущую секцию по URL
                const path = location.pathname;
                let section = 'general';
                if (path.includes('profile')) section = 'profile';
                else if (path.includes('favorites')) section = 'favorites';
                else if (path.includes('messages')) section = 'messages';
                else if (path.includes('create-ad') || path.includes('edit-ad')) section = 'ad';
                else if (path.includes('ads/')) section = 'ad';
                handleHelp(section);
              }}
            >
              <HelpCircle size={20} />
            </button>

            {/* ПРОФИЛЬ */}
            {user ? (
              <div className="profile-dropdown" ref={profileRef}>
                <button
                  className="profile-btn"
                  id="nav-profile"
                  onClick={() => setProfileOpen(!profileOpen)}
                >
                  <div className="profile-avatar">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="profile-name">{user.name?.split(' ')[0]}</span>
                  <ChevronDown size={14} className={`chevron ${profileOpen ? 'open' : ''}`} />
                </button>

                {profileOpen && (
                  <div className="dropdown-menu">
                    <div className="dropdown-header">
                      <div className="dropdown-avatar">
                        {user.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="dropdown-name">{user.name}</p>
                        <p className="dropdown-phone">{user.phone}</p>
                      </div>
                    </div>
                    <div className="dropdown-divider" />
                    <Link to="/profile" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                      <User size={16} /> Профиль
                    </Link>
                    <Link to="/create-ad" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                      <Plus size={16} /> Подать объявление
                    </Link>
                    <Link to="/favorites" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                      <Heart size={16} /> Избранное
                    </Link>
                    <Link to="/messages" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                      <MessageCircle size={16} /> Сообщения
                    </Link>
                    <div className="dropdown-divider" />
                    <button className="dropdown-item logout" onClick={() => { logout(); setProfileOpen(false); }}>
                      <LogOut size={16} /> Выйти
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="auth-links">
                <Link to="/login" className="btn-login" id="nav-login">Войти</Link>
                <Link to="/register" className="btn-register" id="nav-register">Регистрация</Link>
              </div>
            )}
          </div>

          {/* БУРГЕР (мобильный) */}
          <button
            className="burger-btn"
            id="nav-burger"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* МОБИЛЬНОЕ МЕНЮ */}
        {mobileOpen && (
          <div className="mobile-menu">
            <form className="mobile-search" onSubmit={handleSearch}>
              <Search size={16} />
              <input
                type="text"
                placeholder="Поиск..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit">Найти</button>
            </form>

            <div className="mobile-links">
              <Link to="/" className="mobile-link">🏠 Главная</Link>
              <Link to="/create-ad" className="mobile-link highlight">➕ Подать объявление</Link>
              {user && (
                <>
                  <Link to="/favorites" className="mobile-link">
                    ❤️ Избранное {favCount > 0 && `(${favCount})`}
                  </Link>
                  <Link to="/messages" className="mobile-link">💬 Сообщения</Link>
                  <Link to="/profile" className="mobile-link">👤 Профиль</Link>
                  <button className="mobile-link logout" onClick={logout}>🚪 Выйти</button>
                </>
              )}
              {!user && (
                <>
                  <Link to="/login" className="mobile-link">🔑 Войти</Link>
                  <Link to="/register" className="mobile-link">📝 Регистрация</Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </>
  );
};

export default Navbar;
