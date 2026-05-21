/**
 * controllers/auth.controller.js
 * Авторизация: регистрация и вход по телефону + пароль
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ================================
// ВСПОМОГАТЕЛЬНАЯ ФУНКЦИЯ: Генерация JWT токена
// ================================
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// ================================
// РЕГИСТРАЦИЯ НОВОГО ПОЛЬЗОВАТЕЛЯ
// POST /api/auth/register
// ================================
const register = async (req, res) => {
  try {
    const { phone, name, password } = req.body;

    // Проверяем обязательные поля
    if (!phone || !name || !password) {
      return res.status(400).json({
        success: false,
        message: 'Все поля обязательны: телефон, имя, пароль'
      });
    }

    // Проверяем длину пароля
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Пароль должен содержать минимум 6 символов'
      });
    }

    // Проверяем, не зарегистрирован ли уже такой телефон
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Пользователь с таким номером телефона уже существует'
      });
    }

    // Создаем нового пользователя
    const user = await User.create({
      phone,
      name,
      password
    });

    // Генерируем JWT токен
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Регистрация успешна!',
      token,
      user: {
        _id: user._id,
        phone: user.phone,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Ошибка регистрации:', error);
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Пользователь с таким номером телефона уже существует'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при регистрации'
    });
  }
};

// ================================
// ВХОД ПОЛЬЗОВАТЕЛЯ
// POST /api/auth/login
// ================================
const login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    // Проверяем обязательные поля
    if (!phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Введите номер телефона и пароль'
      });
    }

    // Ищем пользователя (с паролем, т.к. select: false)
    const user = await User.findOne({ phone }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Неверный номер телефона или пароль'
      });
    }

    // Проверяем пароль
    const isPasswordCorrect = await user.comparePassword(password);
    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Неверный номер телефона или пароль'
      });
    }

    // Проверяем активность аккаунта
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Ваш аккаунт деактивирован. Обратитесь в поддержку.'
      });
    }

    // Генерируем JWT токен
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Вход выполнен успешно!',
      token,
      user: {
        _id: user._id,
        phone: user.phone,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Ошибка входа:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при входе'
    });
  }
};

// ================================
// ПОЛУЧЕНИЕ ТЕКУЩЕГО ПОЛЬЗОВАТЕЛЯ
// GET /api/auth/me
// ================================
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('favorites', 'title price city images status');

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Ошибка получения профиля:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера'
    });
  }
};

module.exports = { register, login, getMe };
