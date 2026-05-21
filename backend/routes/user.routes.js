/**
 * routes/user.routes.js
 * Маршруты профиля пользователя
 */

const express = require('express');
const router = express.Router();
const {
  getProfile, updateProfile, changePassword, getPublicProfile
} = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');
const { upload } = require('../middleware/upload.middleware');

// GET /api/users/profile - Мой профиль
router.get('/profile', protect, getProfile);

// PUT /api/users/profile - Обновить профиль
router.put('/profile', protect, upload.single('avatar'), updateProfile);

// PUT /api/users/change-password - Изменить пароль
router.put('/change-password', protect, changePassword);

// GET /api/users/:id - Публичный профиль
router.get('/:id', getPublicProfile);

module.exports = router;
