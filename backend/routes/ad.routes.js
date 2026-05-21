/**
 * routes/ad.routes.js
 * Маршруты объявлений автомобилей
 */

const express = require('express');
const router = express.Router();
const {
  getAds, getAdById, createAd, updateAd, deleteAd,
  archiveAd, restoreAd, incrementPhoneView, getMyAds, getAdAnalytics
} = require('../controllers/ad.controller');
const { protect, optionalAuth } = require('../middleware/auth.middleware');
const { upload, handleUploadError } = require('../middleware/upload.middleware');

// GET /api/ads - Получить все объявления (с фильтрами и пагинацией)
router.get('/', optionalAuth, getAds);

// GET /api/ads/my - Мои объявления (защищенный)
router.get('/my', protect, getMyAds);

// GET /api/ads/:id - Получить одно объявление
router.get('/:id', optionalAuth, getAdById);

// POST /api/ads - Создать объявление (с загрузкой фото)
router.post(
  '/',
  protect,
  upload.array('images', 10),
  handleUploadError,
  createAd
);

// PUT /api/ads/:id - Обновить объявление
router.put(
  '/:id',
  protect,
  upload.array('images', 10),
  handleUploadError,
  updateAd
);

// DELETE /api/ads/:id - Удалить объявление
router.delete('/:id', protect, deleteAd);

// PATCH /api/ads/:id/archive - Архивировать
router.patch('/:id/archive', protect, archiveAd);

// PATCH /api/ads/:id/restore - Восстановить из архива
router.patch('/:id/restore', protect, restoreAd);

// PATCH /api/ads/:id/phone-view - Увеличить счетчик просмотров телефона
router.patch('/:id/phone-view', incrementPhoneView);

// GET /api/ads/:id/analytics - Умная аналитика цен
router.get('/:id/analytics', optionalAuth, getAdAnalytics);

module.exports = router;
