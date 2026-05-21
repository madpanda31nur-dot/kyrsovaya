/**
 * middleware/auth.middleware.js
 * JWT авторизация - защита роутов
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ================================
// MIDDLEWARE: Проверка JWT токена
// ================================
const protect = async (req, res, next) => {
  let token;

  // Проверяем наличие токена в заголовке Authorization
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Доступ запрещен. Токен не предоставлен.'
    });
  }

  try {
    // Верификация токена
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Получаем пользователя из БД
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Пользователь не найден'
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Аккаунт деактивирован'
      });
    }

    // Добавляем пользователя в запрос
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Недействительный токен'
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Токен истек. Войдите снова.'
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Ошибка сервера при авторизации'
    });
  }
};

// ================================
// MIDDLEWARE: Проверка роли администратора
// ================================
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: 'Доступ только для администраторов'
  });
};

// ================================
// MIDDLEWARE: Опциональная авторизация
// (не блокирует, но добавляет пользователя если токен есть)
// ================================
const optionalAuth = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    req.user = user || null;
  } catch {
    req.user = null;
  }

  next();
};

module.exports = { protect, adminOnly, optionalAuth };
