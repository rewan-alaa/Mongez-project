import { Link, useNavigate } from 'react-router-dom';
import React, { useState } from 'react';
import Swal from 'sweetalert2';
import api from '../../api/services/axios';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    
    try {
      const response = await api.post('/auth/login', {
        email,
        password,
      });

      console.log('Login Success:', response.data);

      // التعديل بناءً على الصورة:
      // البيانات موجودة في response.data.data.user
      if (response.data && response.data.data && response.data.data.user) {
        const userObj = response.data.data.user;
        const token = response.data.data.token; // التوكن موجود جوه data برضه

        const displayName = userObj.name || "User";

        const userDataToSave = { 
          name: displayName,
          email: userObj.email 
        };
        
        // حفظ البيانات والتوكن
        localStorage.setItem('user', JSON.stringify(userDataToSave));
        if (token) {
          localStorage.setItem('token', token);
        }

        // تنبيه الناف بار فوراً
        window.dispatchEvent(new Event('authChange'));

        // بوب أب النجاح
        Swal.fire({
          title: 'Welcome Back!',
          text: `Logged in successfully as ${displayName}`,
          icon: 'success',
          timer: 1500,
          showConfirmButton: false,
        });

        setTimeout(() => {
          navigate('/'); 
        }, 1500);
      }

    } catch (error) {
      console.error('Login Error:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Email or password incorrect';

      Swal.fire({
        title: 'Login Failed',
        text: errorMsg,
        icon: 'error',
        confirmButtonText: 'Try Again',
        confirmButtonColor: '#2563eb',
      });
    }
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      {/* الجزء الأيسر: الصورة */}
      <div className="hidden lg:flex flex-1 relative bg-blue-600">
        <img 
          src="/filters.jpg" 
          alt="Mongez Background" 
          className="absolute inset-0 w-full h-full object-cover opacity-40" 
        />
        <div className="relative z-10 flex flex-col justify-center px-20 text-white">
          <h2 className="text-5xl font-black mb-6">Welcome Back!</h2>
          <p className="text-xl font-light">Log in to manage your services and tasks.</p>
        </div>
        <svg className="absolute top-0 right-0 h-full w-24 fill-white transform translate-x-1/2" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M0 0 C 50 0, 50 100, 100 100 L 100 0 Z" />
        </svg>
      </div>

      {/* الجزء الأيمن: الفورم */}
      <div className="flex-1 flex flex-col justify-center px-8 md:px-24">
        <div className="max-w-md w-full mx-auto">
          <h1 className="text-4xl font-black text-blue-600 mb-2">Login</h1>
          <p className="text-gray-600 mb-10 text-lg font-light">Enter your details to continue</p>

          <form onSubmit={handleLogin} className="space-y-6">
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-6 py-4 rounded-full bg-gray-50 border border-gray-200 focus:border-blue-600 focus:bg-white outline-none transition-all text-gray-700"
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-6 py-4 rounded-full bg-gray-50 border border-gray-200 focus:border-blue-600 focus:bg-white outline-none transition-all text-gray-700"
              required
            />
            <button 
              type="submit" 
              className="w-full bg-blue-600 text-white py-4 rounded-full font-bold text-lg hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all active:scale-95"
            >
              Log In
            </button>
          </form>
          <p className="mt-10 text-center text-gray-600">
            Don't have an account? <Link to="/signup" className="text-blue-600 font-bold hover:underline">Sign Up</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;