/**
 * routes/message.routes.js
 * Маршруты чата/сообщений
 */

const express = require('express');
const router = express.Router();
const {
  getConversations, getMessages, sendMessage, replyToConversation
} = require('../controllers/message.controller');
const { protect } = require('../middleware/auth.middleware');

// Все роуты сообщений требуют авторизации
router.use(protect);

// GET /api/messages/conversations - Все диалоги пользователя
router.get('/conversations', getConversations);

// GET /api/messages/conversations/:id - Сообщения в диалоге
router.get('/conversations/:conversationId', getMessages);

// POST /api/messages/conversations - Начать диалог / отправить сообщение
router.post('/conversations', sendMessage);

// POST /api/messages/conversations/:id/reply - Ответить в диалоге
router.post('/conversations/:conversationId/reply', replyToConversation);

module.exports = router;
