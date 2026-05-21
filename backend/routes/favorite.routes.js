/**
 * routes/favorite.routes.js
 * Маршруты избранного
 */

const express = require('express');
const router = express.Router();
const {
  getFavorites, addToFavorites, removeFromFavorites, checkFavorite
} = require('../controllers/favorite.controller');
const { protect } = require('../middleware/auth.middleware');

// Все роуты избранного требуют авторизации
router.use(protect);

// GET /api/favorites - Получить все избранные
router.get('/', getFavorites);

// GET /api/favorites/check/:adId - Проверить, в избранном ли
router.get('/check/:adId', checkFavorite);

// POST /api/favorites/:adId - Добавить в избранное
router.post('/:adId', addToFavorites);

// DELETE /api/favorites/:adId - Удалить из избранного
router.delete('/:adId', removeFromFavorites);

module.exports = router;
