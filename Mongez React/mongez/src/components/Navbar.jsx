import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../assets/navbar.png';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  const checkUser = () => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        setUser(null);
      }
    } else {
      setUser(null);
    }
  };

  useEffect(() => {
    checkUser();
    window.addEventListener('authChange', checkUser);
    window.addEventListener('storage', checkUser);

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('authChange', checkUser);
      window.removeEventListener('storage', checkUser);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    navigate('/');
  };

  return (
    <div className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 flex justify-center ${isScrolled ? 'py-0' : 'py-6'}`}>
      <nav className={`transition-all duration-500 flex items-center justify-between px-8 ${isScrolled ? 'w-full bg-black/90 py-4 rounded-none' : 'w-[70%] bg-black/60 backdrop-blur-md py-3 rounded-full'}`}>
        
        <Link to="/">
          <img src={logo} alt="Mongez Logo" className="h-16 object-contain" />
        </Link>
        
        <div className="hidden md:flex items-center gap-8 text-white/90 text-lg">
          <Link to="/" className="hover:text-blue-400 transition-colors">Home</Link>
          <Link to="/services" className="hover:text-blue-400 transition-colors">Services</Link>
          <a href="#how-it-works" className="hover:text-blue-400 transition-colors">About us</a>
          {/* ✅ لينك Profile بيظهر بس لو اليوزر logged in */}
          {user && (
            <Link to="/profile" className="hover:text-blue-400 transition-colors">Profile</Link>
          )}
        </div>
        
        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-4">
              <span className="text-white font-medium bg-white/10 px-4 py-2 rounded-full border border-white/20">
                Welcome, <span className="text-blue-400 font-bold">{user.name || 'User'}</span>
              </span>
              <button 
                onClick={handleLogout}
                className="bg-red-500/80 hover:bg-red-600 text-white text-sm px-5 py-2 rounded-full font-semibold transition-all"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-white px-5 py-2 rounded-full border-2 border-white/50 hover:border-white text-sm font-semibold">Login</Link>
              <Link to="/signup" className="bg-white text-sm text-black px-5 py-2 rounded-full font-semibold">Sign-Up</Link>
            </div>
          )}
        </div>
      </nav>
    </div>
  );
};

export default Navbar;