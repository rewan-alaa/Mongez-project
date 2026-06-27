import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/User/LandingPage';
import Login from './pages/Auth/Login';
import Signup from './pages/Auth/Signup';
import ServicesPage from './pages/User/Services';
import WorkerDetails from './pages/User/WorkerDetails';
import ProfilePage from './pages/User/ProfilePage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/workers/:id" element={<WorkerDetails />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Routes>
    </Router>
  );
}

export default App;