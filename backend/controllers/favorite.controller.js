/**
 * controllers/favorite.controller.js
 * Управление избранными объявлениями
 */

const User = require('../models/User');
const Ad = require('../models/Ad');

// ================================
// ПОЛУЧИТЬ ИЗБРАННЫЕ ОБЪЯВЛЕНИЯ ПОЛЬЗОВАТЕЛЯ
// GET /api/favorites
// ================================
const getFavorites = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: 'favorites',
        populate: { path: 'owner', select: 'name phone' }
      });

    res.json({
      success: true,
      favorites: user.favorites || [],
      count: user.favorites ? user.favorites.length : 0
    });
  } catch (error) {
    console.error('Ошибка получения избранного:', error);
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
};

// ================================
// ДОБАВИТЬ В ИЗБРАННОЕ
// POST /api/favorites/:adId
// ================================
const addToFavorites = async (req, res) => {
  try {
    const { adId } = req.params;

    // Проверяем существование объявления
    const ad = await Ad.findById(adId);
    if (!ad) {
      return res.status(404).json({ success: false, message: 'Объявление не найдено' });
    }

    const user = await User.findById(req.user._id);

    // Проверяем, не добавлено ли уже
    if (user.favorites.includes(adId)) {
      return res.status(400).json({
        success: false,
        message: 'Объявление уже в избранном'
      });
    }

    // Добавляем в избранное
    user.favorites.push(adId);
    await user.save();

    // Увеличиваем счетчик избранного в объявлении
    await Ad.findByIdAndUpdate(adId, { $inc: { favoritesCount: 1 } });

    res.json({
      success: true,
      message: 'Добавлено в избранное!',
      favoritesCount: user.favorites.length
    });
  } catch (error) {
    console.error('Ошибка добавления в избранное:', error);
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
};

// ================================
// УДАЛИТЬ ИЗ ИЗБРАННОГО
// DELETE /api/favorites/:adId
// ================================
const removeFromFavorites = async (req, res) => {
  try {
    const { adId } = req.params;

    const user = await User.findById(req.user._id);

    // Проверяем, есть ли в избранном
    if (!user.favorites.includes(adId)) {
      return res.status(400).json({
        success: false,
        message: 'Объявление не найдено в избранном'
      });
    }

    // Удаляем из избранного
    user.favorites = user.favorites.filter(
      id => id.toString() !== adId.toString()
    );
    await user.save();

    // Уменьшаем счетчик избранного
    await Ad.findByIdAndUpdate(adId, { $inc: { favoritesCount: -1 } });

    res.json({
      success: true,
      message: 'Удалено из избранного',
      favoritesCount: user.favorites.length
    });
  } catch (error) {
    console.error('Ошибка удаления из избранного:', error);
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
};

// ================================
// ПРОВЕРИТЬ, В ИЗБРАННОМ ЛИ ОБЪЯВЛЕНИЕ
// GET /api/favorites/check/:adId
// ================================
const checkFavorite = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const isFavorite = user.favorites.includes(req.params.adId);
    res.json({ success: true, isFavorite });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
};

module.exports = { getFavorites, addToFavorites, removeFromFavorites, checkFavorite };
