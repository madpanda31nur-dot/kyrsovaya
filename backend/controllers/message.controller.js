/**
 * controllers/message.controller.js
 * Чат между продавцом и покупателем
 */

const Conversation = require('../models/Message');
const Ad = require('../models/Ad');

// ================================
// ПОЛУЧИТЬ ВСЕ ДИАЛОГИ ПОЛЬЗОВАТЕЛЯ
// GET /api/messages/conversations
// ================================
const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user._id
    })
      .populate('participants', 'name phone')
      .populate('ad', 'title price images brand model city')
      .sort('-lastMessageTime')
      .lean();

    res.json({ success: true, conversations });
  } catch (error) {
    console.error('Ошибка получения диалогов:', error);
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
};

// ================================
// ПОЛУЧИТЬ СООБЩЕНИЯ В ДИАЛОГЕ
// GET /api/messages/conversations/:conversationId
// ================================
const getMessages = async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.conversationId)
      .populate('participants', 'name phone')
      .populate('ad', 'title price images brand model city')
      .populate('messages.sender', 'name phone');

    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Диалог не найден' });
    }

    // Проверяем, что пользователь - участник диалога
    const isParticipant = conversation.participants.some(
      p => p._id.toString() === req.user._id.toString()
    );
    if (!isParticipant) {
      return res.status(403).json({ success: false, message: 'Доступ запрещен' });
    }

    // Отмечаем сообщения как прочитанные
    await Conversation.findByIdAndUpdate(
      req.params.conversationId,
      {
        $set: {
          'messages.$[elem].isRead': true
        }
      },
      {
        arrayFilters: [
          {
            'elem.sender': { $ne: req.user._id },
            'elem.isRead': false
          }
        ]
      }
    );

    res.json({ success: true, conversation });
  } catch (error) {
    console.error('Ошибка получения сообщений:', error);
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
};

// ================================
// НАЧАТЬ ДИАЛОГ / ОТПРАВИТЬ СООБЩЕНИЕ
// POST /api/messages/conversations
// ================================
const sendMessage = async (req, res) => {
  try {
    const { adId, receiverId, text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Текст сообщения не может быть пустым'
      });
    }

    // Проверяем объявление
    const ad = await Ad.findById(adId);
    if (!ad) {
      return res.status(404).json({ success: false, message: 'Объявление не найдено' });
    }

    // Определяем получателя (если не указан - это владелец объявления)
    const otherUserId = receiverId || ad.owner.toString();

    // Нельзя писать самому себе
    if (otherUserId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Нельзя отправить сообщение самому себе'
      });
    }

    // Ищем или создаем диалог
    let conversation = await Conversation.findOne({
      ad: adId,
      participants: { $all: [req.user._id, otherUserId] }
    });

    if (!conversation) {
      conversation = await Conversation.create({
        ad: adId,
        participants: [req.user._id, otherUserId],
        messages: [],
        unreadCount: {}
      });
    }

    // Добавляем сообщение
    const newMessage = {
      sender: req.user._id,
      text: text.trim(),
      isRead: false
    };

    conversation.messages.push(newMessage);
    conversation.lastMessage = text.trim();
    conversation.lastMessageTime = new Date();
    await conversation.save();

    // Возвращаем обновленный диалог
    const updatedConversation = await Conversation.findById(conversation._id)
      .populate('participants', 'name phone')
      .populate('ad', 'title price images brand model city')
      .populate('messages.sender', 'name phone');

    res.status(201).json({
      success: true,
      conversation: updatedConversation,
      message: newMessage
    });
  } catch (error) {
    console.error('Ошибка отправки сообщения:', error);
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
};

// ================================
// ОТВЕТИТЬ В СУЩЕСТВУЮЩЕМ ДИАЛОГЕ
// POST /api/messages/conversations/:conversationId/reply
// ================================
const replyToConversation = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Текст сообщения не может быть пустым'
      });
    }

    const conversation = await Conversation.findById(req.params.conversationId);
    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Диалог не найден' });
    }

    // Проверяем участие пользователя
    const isParticipant = conversation.participants.some(
      p => p.toString() === req.user._id.toString()
    );
    if (!isParticipant) {
      return res.status(403).json({ success: false, message: 'Доступ запрещен' });
    }

    // Добавляем сообщение
    conversation.messages.push({
      sender: req.user._id,
      text: text.trim(),
      isRead: false
    });

    conversation.lastMessage = text.trim();
    conversation.lastMessageTime = new Date();
    await conversation.save();

    const updatedConversation = await Conversation.findById(conversation._id)
      .populate('participants', 'name phone')
      .populate('ad', 'title price images brand model city')
      .populate('messages.sender', 'name phone');

    res.json({ success: true, conversation: updatedConversation });
  } catch (error) {
    console.error('Ошибка ответа в диалоге:', error);
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
};

module.exports = { getConversations, getMessages, sendMessage, replyToConversation };
