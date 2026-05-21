/**
 * server.js - Главный файл сервера
 * Платформа продажи автомобилей Kolesa.kz
 */

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const cron = require('node-cron');

// Загрузка переменных окружения
dotenv.config();

// Импорт роутов
const authRoutes = require('./routes/auth.routes');
const adRoutes = require('./routes/ad.routes');
const favoriteRoutes = require('./routes/favorite.routes');
const messageRoutes = require('./routes/message.routes');
const userRoutes = require('./routes/user.routes');

// Импорт контроллера для архивирования
const { archiveOldAds } = require('./controllers/ad.controller');


const app = express();

// ================================
// MIDDLEWARE
// ================================
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Статические файлы для загруженных изображений
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ================================
// РОУТЫ
// ================================
app.use('/api/auth', authRoutes);
app.use('/api/ads', adRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/users', userRoutes);

// Проверка работоспособности сервера
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Kolesa API работает!' });
});

// ================================
// CRON JOB - Автоматическое архивирование
// Запускается каждый день в 00:00
// Объявления старше 20-25 дней переходят в архив
// ================================
cron.schedule('0 0 * * *', async () => {
  console.log('[CRON] Запуск автоматического архивирования объявлений...');
  await archiveOldAds();
  console.log('[CRON] Архивирование завершено.');
});

// ================================
// ПОДКЛЮЧЕНИЕ К MONGODB
// ================================
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB подключена успешно');
    app.listen(process.env.PORT || 5000, () => {
      console.log(`🚀 Сервер запущен на порту ${process.env.PORT || 5000}`);
    });
  })
  .catch((err) => {
    console.error('❌ Ошибка подключения к MongoDB:', err.message);
    process.exit(1);
  });

// Обработка необработанных ошибок
process.on('unhandledRejection', (err) => {
  console.error('Необработанное отклонение промиса:', err);
});
