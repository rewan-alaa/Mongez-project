import { Link, useNavigate } from 'react-router-dom';
import React, { useState } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

const Signup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    location: '',
    role: 'user' // القيمة الافتراضية
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    
    // تأكيد تطابق كلمة السر قبل الإرسال
    if (formData.password !== formData.confirmPassword) {
      return Swal.fire({
        icon: 'error',
        title: 'Oops...',
        text: 'Passwords do not match!',
        confirmButtonColor: '#2563eb'
      });
    }

    try {
      const response = await axios.post('/api/v1/auth/register', formData);

      Swal.fire({
        title: 'Account Created!',
        text: 'Welcome to Mongez family.',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false,
      });

      setTimeout(() => navigate('/login'), 2000);

    } catch (error) {
      console.error('Signup error response:', error.response?.data || error.message);
      const validationErrors = error.response?.data?.errors;
      const errorMsg = validationErrors
        ? validationErrors.map((err) => `${err.field}: ${err.message}`).join('\n')
        : error.response?.data?.message || "Registration failed, please try again.";

      Swal.fire({
        title: 'Error',
        text: errorMsg,
        icon: 'error',
        confirmButtonColor: '#2563eb'
      });
    }
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      
      {/* الجزء الأيسر: الصورة والـ Wave (نفس ديزاين اللوجن) */}
      <div className="hidden lg:flex flex-1 relative bg-blue-600">
        <img 
          src="/filters.jpg" 
          alt="Signup Background" 
          className="absolute inset-0 w-full h-full object-cover opacity-40" 
        />
        <div className="relative z-10 flex flex-col justify-center px-20 text-white">
          <h2 className="text-5xl font-black mb-6">Join Us!</h2>
          <p className="text-xl font-light">Create an account to start managing your home services today.</p>
        </div>
        
        <svg className="absolute top-0 right-0 h-full w-24 fill-white transform translate-x-1/2" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M0 0 C 50 0, 50 100, 100 100 L 100 0 Z" />
        </svg>
      </div>

      {/* الجزء الأيمن: الفورم (الساين أب) */}
      <div className="flex-1 flex flex-col justify-center px-8 md:px-24 overflow-y-auto py-10">
        <div className="max-w-md w-full mx-auto">

          <h1 className="text-4xl font-black text-blue-600 mb-2">Sign Up</h1>
          <p className="text-gray-600 mb-8 text-lg font-light">Fill in your details to get started</p>

          <form onSubmit={handleSignup} className="space-y-4">
            <input type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} className="w-full px-6 py-3 rounded-full bg-gray-50 border border-gray-200 focus:border-blue-600 focus:bg-white outline-none transition-all" required />
            
            <input type="email" name="email" placeholder="Email Address" value={formData.email} onChange={handleChange} className="w-full px-6 py-3 rounded-full bg-gray-50 border border-gray-200 focus:border-blue-600 focus:bg-white outline-none transition-all" required />
            
            <input type="text" name="location" placeholder="Your Location (e.g. Cairo)" value={formData.location} onChange={handleChange} className="w-full px-6 py-3 rounded-full bg-gray-50 border border-gray-200 focus:border-blue-600 focus:bg-white outline-none transition-all" required />

            {/* قائمة الـ Role الشيك */}
            <div className="relative">
              <select 
                name="role" 
                onChange={handleChange} 
                value={formData.role}
                className="w-full px-6 py-3 rounded-full bg-gray-50 border border-gray-200 focus:border-blue-600 focus:bg-white outline-none appearance-none cursor-pointer"
              >
                <option value="user">User</option>
                <option value="worker">Worker</option>
                <option value="admin">Admin</option>
              </select>
              <div className="absolute inset-y-0 right-6 flex items-center pointer-events-none text-gray-400">
                ▼
              </div>
            </div>

            <input type="password" name="password" placeholder="Password" value={formData.password} onChange={handleChange} className="w-full px-6 py-3 rounded-full bg-gray-50 border border-gray-200 focus:border-blue-600 focus:bg-white outline-none transition-all" required />
            
            <input type="password" name="confirmPassword" placeholder="Confirm Password" value={formData.confirmPassword} onChange={handleChange} className="w-full px-6 py-3 rounded-full bg-gray-50 border border-gray-200 focus:border-blue-600 focus:bg-white outline-none transition-all" required />

            <button type="submit" className="w-full bg-blue-600 text-white py-4 rounded-full font-bold text-lg hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all mt-4">
              Create Account
            </button>
          </form>

          <p className="mt-8 text-center text-gray-600">
            Already have an account? <Link to="/login" className="text-blue-600 font-bold hover:underline">Log In</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;