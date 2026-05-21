/**
 * utils/seeder.js
 * Наполнение БД тестовыми данными
 * Запуск: npm run seed
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const https = require('https');
const path = require('path');

dotenv.config();

const User = require('../models/User');
const Ad = require('../models/Ad');
const Conversation = require('../models/Message');

// ================================
// ТЕСТОВЫЕ ПОЛЬЗОВАТЕЛИ
// ================================
const testUsers = [
  {
    phone: '+77001112233',
    name: 'Алибек Джаксыбеков',
    password: 'password123',
    role: 'user'
  },
  {
    phone: '+77002223344',
    name: 'Айгерим Сейткали',
    password: 'password123',
    role: 'user'
  },
  {
    phone: '+77003334455',
    name: 'Нурлан Ахметов',
    password: 'password123',
    role: 'user'
  },
  {
    phone: '+77004445566',
    name: 'Дана Сериккали',
    password: 'password123',
    role: 'admin'
  },
  {
    phone: '+77005556677',
    name: 'Руслан Беков',
    password: 'password123',
    role: 'user'
  }
];

// ================================
// ТЕСТОВЫЕ ОБЪЯВЛЕНИЯ
// ================================
const getTestAds = (userIds) => [
  {
    title: 'BMW 5 Series 2020 г.',
    brand: 'BMW',
    model: '5 Series',
    year: 2020,
    generation: 'G30',
    bodyType: 'Седан',
    engineVolume: 2.0,
    mileage: 68000,
    transmission: 'Автомат',
    driveType: 'Задний',
    steeringWheel: 'Левый',
    fuelType: 'Бензин',
    color: 'Черный',
    price: 22000000,
    currency: 'KZT',
    city: 'Алматы',
    description: 'BMW 530i в премиальной комплектации. Кожаный салон, панорамный люк. Техническое состояние отличное.',
    images: [
      'uploads/BMW.png',
      'uploads/bmw1.png',
      'uploads/bmw2.png',
      'uploads/bmw3.png',
      'uploads/bmw4.png',
      'uploads/bmw5.png'
    ],
    modifications: ['кастомные диски', 'спортивный выхлоп', 'премиальная комплектация'],
    views: 412, phoneViews: 103, favoritesCount: 38, avgMarketPrice: 21500000, owner: userIds[0], reviews: []
  },
  {
    title: 'Audi A6 2021 г.',
    brand: 'Audi',
    model: 'A6',
    year: 2021,
    generation: 'C8',
    bodyType: 'Седан',
    engineVolume: 2.0,
    mileage: 45000,
    transmission: 'Автомат',
    driveType: 'Полный',
    steeringWheel: 'Левый',
    fuelType: 'Бензин',
    color: 'Серый',
    price: 26500000,
    currency: 'KZT',
    city: 'Астана',
    description: 'Audi A6 Quattro. Virtual Cockpit, пневмоподвеска, массаж всех сидений.',
    images: [
      'uploads/AUDI.png',
      'uploads/audi1.png',
      'uploads/audi2.png',
      'uploads/audi3.png',
      'uploads/audi4.png'
    ],
    modifications: ['камеры 360', 'кожаный салон', 'LED оптика'],
    views: 310, phoneViews: 82, favoritesCount: 33, avgMarketPrice: 25800000, owner: userIds[1], reviews: []
  },
  {
    title: 'Mercedes-Benz E-Class 2019 г.',
    brand: 'Mercedes',
    model: 'E-Class',
    year: 2019,
    generation: 'W213',
    bodyType: 'Седан',
    engineVolume: 2.0,
    mileage: 85000,
    transmission: 'Автомат',
    driveType: 'Задний',
    steeringWheel: 'Левый',
    fuelType: 'Бензин',
    color: 'Серебристый',
    price: 24500000,
    currency: 'KZT',
    city: 'Алматы',
    description: 'Mercedes E200 в отличном состоянии. Массаж передних сидений, MBUX мультимедиа.',
    images: [
      'uploads/MB.png',
      'uploads/mb1.png',
      'uploads/mb2.png',
      'uploads/mb3.png',
      'uploads/mb4.png',
      'uploads/mb5.png'
    ],
    views: 287, phoneViews: 76, favoritesCount: 29, avgMarketPrice: 23800000, owner: userIds[2], reviews: []
  },
  {
    title: 'Lexus GS 350 2011 г.',
    brand: 'Lexus',
    model: 'GS 350',
    year: 2011,
    generation: 'S190',
    bodyType: 'Седан',
    engineVolume: 3.5,
    mileage: 39000,
    transmission: 'Автомат',
    driveType: 'Задний',
    steeringWheel: 'Левый',
    fuelType: 'Бензин',
    color: 'Черный',
    price: 9500000,
    currency: 'KZT',
    city: 'Алматы',
    description: 'Lexus GS 350 в отличном состоянии. Салон черная кожа.',
    images: [
      'uploads/LEXUS.png',
      'uploads/lexs1.png',
      'uploads/lexs2.png',
      'uploads/lexs3.png',
      'uploads/lexs4.png',
      'uploads/lexs5.png',
    ],
    views: 398, phoneViews: 97, favoritesCount: 45, avgMarketPrice: 28000000, owner: userIds[3], reviews: []
  },
  {
    title: 'Porsche 911 2022 г.',
    brand: 'Porsche',
    model: '911',
    year: 2022,
    generation: '992',
    bodyType: 'Купе',
    engineVolume: 3.0,
    mileage: 15000,
    transmission: 'Робот',
    driveType: 'Задний',
    steeringWheel: 'Левый',
    fuelType: 'Бензин',
    color: 'Красный',
    price: 65000000,
    currency: 'KZT',
    city: 'Алматы',
    description: 'Porsche 911 Carrera S. Состояние нового автомобиля, спорт-выхлоп.',
    images: [
      'uploads/gt3rs.png',
      'uploads/gt3rs1.png',
      'uploads/gt3rs2.png',
      'uploads/gt3rs3.png',
      'uploads/gt3rs4.png'
    ],
    modifications: ['stage tuning', 'спортивный выхлоп', 'кастомные диски', 'обвес', 'тюнинг'],
    views: 890, phoneViews: 210, favoritesCount: 120, avgMarketPrice: 64000000, owner: userIds[4], reviews: []
  },
  {
    title: 'Toyota Camry 70 2021 г.',
    brand: 'Toyota',
    model: 'Camry',
    year: 2021,
    generation: 'XV70',
    bodyType: 'Седан',
    engineVolume: 2.5,
    mileage: 45000,
    transmission: 'Автомат',
    driveType: 'Передний',
    steeringWheel: 'Левый',
    fuelType: 'Бензин',
    color: 'Белый',
    price: 15500000,
    currency: 'KZT',
    city: 'Алматы',
    description: 'Отличное состояние, один хозяин. Полный сервисный мануал.',
    images: [
      'uploads/CAMRY.png',
      'uploads/camry1.png',
      'uploads/camry2.png',
      'uploads/camry3.png',
      'uploads/camry4.png'
    ],
    views: 342, phoneViews: 87, favoritesCount: 23, avgMarketPrice: 14800000, owner: userIds[0], reviews: []
  },
  {
    title: 'Nissan X-Trail 2022 г.',
    brand: 'Nissan',
    model: 'X-Trail',
    year: 2022,
    generation: 'T32',
    bodyType: 'Кроссовер',
    engineVolume: 2.5,
    mileage: 22000,
    transmission: 'Вариатор',
    driveType: 'Полный',
    steeringWheel: 'Левый',
    fuelType: 'Бензин',
    color: 'Серый',
    price: 14800000,
    currency: 'KZT',
    city: 'Шымкент',
    description: 'Nissan X-Trail 4WD в хорошем состоянии. 7-местный салон, ProPilot.',
    images: [
      'uploads/XTRAIL.png',
      'uploads/xtrail1.png',
      'uploads/xtrail2.png',
      'uploads/xtrail3.png',
      'uploads/xtrail4.png'
    ],
    views: 167, phoneViews: 44, favoritesCount: 15, avgMarketPrice: 14500000, owner: userIds[1], reviews: []
  },
  {
    title: 'BMW M5  2016 г.',
    brand: 'BMW',
    model: 'M5',
    year: 2016,
    generation: 'F10',
    bodyType: 'Седан',
    engineVolume: 4.4,
    mileage: 61000,
    transmission: 'Робот',
    driveType: 'Задний',
    steeringWheel: 'Левый',
    fuelType: 'Бензин',
    color: 'Синий',
    price: 35000000,
    currency: 'KZT',
    city: 'Алматы',
    description: 'Продается автомобиль для настоящих ценителей лимитированных 1из/200 BMW продаю срочно !!',
    images: [
      'uploads/F10.png',
      'uploads/f10_1.png',
      'uploads/f10_2.png',
      'uploads/f10_3.png',
      'uploads/f10_4.png',
      'uploads/f10_5.png',
      'uploads/f10_6.png',
      'uploads/f10_7.png'
    ],
    views: 234, phoneViews: 58, favoritesCount: 21, avgMarketPrice: 34000000, owner: userIds[4], reviews: []
  },
    {
    title: 'Mercedes-Benz CLS AMG 63 AMG S 2017 г.',
    brand: 'Mercedes-Benz',
    model: 'CLS AMG 63 AMG S',
    year: 2017,
    generation: 'C218',
    bodyType: 'Купе',
    engineVolume: 5.5,
    mileage: 75000,
    transmission: 'Автомат',
    driveType: 'Задний',
    steeringWheel: 'Левый',
    fuelType: 'Бензин',
    color: 'Черный',
    price: 25000000,
    currency: 'KZT',
    city: 'Алматы',
    description: 'Mercedes-Benz CLS AMG 63 AMG S в отличном состоянии. Салон черная кожа.',
    images: [
      'uploads/CLS.png',
      'uploads/cls1.png',
      'uploads/cls2.png',
      'uploads/cls3.png',
      'uploads/cls4.png',
      'uploads/cls5.png',
      'uploads/cls6.png'
    ],
    views: 398, phoneViews: 97, favoritesCount: 45, avgMarketPrice: 28000000, owner: userIds[3], reviews: []
  },
];

// ================================
// ЗАПУСК СИДЕРА
// ================================
const seedDatabase = async () => {
  try {
    console.log('🔄 Подключение к MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB подключена');

    // Загрузка изображений отключена, чтобы не перезаписывать ваши локальные PNG файлы
    // require('../copy_my_images');

    // Очистка существующих данных
    console.log('🗑️  Очистка базы данных...');
    await User.deleteMany({});
    await Ad.deleteMany({});
    await Conversation.deleteMany({});

    // Создание пользователей
    console.log('👥 Создание тестовых пользователей...');
    const createdUsers = [];
    for (const userData of testUsers) {
      const user = await User.create(userData);
      createdUsers.push(user);
      console.log(`  ✓ Создан пользователь: ${user.name} (${user.phone})`);
    }

    // Создание объявлений
    console.log('🚗 Создание тестовых объявлений...');
    const userIds = createdUsers.map(u => u._id);
    const adsData = getTestAds(userIds);

    const createdAds = [];
    for (const adData of adsData) {
      const ad = await Ad.create(adData);
      createdAds.push(ad);
      console.log(`  ✓ Создано объявление: ${ad.title}`);
    }

    // Создание тестовых диалогов
    console.log('💬 Создание тестовых диалогов...');
    const ad1 = createdAds[0]; // Toyota от userIds[0]
    const ad2 = createdAds[1]; // Hyundai от userIds[1]
    
    await Conversation.create({
      ad: ad1._id,
      participants: [userIds[0], userIds[1]],
      messages: [
        { sender: userIds[1], text: 'Здравствуйте, машина еще продается?', isRead: true, createdAt: new Date(Date.now() - 3600000) },
        { sender: userIds[0], text: 'Добрый день! Да, актуально.', isRead: true, createdAt: new Date(Date.now() - 3500000) }
      ],
      lastMessage: 'Добрый день! Да, актуально.',
      lastMessageTime: new Date(Date.now() - 3500000)
    });

    await Conversation.create({
      ad: ad2._id,
      participants: [userIds[1], userIds[2]],
      messages: [
        { sender: userIds[2], text: 'Торг уместен?', isRead: true, createdAt: new Date(Date.now() - 86400000) },
        { sender: userIds[1], text: 'Минимальный у капота.', isRead: false, createdAt: new Date(Date.now() - 80000000) }
      ],
      lastMessage: 'Минимальный у капота.',
      lastMessageTime: new Date(Date.now() - 80000000)
    });

    console.log('\n🎉 База данных успешно заполнена!');
    console.log('📋 Тестовые аккаунты:');
    testUsers.forEach(u => {
      console.log(`  📱 ${u.phone} | Пароль: ${u.password} | Имя: ${u.name}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Ошибка сидера:', error);
    process.exit(1);
  }
};

seedDatabase();
