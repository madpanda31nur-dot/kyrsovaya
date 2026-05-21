const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: [true, 'Номер телефона обязателен'],
      unique: true,
      trim: true,
      match: [/^\+?[\d\s\-()]{10,15}$/, 'Неверный формат номера телефона']
    },
    name: {
      type: String,
      required: [true, 'Имя обязательно'],
      trim: true,
      minlength: [2, 'Имя должно содержать минимум 2 символа'],
      maxlength: [50, 'Имя не должно превышать 50 символов']
    },
    password: {
      type: String,
      required: [true, 'Пароль обязателен'],
      minlength: [6, 'Пароль должен содержать минимум 6 символов'],
      select: false // Не возвращать пароль при запросах по умолчанию
    },
    avatar: {
      type: String,
      default: null
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    },
    favorites: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ad'
    }],
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true // createdAt и updatedAt
  }
);

// ================================
// MIDDLEWARE: Хэширование пароля перед сохранением
// ================================
userSchema.pre('save', async function (next) {
  // Хэшируем только если пароль изменился
  if (!this.isModified('password')) return next();
  
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ================================
// МЕТОД: Проверка пароля
// ================================
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// ================================
// МЕТОД: Преобразование в JSON (убираем пароль)
// ================================
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  return user;
};

module.exports = mongoose.model('User', userSchema);
