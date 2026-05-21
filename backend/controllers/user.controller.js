/**
 * controllers/user.controller.js
 * Управление профилем пользователя
 */

const User = require('../models/User');
const Ad = require('../models/Ad');

// ================================
// ПОЛУЧИТЬ ПРОФИЛЬ ПОЛЬЗОВАТЕЛЯ
// GET /api/users/profile
// ================================
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
};

// ================================
// ОБНОВИТЬ ПРОФИЛЬ
// PUT /api/users/profile
// ================================
const updateProfile = async (req, res) => {
  try {
    const { name } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (req.file) updates.avatar = `/uploads/${req.file.filename}`;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({ success: true, message: 'Профиль обновлен!', user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
};

// ================================
// ИЗМЕНИТЬ ПАРОЛЬ
// PUT /api/users/change-password
// ================================
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Введите текущий и новый пароль'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Новый пароль должен содержать минимум 6 символов'
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Неверный текущий пароль'
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: 'Пароль успешно изменен!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
};

// ================================
// ПОЛУЧИТЬ ПУБЛИЧНЫЙ ПРОФИЛЬ (для других пользователей)
// GET /api/users/:id
// ================================
const getPublicProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('name phone createdAt');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Пользователь не найден' });
    }

    const activeAds = await Ad.find({ owner: req.params.id, status: 'active' })
      .select('title price city images brand model year views')
      .sort('-createdAt')
      .limit(20);

    res.json({ success: true, user, ads: activeAds });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
};

module.exports = { getProfile, updateProfile, changePassword, getPublicProfile };
