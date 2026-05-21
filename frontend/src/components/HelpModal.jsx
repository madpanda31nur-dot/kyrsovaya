/**
 * components/HelpModal.jsx
 *
 * ============================================================
 * ПАТТЕРН: ЦЕПОЧКА ОБЯЗАННОСТЕЙ (Chain of Responsibility)
 * ============================================================
 * Этот компонент ПОЛУЧАЕТ результат от цепочки обработчиков
 * и отображает контекстную помощь пользователю.
 *
 * Цепочка запускается в Navbar (при клике ?) и в других местах.
 * Результат передаётся через CustomEvent 'showHelp'.
 * ============================================================
 */

import { useState, useEffect } from 'react';
import { X, ChevronRight } from 'lucide-react';
import { getHelp } from '../utils/chainOfResponsibility';

const HelpModal = () => {
  const [helpData, setHelpData] = useState(null);
  const [visible, setVisible] = useState(false);
  const [animating, setAnimating] = useState(false);

  // ================================
  // Слушаем событие от Navbar и других компонентов
  // ================================
  useEffect(() => {
    const handler = (e) => {
      setHelpData(e.detail);
      setVisible(true);
      setAnimating(true);
    };
    window.addEventListener('showHelp', handler);
    return () => window.removeEventListener('showHelp', handler);
  }, []);

  const handleClose = () => {
    setAnimating(false);
    setTimeout(() => setVisible(false), 300);
  };

  // ESC для закрытия
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') handleClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  if (!visible || !helpData) return null;

  // ================================
  // Пример: кнопки быстрого перехода между секциями
  // Каждая кнопка снова запускает цепочку с новой секцией
  // ================================
  const quickLinks = [
    { label: '🏠 Главная', section: 'home' },
    { label: '👤 Профиль', section: 'profile' },
    { label: '🚗 Объявления', section: 'ad' },
    { label: '❤️ Избранное', section: 'favorites' },
    { label: '💬 Сообщения', section: 'messages' },
  ];

  const handleQuickLink = (section) => {
    // Снова запускаем цепочку с новой секцией
    const newHelpData = getHelp(section);
    setHelpData(newHelpData);
  };

  return (
    <div className={`help-overlay ${animating ? 'visible' : ''}`} onClick={handleClose}>
      <div
        className={`help-modal ${animating ? 'visible' : ''}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="help-title"
      >
        {/* Заголовок */}
        <div className="help-header">
          <div className="help-title-row">
            <span className="help-icon">{helpData.icon}</span>
            <h2 id="help-title" className="help-title">{helpData.title}</h2>
          </div>
          <button className="help-close" onClick={handleClose} aria-label="Закрыть">
            <X size={20} />
          </button>
        </div>

        {/* Быстрые ссылки — навигация по цепочке */}
        <div className="help-quick-links">
          {quickLinks.map(link => (
            <button
              key={link.section}
              className={`help-quick-btn ${helpData.section === link.section ? 'active' : ''}`}
              onClick={() => handleQuickLink(link.section)}
            >
              {link.label}
            </button>
          ))}
        </div>

        {/* Контент помощи */}
        <div className="help-content">
          {helpData.content.map((item, idx) => (
            <div key={idx} className="help-item">
              <ChevronRight size={16} className="help-chevron" />
              <p>{item}</p>
            </div>
          ))}
        </div>

        {/* Футер */}
        <div className="help-footer">
          <p>📞 Поддержка: <strong>+7 (727) 123-45-67</strong></p>
          <p>Пн–Пт, 9:00–18:00</p>
        </div>

        {/* Описание паттерна для курсовой */}
        <div className="help-pattern-note">
          <details>
            <summary>🎓 О паттерне «Цепочка обязанностей»</summary>
            <p>
              Этот модальный компонент демонстрирует паттерн <strong>Chain of Responsibility</strong>.
              При нажатии «?» запрос проходит через цепочку обработчиков:
              <em> HelpHandler → ProfileHelpHandler → AdHelpHandler → FavoritesHelpHandler → MessagesHelpHandler → FallbackHelpHandler</em>.
              Каждый обработчик либо отвечает на запрос, либо передаёт его следующему.
            </p>
          </details>
        </div>
      </div>
    </div>
  );
};

export default HelpModal;
