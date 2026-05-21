/**
 * models/Ad.js - Модель объявления о продаже автомобиля
 * Содержит все характеристики автомобиля
 */

const mongoose = require('mongoose');

const adSchema = new mongoose.Schema(
  {
    // ================================
    // ОСНОВНАЯ ИНФОРМАЦИЯ
    // ================================
    title: {
      type: String,
      required: [true, 'Название обязательно'],
      trim: true,
      maxlength: [100, 'Название не должно превышать 100 символов']
    },
    brand: {
      type: String,
      required: [true, 'Марка автомобиля обязательна'],
      trim: true
    },
    model: {
      type: String,
      required: [true, 'Модель автомобиля обязательна'],
      trim: true
    },
    year: {
      type: Number,
      required: [true, 'Год выпуска обязателен'],
      min: [1900, 'Неверный год выпуска'],
      max: [new Date().getFullYear() + 1, 'Неверный год выпуска']
    },
    // ================================
    // ТЕХНИЧЕСКИЕ ХАРАКТЕРИСТИКИ
    // ================================
    generation: {
      type: String,
      trim: true,
      default: ''
    },
    bodyType: {
      type: String,
      enum: ['Седан', 'Хэтчбек', 'Универсал', 'Кроссовер', 'Внедорожник', 
             'Минивэн', 'Пикап', 'Купе', 'Кабриолет', 'Фургон', 'Лимузин'],
      required: [true, 'Тип кузова обязателен']
    },
    engineVolume: {
      type: Number,
      required: [true, 'Объем двигателя обязателен'],
      min: [0.1, 'Минимальный объем двигателя 0.1 л']
    },
    mileage: {
      type: Number,
      required: [true, 'Пробег обязателен'],
      min: [0, 'Пробег не может быть отрицательным']
    },
    transmission: {
      type: String,
      enum: ['Автомат', 'Механика', 'Робот', 'Вариатор'],
      required: [true, 'Тип коробки передач обязателен']
    },
    driveType: {
      type: String,
      enum: ['Передний', 'Задний', 'Полный'],
      required: [true, 'Тип привода обязателен']
    },
    steeringWheel: {
      type: String,
      enum: ['Левый', 'Правый'],
      default: 'Левый'
    },
    fuelType: {
      type: String,
      enum: ['Бензин', 'Дизель', 'Газ', 'Гибрид', 'Электро'],
      default: 'Бензин'
    },
    color: {
      type: String,
      default: ''
    },
    // ================================
    // ЦЕНА И МЕСТОПОЛОЖЕНИЕ
    // ================================
    price: {
      type: Number,
      required: [true, 'Цена обязательна'],
      min: [0, 'Цена не может быть отрицательной']
    },
    currency: {
      type: String,
      enum: ['KZT', 'USD'],
      default: 'KZT'
    },
    city: {
      type: String,
      required: [true, 'Город обязателен'],
      trim: true
    },
    // Средняя рыночная цена (для сравнения)
    avgMarketPrice: {
      type: Number,
      default: null
    },
    estimatedPrice: {
      type: Number,
      default: null
    },
    tuningPrice: {
      type: Number,
      default: 0
    },
    modificationPrice: {
      type: Number,
      default: 0
    },
    modifications: [{
      type: String
    }],
    // ================================
    // ОПИСАНИЕ И ФОТО
    // ================================
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Описание не должно превышать 2000 символов'],
      default: ''
    },
    // Массив путей к фотографиям
    images: [{
      type: String
    }],
    // ================================
    // СТАТИСТИКА
    // ================================
    views: {
      type: Number,
      default: 0
    },
    phoneViews: {
      type: Number,
      default: 0
    },
    favoritesCount: {
      type: Number,
      default: 0
    },
    // ================================
    // ВЛАДЕЛЕЦ И СТАТУС
    // ================================
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    status: {
      type: String,
      enum: ['active', 'archived', 'sold', 'pending'],
      default: 'active'
    },
    // Дата автоматического архивирования
    archiveDate: {
      type: Date,
      default: null
    },
    // Флаг ручного архивирования
    manuallyArchived: {
      type: Boolean,
      default: false
    },
    // Рейтинг и отзывы
    reviews: [
      {
        rating: { type: Number, min: 1, max: 5 },
        comment: { type: String },
        author: { type: String },
        date: { type: Date, default: Date.now }
      }
    ]
  },
  {
    timestamps: true
  }
);

// ================================
// ИНДЕКСЫ для быстрого поиска
// ================================
adSchema.index({ brand: 1, model: 1 });
adSchema.index({ city: 1 });
adSchema.index({ price: 1 });
adSchema.index({ status: 1 });
adSchema.index({ owner: 1 });
adSchema.index({ createdAt: -1 });
adSchema.index({ title: 'text', description: 'text', brand: 'text', model: 'text' });

// ================================
// MIDDLEWARE: Устанавливаем дату архивирования
// ================================
adSchema.pre('save', function (next) {
  // Устанавливаем дату архивирования через 22 дня после создания
  if (this.isNew) {
    const archiveDate = new Date();
    archiveDate.setDate(archiveDate.getDate() + 22);
    this.archiveDate = archiveDate;
  }
  next();
});

module.exports = mongoose.model('Ad', adSchema);
