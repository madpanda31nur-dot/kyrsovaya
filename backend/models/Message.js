/**
 * models/Message.js - Модель сообщений (чат между продавцом и покупателем)
 */

const mongoose = require('mongoose');

// Схема отдельного сообщения
const messageItemSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    text: {
      type: String,
      required: [true, 'Текст сообщения обязателен'],
      trim: true,
      maxlength: [1000, 'Сообщение не должно превышать 1000 символов']
    },
    isRead: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// Схема диалога (переписки)
const conversationSchema = new mongoose.Schema(
  {
    // Объявление, по которому идет переписка
    ad: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ad',
      required: true
    },
    // Участники диалога: продавец и покупатель
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
      }
    ],
    // Массив сообщений
    messages: [messageItemSchema],
    // Последнее сообщение (для отображения в списке диалогов)
    lastMessage: {
      type: String,
      default: ''
    },
    lastMessageTime: {
      type: Date,
      default: Date.now
    },
    // Количество непрочитанных сообщений для каждого участника
    unreadCount: {
      type: Map,
      of: Number,
      default: {}
    }
  },
  {
    timestamps: true
  }
);

// Индексы
conversationSchema.index({ participants: 1 });
conversationSchema.index({ ad: 1 });
conversationSchema.index({ lastMessageTime: -1 });

module.exports = mongoose.model('Conversation', conversationSchema);
