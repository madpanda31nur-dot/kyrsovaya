import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const EditAdPage = () => {
  const navigate = useNavigate();
  
  useEffect(() => {
    // Упрощенная страница-заглушка для редактирования, 
    // в рамках курсовой обычно достаточно CRUD через профиль
    navigate('/profile');
  }, [navigate]);

  return <div>Перенаправление...</div>;
};

export default EditAdPage;
