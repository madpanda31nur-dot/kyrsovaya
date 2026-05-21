/**
 * components/Footer.jsx
 */
import { Link } from 'react-router-dom';
import { Car, Phone, Mail, MapPin, MessageCircle, Share2, Globe } from 'lucide-react';

const Footer = () => (
  <footer className="footer">
    <div className="footer-container">
      <div className="footer-col">
        <div className="footer-logo">
          <Car size={24} />
          <span>AutoHub<span>.kz</span></span>
        </div>
        <p className="footer-desc">Крупнейший сайт объявлений о продаже автомобилей в Казахстане. Более 150 000 объявлений ежедневно.</p>
        <div className="footer-socials">
          <a href="#" className="social-btn"><MessageCircle size={18} /></a>
          <a href="#" className="social-btn"><Share2 size={18} /></a>
          <a href="#" className="social-btn"><Globe size={18} /></a>
        </div>
      </div>
      <div className="footer-col">
        <h4 className="footer-title">Популярные марки</h4>
        <ul className="footer-links">
          {['Toyota','Hyundai','BMW','Mercedes-Benz','Kia','Lexus','Audi','Honda'].map(b => (
            <li key={b}><Link to={`/?brand=${b}`}>{b}</Link></li>
          ))}
        </ul>
      </div>
      <div className="footer-col">
        <h4 className="footer-title">Разделы</h4>
        <ul className="footer-links">
          <li><Link to="/">Все объявления</Link></li>
          <li><Link to="/create-ad">Подать объявление</Link></li>
          <li><Link to="/favorites">Избранное</Link></li>
          <li><Link to="/messages">Сообщения</Link></li>
          <li><Link to="/profile">Мой профиль</Link></li>
        </ul>
      </div>
      <div className="footer-col">
        <h4 className="footer-title">Контакты</h4>
        <ul className="footer-contacts">
          <li><Phone size={15} /><span>+7 (727) 123-45-67</span></li>
          <li><Mail size={15} /><span>support@kolesa.kz</span></li>
          <li><MapPin size={15} /><span>Алматы, ул. Абая 1</span></li>
        </ul>
        <div className="footer-apps">
          <a href="#" className="app-btn">📱 App Store</a>
          <a href="#" className="app-btn">🤖 Google Play</a>
        </div>
      </div>
    </div>
    <div className="footer-bottom">
      <p>© 2024 AutoHub.kz — Все права защищены</p>
      <div className="footer-bottom-links">
        <a href="#">Условия использования</a>
        <a href="#">Конфиденциальность</a>
        <a href="#">Помощь</a>
      </div>
    </div>
  </footer>
);

export default Footer;
