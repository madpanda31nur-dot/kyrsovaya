/**
 * utils/chainOfResponsibility.js
 *
 * ============================================================
 * ПАТТЕРН: ЦЕПОЧКА ОБЯЗАННОСТЕЙ (Chain of Responsibility)
 * ============================================================
 *
 * UML-схема:
 *
 *   [HelpRequest]
 *        |
 *        v
 *   ┌─────────────────┐
 *   │   BaseHandler   │ ◄──── абстрактный обработчик
 *   │  + setNext()    │
 *   │  + handle()     │
 *   └────────┬────────┘
 *            │ наследует
 *   ┌────────┼──────────────────────────────┐
 *   │        │                              │
 *   v        v                              v
 * [HelpHandler] [ProfileHelpHandler] [AdHelpHandler]
 *                                          │
 *                               [FavoritesHelpHandler]
 *                                          │
 *                               [MessagesHelpHandler]
 *
 * Цепочка: HelpHandler → ProfileHelpHandler → AdHelpHandler
 *                      → FavoritesHelpHandler → MessagesHelpHandler
 *
 * Каждый обработчик либо отвечает на запрос, либо передаёт
 * его следующему в цепочке.
 * ============================================================
 */

// ================================
// БАЗОВЫЙ ОБРАБОТЧИК (абстрактный)
// Определяет интерфейс для всех обработчиков
// ================================
class BaseHelpHandler {
  constructor() {
    this._nextHandler = null; // Следующий обработчик в цепочке
  }

  /**
   * Устанавливает следующий обработчик в цепочке
   * @param {BaseHelpHandler} handler - следующий обработчик
   * @returns {BaseHelpHandler} - следующий обработчик (для цепочки вызовов)
   */
  setNext(handler) {
    this._nextHandler = handler;
    return handler; // Позволяет строить цепочку: a.setNext(b).setNext(c)
  }

  /**
   * Базовый метод обработки запроса.
   * Если обработчик не может обработать, передаёт следующему.
   * @param {string} section - секция, для которой нужна помощь
   * @returns {object|null} - объект с помощью или null
   */
  handle(section) {
    if (this._nextHandler) {
      // Передаём запрос следующему обработчику в цепочке
      return this._nextHandler.handle(section);
    }
    // Конец цепочки — никто не смог обработать
    return null;
  }
}

// ================================
// ОБРАБОТЧИК ОБЩЕЙ ПОМОЩИ (корневой)
// Обрабатывает: 'general', 'home', 'search'
// ================================
class HelpHandler extends BaseHelpHandler {
  handle(section) {
    if (['general', 'home', 'search', 'filter'].includes(section)) {
      // Этот обработчик берёт запрос на себя
      return {
        title: '🏠 Помощь — Главная страница',
        content: [
          'Добро пожаловать на Kolesa.kz — крупнейший сайт продажи автомобилей!',
          '🔍 Используйте строку поиска для поиска по марке, модели или описанию.',
          '🎛️ Фильтры помогут найти авто по цене, году, городу и другим параметрам.',
          '📊 Сортировка: по дате, цене или популярности.',
          '❤️ Добавляйте понравившиеся объявления в Избранное.',
          '📞 Нажмите "Позвонить" для связи с продавцом.',
        ],
        icon: '🏠',
        section
      };
    }
    // Не наш запрос — передаём следующему
    return super.handle(section);
  }
}

// ================================
// ОБРАБОТЧИК ПОМОЩИ ДЛЯ ПРОФИЛЯ
// Обрабатывает: 'profile', 'settings', 'password'
// ================================
class ProfileHelpHandler extends BaseHelpHandler {
  handle(section) {
    if (['profile', 'settings', 'password', 'account'].includes(section)) {
      return {
        title: '👤 Помощь — Профиль',
        content: [
          'В профиле вы можете управлять своим аккаунтом.',
          '📝 Измените имя пользователя в разделе настроек.',
          '🔒 Смените пароль для безопасности аккаунта.',
          '🚗 В разделе "Мои объявления" — все ваши активные и архивные объявления.',
          '📦 Архивные объявления можно восстановить или удалить навсегда.',
          '🚪 Для выхода нажмите кнопку "Выйти" в профиле.',
        ],
        icon: '👤',
        section
      };
    }
    return super.handle(section);
  }
}

// ================================
// ОБРАБОТЧИК ПОМОЩИ ДЛЯ ОБЪЯВЛЕНИЙ
// Обрабатывает: 'ad', 'create-ad', 'edit-ad', 'car'
// ================================
class AdHelpHandler extends BaseHelpHandler {
  handle(section) {
    if (['ad', 'create-ad', 'edit-ad', 'car', 'listing'].includes(section)) {
      return {
        title: '🚗 Помощь — Объявления',
        content: [
          'Как подать объявление о продаже автомобиля:',
          '📸 Загрузите качественные фотографии (до 10 штук).',
          '📝 Заполните все характеристики: марку, модель, год, объем двигателя.',
          '💰 Укажите честную цену для быстрой продажи.',
          '📍 Укажите город для привлечения местных покупателей.',
          '⏰ Объявление автоматически уходит в архив через 22 дня.',
          '♻️ Архивное объявление можно восстановить в любой момент.',
        ],
        icon: '🚗',
        section
      };
    }
    return super.handle(section);
  }
}

// ================================
// ОБРАБОТЧИК ПОМОЩИ ДЛЯ ИЗБРАННОГО
// Обрабатывает: 'favorites', 'saved', 'wishlist'
// ================================
class FavoritesHelpHandler extends BaseHelpHandler {
  handle(section) {
    if (['favorites', 'saved', 'wishlist', 'bookmark'].includes(section)) {
      return {
        title: '❤️ Помощь — Избранное',
        content: [
          'Избранное позволяет сохранять понравившиеся объявления.',
          '❤️ Нажмите на сердечко в карточке объявления, чтобы добавить в избранное.',
          '📋 Все сохранённые объявления доступны в разделе "Избранное".',
          '🗑️ Для удаления из избранного нажмите на сердечко повторно.',
          '🔢 Счётчик в навбаре показывает количество сохранённых объявлений.',
          '⚠️ Для использования избранного необходимо войти в аккаунт.',
        ],
        icon: '❤️',
        section
      };
    }
    return super.handle(section);
  }
}

// ================================
// ОБРАБОТЧИК ПОМОЩИ ДЛЯ СООБЩЕНИЙ
// Обрабатывает: 'messages', 'chat', 'conversation'
// ================================
class MessagesHelpHandler extends BaseHelpHandler {
  handle(section) {
    if (['messages', 'chat', 'conversation', 'inbox'].includes(section)) {
      return {
        title: '💬 Помощь — Сообщения',
        content: [
          'Раздел "Сообщения" — чат с продавцами и покупателями.',
          '💬 Для связи с продавцом нажмите "Написать SMS" в объявлении.',
          '📱 Все ваши диалоги отображаются в левой панели.',
          '📨 Нажмите на диалог, чтобы открыть переписку.',
          '✉️ Пишите сообщения в поле ввода и нажмите Enter или кнопку отправки.',
          '🔔 Непрочитанные сообщения отмечаются счётчиком в навбаре.',
        ],
        icon: '💬',
        section
      };
    }
    return super.handle(section);
  }
}

// ================================
// ФИНАЛЬНЫЙ ОБРАБОТЧИК (запасной)
// Если никто не смог — возвращаем общую помощь
// ================================
class FallbackHelpHandler extends BaseHelpHandler {
  handle(section) {
    return {
      title: '❓ Центр помощи Kolesa.kz',
      content: [
        'Добро пожаловать в центр помощи!',
        '📞 Поддержка: +7 (727) 123-45-67',
        '📧 Email: support@kolesa.kz',
        '🕐 Режим работы: Пн-Пт 9:00–18:00',
        '💡 Используйте навигацию для перехода между разделами.',
        '🔍 Найдите нужное объявление с помощью поиска и фильтров.',
      ],
      icon: '❓',
      section: section || 'general'
    };
  }
}

// ================================
// СОЗДАНИЕ И СБОРКА ЦЕПОЧКИ ОБРАБОТЧИКОВ
// ================================

/**
 * Создаёт цепочку обработчиков помощи.
 * Порядок: HelpHandler → ProfileHelpHandler → AdHelpHandler
 *        → FavoritesHelpHandler → MessagesHelpHandler → FallbackHelpHandler
 *
 * Пример использования:
 *   const chain = createHelpChain();
 *   const help = chain.handle('profile'); // → ProfileHelpHandler ответит
 *   const help2 = chain.handle('unknown'); // → FallbackHelpHandler ответит
 */
export const createHelpChain = () => {
  // Создаём все обработчики
  const helpHandler = new HelpHandler();
  const profileHandler = new ProfileHelpHandler();
  const adHandler = new AdHelpHandler();
  const favoritesHandler = new FavoritesHelpHandler();
  const messagesHandler = new MessagesHelpHandler();
  const fallbackHandler = new FallbackHelpHandler();

  // Строим цепочку (каждый setNext возвращает следующий обработчик)
  helpHandler
    .setNext(profileHandler)
    .setNext(adHandler)
    .setNext(favoritesHandler)
    .setNext(messagesHandler)
    .setNext(fallbackHandler);

  // Возвращаем первый обработчик — с него начинается обработка
  return helpHandler;
};

// ================================
// ГЛАВНАЯ ФУНКЦИЯ ЗАПРОСА ПОМОЩИ
// ================================

/**
 * Запрашивает помощь для указанной секции.
 * Запрос проходит через цепочку обработчиков.
 *
 * @param {string} section - секция ('home', 'profile', 'ad', 'favorites', 'messages')
 * @returns {object} - объект с заголовком, контентом и иконкой
 *
 * Пример вызова цепочки:
 *   getHelp('profile')  → обрабатывает ProfileHelpHandler
 *   getHelp('ad')       → пропускает первые два, обрабатывает AdHelpHandler
 *   getHelp('unknown')  → доходит до FallbackHelpHandler
 */
export const getHelp = (section) => {
  const chain = createHelpChain();
  const result = chain.handle(section);
  return result;
};

// Экспорт классов для документации/тестирования
export {
  BaseHelpHandler,
  HelpHandler,
  ProfileHelpHandler,
  AdHelpHandler,
  FavoritesHelpHandler,
  MessagesHelpHandler,
  FallbackHelpHandler
};
