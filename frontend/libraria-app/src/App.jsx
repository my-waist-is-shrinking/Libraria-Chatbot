import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import LoginPage from './pages/auth/LoginPage';
import SignUpPage from './pages/auth/SignUpPage';
import LandingPage from './pages/LandingPage';
import AboutPage from './pages/AboutPage';
import Chat from './components/chat/Chat'; // change this path if your Chat.jsx is somewhere else
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

function App() {
  const { user } = useAuth();

  // Librarians AND admins can manage books (same rule as the backend)
  const isStaff = user?.role === 'librarian' || user?.role === 'admin';

  return (
    <Routes>
      {/* Public Landing Page at root (/) */}
      <Route path="/" element={<LandingPage />} />

      {/* Public About Page */}
      <Route path="/about" element={<AboutPage />} />

      {/* Already logged in as a real user? Skip the login page (guests can still open /login) */}
      <Route path="/login" element={user && user.role !== 'guest' ? <Navigate to="/chat" /> : <LoginPage />} />

      {/* Sign up page (students). Logged in already? Go to chat */}
      <Route path="/signup" element={user && user.role !== 'guest' ? <Navigate to="/chat" /> : <SignUpPage />} />

      {/* Not logged in? Go to login first */}
      <Route path="/chat" element={user ? <Chat /> : <Navigate to="/login" />} />

      {/* Admin page: admins only. Everyone else gets sent away */}
      <Route
        path="/admin"
        element={user?.role === 'admin' ? <Chat /> : <Navigate to={user ? '/chat' : '/login'} />}
      />

      {/* Library page: librarians + admins. Students/guests get sent back to chat */}
      <Route
        path="/library"
        element={isStaff ? <Chat /> : <Navigate to={user ? '/chat' : '/login'} />}
      />

      {/* Discover books page */}
      <Route path="/books" element={<Chat />} />

      {/* Categories (courses) page */}
      <Route path="/categories" element={<Chat />} />

      {/* Any other unknown URL: send back to the Landing Page */}
      <Route path="*" element={<Navigate to="/" />} />

      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      
      <Route path="/reset-password" element={<ResetPasswordPage />} />
    </Routes>
  );
}

export default App;