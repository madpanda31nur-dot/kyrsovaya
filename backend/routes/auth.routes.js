/**
 * routes/auth.routes.js
 * Маршруты авторизации
 */

const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');

// POST /api/auth/register - Регистрация
router.post('/register', register);

// POST /api/auth/login - Вход
router.post('/login', login);

// GET /api/auth/me - Получить текущего пользователя (защищенный роут)
router.get('/me', protect, getMe);

module.exports = router;
