import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const CreateAdPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  
  const [formData, setFormData] = useState({
    title: '', brand: '', model: '', year: '', generation: '',
    bodyType: 'Седан', engineVolume: '', mileage: '', 
    transmission: 'Автомат', driveType: 'Передний', 
    steeringWheel: 'Левый', fuelType: 'Бензин', 
    color: '', price: '', city: '', description: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    setImages(Array.from(e.target.files));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    Object.keys(formData).forEach(key => data.append(key, formData[key]));
    images.forEach(img => data.append('images', img));

    try {
      const res = await axios.post('/ads', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        toast.success('Объявление успешно создано!');
        navigate(`/ads/${res.data.ad._id}`);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Ошибка создания объявления');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-ad-page container">
      <div className="glass-panel form-container">
        <h2>Подать объявление</h2>
        <form onSubmit={handleSubmit} className="ad-form">
          <div className="form-grid">
            <div className="form-group">
              <label>Заголовок *</label>
              <input type="text" name="title" value={formData.title} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Марка *</label>
              <input type="text" name="brand" value={formData.brand} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Модель *</label>
              <input type="text" name="model" value={formData.model} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Год выпуска *</label>
              <input type="number" name="year" value={formData.year} onChange={handleChange} min="1900" max="2025" required />
            </div>
            <div className="form-group">
              <label>Цена (₸) *</label>
              <input type="number" name="price" value={formData.price} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Город *</label>
              <input type="text" name="city" value={formData.city} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Кузов *</label>
              <select name="bodyType" value={formData.bodyType} onChange={handleChange}>
                <option>Седан</option><option>Кроссовер</option><option>Внедорожник</option><option>Хэтчбек</option><option>Универсал</option>
              </select>
            </div>
            <div className="form-group">
              <label>КПП *</label>
              <select name="transmission" value={formData.transmission} onChange={handleChange}>
                <option>Автомат</option><option>Механика</option><option>Робот</option><option>Вариатор</option>
              </select>
            </div>
            <div className="form-group">
              <label>Объем двигателя (л) *</label>
              <input type="number" step="0.1" name="engineVolume" value={formData.engineVolume} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Пробег (км) *</label>
              <input type="number" name="mileage" value={formData.mileage} onChange={handleChange} required />
            </div>
          </div>
          
          <div className="form-group full-width">
            <label>Описание</label>
            <textarea name="description" value={formData.description} onChange={handleChange} rows="4"></textarea>
          </div>

          <div className="form-group full-width">
            <label>Фотографии (до 10 шт)</label>
            <input type="file" multiple accept="image/*" onChange={handleImageChange} className="file-input" />
          </div>

          <button type="submit" className="btn-primary submit-btn" disabled={loading}>
            {loading ? 'Создание...' : 'Опубликовать объявление'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateAdPage;
