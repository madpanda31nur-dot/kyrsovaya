import { useState, useEffect } from 'react';
import axios from 'axios';
import AdCard from '../components/AdCard';
import { Search, Filter, SlidersHorizontal } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

const HomePage = () => {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();
  
  // Параметры фильтров
  const [filters, setFilters] = useState({
    search: new URLSearchParams(location.search).get('search') || '',
    brand: '',
    city: '',
    minPrice: '',
    maxPrice: '',
    sort: '-createdAt'
  });

  const fetchAds = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.brand) params.append('brand', filters.brand);
      if (filters.city) params.append('city', filters.city);
      if (filters.minPrice) params.append('minPrice', filters.minPrice);
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
      if (filters.sort) params.append('sort', filters.sort);

      const { data } = await axios.get(`/ads?${params.toString()}`);
      if (data.success) {
        setAds(data.ads);
      }
    } catch (error) {
      console.error('Ошибка при загрузке объявлений:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const search = new URLSearchParams(location.search).get('search') || '';
    setFilters(prev => ({ ...prev, search }));
  }, [location.search]);

  useEffect(() => {
    fetchAds();
  }, [filters.search, filters.brand, filters.city, filters.minPrice, filters.maxPrice, filters.sort]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate(`/?search=${encodeURIComponent(filters.search)}`);
  };

  return (
    <div className="home-page container">
      {/* Секция фильтров */}
      <section className="filters-section glass-panel">
        <form className="filters-form" onSubmit={handleSearchSubmit}>
          <div className="filter-group">
            <Search className="filter-icon" />
            <input 
              type="text" 
              name="search" 
              placeholder="Поиск по названию..." 
              value={filters.search}
              onChange={handleFilterChange}
              className="filter-input"
            />
          </div>
          
          <div className="filter-group">
            <select name="brand" value={filters.brand} onChange={handleFilterChange} className="filter-select">
              <option value="">Все марки</option>
              <option value="Toyota">Toyota</option>
              <option value="Hyundai">Hyundai</option>
              <option value="Kia">Kia</option>
              <option value="BMW">BMW</option>
              <option value="Mercedes-Benz">Mercedes-Benz</option>
              <option value="Lexus">Lexus</option>
            </select>
          </div>

          <div className="filter-group">
            <select name="city" value={filters.city} onChange={handleFilterChange} className="filter-select">
              <option value="">Все города</option>
              <option value="Алматы">Алматы</option>
              <option value="Астана">Астана</option>
              <option value="Шымкент">Шымкент</option>
              <option value="Караганда">Караганда</option>
            </select>
          </div>

          <div className="filter-group price-group">
            <input 
              type="number" 
              name="minPrice" 
              placeholder="Цена от" 
              value={filters.minPrice}
              onChange={handleFilterChange}
              className="filter-input-small"
            />
            <span> - </span>
            <input 
              type="number" 
              name="maxPrice" 
              placeholder="до, ₸" 
              value={filters.maxPrice}
              onChange={handleFilterChange}
              className="filter-input-small"
            />
          </div>

          <div className="filter-group sort-group">
            <SlidersHorizontal className="filter-icon" />
            <select name="sort" value={filters.sort} onChange={handleFilterChange} className="filter-select">
              <option value="-createdAt">Новые</option>
              <option value="price">Сначала дешевле</option>
              <option value="-price">Сначала дороже</option>
            </select>
          </div>
        </form>
      </section>

      {/* Секция объявлений */}
      <section className="ads-section">
        <h2 className="section-title">
          {filters.search ? `Результаты поиска: "${filters.search}"` : 'Последние объявления'}
        </h2>
        
        {loading ? (
          <div className="loading-spinner">Загрузка...</div>
        ) : ads.length > 0 ? (
          <div className="ads-grid">
            {ads.map(ad => (
              <AdCard key={ad._id} ad={ad} />
            ))}
          </div>
        ) : (
          <div className="no-results">
            <p>Объявления не найдены.</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;
