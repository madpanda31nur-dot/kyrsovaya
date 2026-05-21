/**
 * App.jsx - Главный компонент приложения
 * React Router + защищенные роуты
 */

import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FavoritesProvider } from './context/FavoritesContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HelpModal from './components/HelpModal';
import HomePage from './pages/HomePage';
import AdDetailPage from './pages/AdDetailPage';
import CreateAdPage from './pages/CreateAdPage';
import FavoritesPage from './pages/FavoritesPage';
import Messages from './pages/Messages';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import EditAdPage from './pages/EditAdPage';

// ================================
// КОМПОНЕНТ ЗАЩИЩЁННОГО РОУТА
// Перенаправляет на логин если не авторизован
// ================================
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner-large"></div>
        <p>Загрузка...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// ================================
// LAYOUT — общая обёртка страниц
// ================================
const Layout = ({ children }) => (
  <>
    <Navbar />
    <main className="main-content">{children}</main>
    <Footer />
    <HelpModal />
  </>
);

// ================================
// РОУТЫ ПРИЛОЖЕНИЯ
// ================================
function AppRoutes() {
  return (
    <Routes>
      {/* Публичные страницы */}
      <Route path="/" element={<Layout><HomePage /></Layout>} />
      <Route path="/ads/:id" element={<Layout><AdDetailPage /></Layout>} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Защищённые страницы (требуют авторизации) */}
      <Route path="/create-ad" element={
        <ProtectedRoute>
          <Layout><CreateAdPage /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/edit-ad/:id" element={
        <ProtectedRoute>
          <Layout><EditAdPage /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/favorites" element={
        <ProtectedRoute>
          <Layout><FavoritesPage /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/messages" element={
        <ProtectedRoute>
          <Layout><Messages /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/messages/:conversationId" element={
        <ProtectedRoute>
          <Layout><Messages /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute>
          <Layout><ProfilePage /></Layout>
        </ProtectedRoute>
      } />

      {/* 404 - редирект на главную */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

// ================================
// КОРНЕВОЙ КОМПОНЕНТ
// ================================
function App() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <AppRoutes />
      </FavoritesProvider>
    </AuthProvider>
  );
}

export default App;
