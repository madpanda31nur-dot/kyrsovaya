/**
 * controllers/ad.controller.js
 * CRUD операции для объявлений автомобилей
 * Включает архивирование, поиск, фильтрацию, сортировку
 */

const Ad = require('../models/Ad');
const User = require('../models/User');
const path = require('path');
const fs = require('fs');
const { analyzePrice } = require('../services/priceAnalyzer');

// ================================
// ПОЛУЧИТЬ ВСЕ ОБЪЯВЛЕНИЯ (с фильтрацией, поиском, сортировкой)
// GET /api/ads
// ================================
const getAds = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      search = '',
      brand = '',
      model = '',
      city = '',
      minPrice = '',
      maxPrice = '',
      bodyType = '',
      transmission = '',
      driveType = '',
      minYear = '',
      maxYear = '',
      minMileage = '',
      maxMileage = '',
      sort = '-createdAt',
      status = 'active'
    } = req.query;

    // Строим запрос фильтрации
    const query = { status };

    // Полнотекстовый поиск
    if (search) {
      query.$text = { $search: search };
    }

    // Фильтры
    if (brand) query.brand = { $regex: brand, $options: 'i' };
    if (model) query.model = { $regex: model, $options: 'i' };
    if (city) query.city = { $regex: city, $options: 'i' };
    if (bodyType) query.bodyType = bodyType;
    if (transmission) query.transmission = transmission;
    if (driveType) query.driveType = driveType;

    // Диапазон цен
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Диапазон годов
    if (minYear || maxYear) {
      query.year = {};
      if (minYear) query.year.$gte = Number(minYear);
      if (maxYear) query.year.$lte = Number(maxYear);
    }

    // Диапазон пробега
    if (minMileage || maxMileage) {
      query.mileage = {};
      if (minMileage) query.mileage.$gte = Number(minMileage);
      if (maxMileage) query.mileage.$lte = Number(maxMileage);
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Выполняем запрос с пагинацией
    const [ads, total] = await Promise.all([
      Ad.find(query)
        .populate('owner', 'name phone')
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Ad.countDocuments(query)
    ]);

    res.json({
      success: true,
      ads,
      pagination: {
        current: pageNum,
        pages: Math.ceil(total / limitNum),
        total,
        limit: limitNum
      }
    });
  } catch (error) {
    console.error('Ошибка получения объявлений:', error);
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
};

// ================================
// ПОЛУЧИТЬ ОДНО ОБЪЯВЛЕНИЕ ПО ID
// GET /api/ads/:id
// ================================
const getAdById = async (req, res) => {
  try {
    const ad = await Ad.findById(req.params.id)
      .populate('owner', 'name phone createdAt');

    if (!ad) {
      return res.status(404).json({
        success: false,
        message: 'Объявление не найдено'
      });
    }

    // Увеличиваем счетчик просмотров
    await Ad.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });

    res.json({ success: true, ad });
  } catch (error) {
    console.error('Ошибка получения объявления:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Объявление не найдено' });
    }
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
};

// ================================
// СОЗДАТЬ ОБЪЯВЛЕНИЕ
// POST /api/ads
// ================================
const createAd = async (req, res) => {
  try {
    const {
      title, brand, model, year, generation, bodyType,
      engineVolume, mileage, transmission, driveType,
      steeringWheel, fuelType, color, price, currency,
      city, description
    } = req.body;
    
    // Парсинг массива modifications (в FormData может приходить как строка или несколько значений)
    let modifications = [];
    if (req.body.modifications) {
      if (Array.isArray(req.body.modifications)) {
        modifications = req.body.modifications;
      } else {
        modifications = [req.body.modifications];
      }
    }

    // Проверяем обязательные поля
    if (!title || !brand || !model || !year || !bodyType ||
        !engineVolume || !mileage || !transmission || !driveType ||
        !price || !city) {
      return res.status(400).json({
        success: false,
        message: 'Заполните все обязательные поля'
      });
    }

    // Обрабатываем загруженные изображения
    const images = req.files
      ? req.files.map(file => `/uploads/${file.filename}`)
      : [];

    // Получаем умную аналитику цен
    const priceAnalytics = await analyzePrice({
      brand, model, year, engineVolume, mileage, modifications
    });

    // Создаем объявление
    const ad = await Ad.create({
      title, brand, model,
      year: Number(year),
      generation, bodyType,
      engineVolume: Number(engineVolume),
      mileage: Number(mileage),
      transmission, driveType,
      steeringWheel: steeringWheel || 'Левый',
      fuelType: fuelType || 'Бензин',
      color, price: Number(price),
      currency: currency || 'KZT',
      city, description,
      images,
      modifications,
      averageMarketPrice: priceAnalytics.averageMarketPrice,
      estimatedPrice: priceAnalytics.estimatedPrice,
      modificationPrice: priceAnalytics.modificationPrice,
      tuningPrice: priceAnalytics.tuningPrice,
      owner: req.user._id
    });

    const populatedAd = await Ad.findById(ad._id)
      .populate('owner', 'name phone');

    res.status(201).json({
      success: true,
      message: 'Объявление успешно создано!',
      ad: populatedAd
    });
  } catch (error) {
    console.error('Ошибка создания объявления:', error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
};

// ================================
// ОБНОВИТЬ ОБЪЯВЛЕНИЕ
// PUT /api/ads/:id
// ================================
const updateAd = async (req, res) => {
  try {
    const ad = await Ad.findById(req.params.id);

    if (!ad) {
      return res.status(404).json({ success: false, message: 'Объявление не найдено' });
    }

    // Проверяем, что пользователь - владелец или admin
    if (ad.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Нет прав для редактирования этого объявления'
      });
    }

    // Обновляем изображения если загружены новые
    let images = ad.images;
    if (req.files && req.files.length > 0) {
      images = req.files.map(file => `/uploads/${file.filename}`);
    }

    // Обновляем аналитику цен
    let modifications = ad.modifications;
    if (req.body.modifications !== undefined) {
      modifications = Array.isArray(req.body.modifications) ? req.body.modifications : [req.body.modifications];
    }
    
    const priceAnalytics = await analyzePrice({
      brand: req.body.brand || ad.brand,
      model: req.body.model || ad.model,
      year: req.body.year || ad.year,
      engineVolume: req.body.engineVolume || ad.engineVolume,
      mileage: req.body.mileage || ad.mileage,
      modifications: modifications
    });

    const updatedAd = await Ad.findByIdAndUpdate(
      req.params.id,
      { 
        ...req.body, 
        images,
        modifications,
        averageMarketPrice: priceAnalytics.averageMarketPrice,
        estimatedPrice: priceAnalytics.estimatedPrice,
        modificationPrice: priceAnalytics.modificationPrice,
        tuningPrice: priceAnalytics.tuningPrice
      },
      { new: true, runValidators: true }
    ).populate('owner', 'name phone');

    res.json({
      success: true,
      message: 'Объявление обновлено!',
      ad: updatedAd
    });
  } catch (error) {
    console.error('Ошибка обновления объявления:', error);
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
};

// ================================
// УДАЛИТЬ ОБЪЯВЛЕНИЕ НАВСЕГДА
// DELETE /api/ads/:id
// ================================
const deleteAd = async (req, res) => {
  try {
    const ad = await Ad.findById(req.params.id);

    if (!ad) {
      return res.status(404).json({ success: false, message: 'Объявление не найдено' });
    }

    // Проверяем права
    if (ad.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Нет прав для удаления этого объявления'
      });
    }

    // Удаляем файлы изображений
    ad.images.forEach(imgPath => {
      const fullPath = path.join(__dirname, '..', imgPath);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    });

    await Ad.findByIdAndDelete(req.params.id);

    // Удаляем из избранного у всех пользователей
    await User.updateMany(
      { favorites: req.params.id },
      { $pull: { favorites: req.params.id } }
    );

    res.json({
      success: true,
      message: 'Объявление удалено навсегда'
    });
  } catch (error) {
    console.error('Ошибка удаления объявления:', error);
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
};

// ================================
// АРХИВИРОВАТЬ ОБЪЯВЛЕНИЕ
// PATCH /api/ads/:id/archive
// ================================
const archiveAd = async (req, res) => {
  try {
    const ad = await Ad.findById(req.params.id);
    if (!ad) {
      return res.status(404).json({ success: false, message: 'Объявление не найдено' });
    }

    if (ad.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Нет прав' });
    }

    ad.status = 'archived';
    ad.manuallyArchived = true;
    await ad.save();

    res.json({ success: true, message: 'Объявление архивировано', ad });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
};

// ================================
// ВОССТАНОВИТЬ ИЗ АРХИВА
// PATCH /api/ads/:id/restore
// ================================
const restoreAd = async (req, res) => {
  try {
    const ad = await Ad.findById(req.params.id);
    if (!ad) {
      return res.status(404).json({ success: false, message: 'Объявление не найдено' });
    }

    if (ad.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Нет прав' });
    }

    // Сбрасываем дату архивирования - начинаем заново на 22 дня
    const newArchiveDate = new Date();
    newArchiveDate.setDate(newArchiveDate.getDate() + 22);

    ad.status = 'active';
    ad.manuallyArchived = false;
    ad.archiveDate = newArchiveDate;
    await ad.save();

    res.json({ success: true, message: 'Объявление восстановлено!', ad });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
};

// ================================
// ПОКАЗАТЬ НОМЕР ТЕЛЕФОНА (счетчик просмотров телефона)
// PATCH /api/ads/:id/phone-view
// ================================
const incrementPhoneView = async (req, res) => {
  try {
    const ad = await Ad.findByIdAndUpdate(
      req.params.id,
      { $inc: { phoneViews: 1 } },
      { new: true }
    );
    if (!ad) {
      return res.status(404).json({ success: false, message: 'Объявление не найдено' });
    }
    res.json({ success: true, phoneViews: ad.phoneViews });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
};

// ================================
// МОИ ОБЪЯВЛЕНИЯ
// GET /api/ads/my
// ================================
const getMyAds = async (req, res) => {
  try {
    const { status = 'all' } = req.query;
    
    const query = { owner: req.user._id };
    if (status !== 'all') {
      query.status = status;
    }

    const ads = await Ad.find(query)
      .sort('-createdAt')
      .lean();

    res.json({ success: true, ads });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
};

// ================================
// CRON: Автоматическое архивирование старых объявлений
// Запускается ежедневно сервером
// ================================
const archiveOldAds = async () => {
  try {
    const now = new Date();
    
    // Архивируем все активные объявления у которых прошла дата архивирования
    const result = await Ad.updateMany(
      {
        status: 'active',
        archiveDate: { $lte: now },
        manuallyArchived: false
      },
      { $set: { status: 'archived' } }
    );

    console.log(`[CRON] Архивировано объявлений: ${result.modifiedCount}`);
    return result;
  } catch (error) {
    console.error('[CRON] Ошибка при архивировании:', error);
  }
};

// ================================
// ПОЛУЧИТЬ АНАЛИТИКУ ПО ОБЪЯВЛЕНИЮ
// GET /api/ads/:id/analytics
// ================================
const getAdAnalytics = async (req, res) => {
  try {
    const ad = await Ad.findById(req.params.id);
    if (!ad) {
      return res.status(404).json({ success: false, message: 'Объявление не найдено' });
    }

    const priceAnalytics = await analyzePrice({
      brand: ad.brand,
      model: ad.model,
      year: ad.year,
      engineVolume: ad.engineVolume,
      mileage: ad.mileage,
      modifications: ad.modifications
    });

    res.json({ success: true, analytics: priceAnalytics });
  } catch (error) {
    console.error('Ошибка аналитики:', error);
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
};

module.exports = {
  getAds,
  getAdById,
  createAd,
  updateAd,
  deleteAd,
  archiveAd,
  restoreAd,
  incrementPhoneView,
  getMyAds,
  archiveOldAds,
  getAdAnalytics
};
