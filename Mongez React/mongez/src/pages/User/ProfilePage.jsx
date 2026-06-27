import React, { useState, useEffect } from 'react';
import api from '../../api/services/axios';
import Swal from 'sweetalert2';
import { FiMail, FiMapPin, FiCalendar, FiClock, FiStar, FiTrash2 } from 'react-icons/fi';

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };

        const savedUser = localStorage.getItem('user');
        if (savedUser) setUser(JSON.parse(savedUser));

        const bookingsRes = await api.get('/users/bookings', { headers });
        setBookings(bookingsRes.data?.data?.bookings || []);
      } catch (error) {
        console.error('Error fetching profile data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    const result = await Swal.fire({
      title: 'Cancel Booking?',
      text: 'Are you sure you want to cancel this booking?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, cancel it',
      cancelButtonText: 'Keep it',
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#1492B8',
    });

    if (!result.isConfirmed) return;

    try {
      setCancellingId(bookingId);
      const token = localStorage.getItem('token');
      await api.patch(`/bookings/${bookingId}/cancel`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(prev =>
        prev.map(b => b._id === bookingId ? { ...b, status: 'canceled' } : b)
      );
      Swal.fire({
        title: 'Booking Canceled',
        text: 'Your booking has been canceled successfully.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({
        title: 'Failed',
        text: err.response?.data?.message || 'Could not cancel booking.',
        icon: 'error',
        confirmButtonColor: '#1492B8',
      });
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'pending':   return { dot: 'bg-amber-400',   pill: 'bg-amber-50 text-amber-600 border-amber-100' };
      case 'accepted':  return { dot: 'bg-blue-400',    pill: 'bg-blue-50 text-blue-600 border-blue-100' };
      case 'completed': return { dot: 'bg-emerald-400', pill: 'bg-emerald-50 text-emerald-600 border-emerald-100' };
      case 'canceled':  return { dot: 'bg-red-400',     pill: 'bg-red-50 text-red-500 border-red-100' };
      default:          return { dot: 'bg-slate-300',   pill: 'bg-slate-50 text-slate-500 border-slate-100' };
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50/50 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-[#1492B8] border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-400 text-sm font-medium">Loading your profile...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50/50 pt-10 pb-20 px-6 md:px-20 font-sans">

      {/* Header */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900 mb-1 tracking-tight">My Profile</h1>
        <p className="text-slate-500 text-sm italic">Manage your account and bookings</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

        {/* ── Left Column ── */}
        <div className="md:col-span-1 space-y-5">

          {/* Avatar + Info */}
          <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
            <div className="flex flex-col items-center text-center mb-5">
              <div className="w-20 h-20 bg-gradient-to-br from-[#1492B8]/20 to-[#1492B8]/5 rounded-2xl mb-4 flex items-center justify-center text-3xl font-bold text-[#1492B8] shadow-inner">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <h2 className="text-lg font-bold text-slate-900">{user?.name || 'User'}</h2>
              <span className="mt-1 px-3 py-0.5 rounded-full bg-[#1492B8]/10 text-[#1492B8] text-[10px] font-bold uppercase tracking-widest">
                {user?.role || 'user'}
              </span>
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-100 pt-4">
              <div className="flex items-center gap-3 text-slate-500 text-xs">
                <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                  <FiMail className="text-[#1492B8] text-xs" />
                </div>
                <span className="truncate">{user?.email || 'N/A'}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-500 text-xs">
                <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                  <FiMapPin className="text-[#1492B8] text-xs" />
                </div>
                <span>{user?.location || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Quick Stats</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Total',     value: bookings.length,                                       color: 'text-[#1492B8]' },
                { label: 'Completed', value: bookings.filter(b => b.status === 'completed').length, color: 'text-emerald-500' },
                { label: 'Pending',   value: bookings.filter(b => b.status === 'pending').length,   color: 'text-amber-500' },
                { label: 'Canceled',  value: bookings.filter(b => b.status === 'canceled').length,  color: 'text-red-400' },
              ].map(({ label, value, color }) => (
                <div key={label} className="p-3 bg-slate-50 rounded-xl text-center">
                  <p className={`text-xl font-bold ${color}`}>{value}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Right Column ── */}
        <div className="md:col-span-2">

          {/* Section heading */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-1 h-6 rounded-full bg-[#1492B8]" />
            <h2 className="text-lg font-bold text-slate-900">My Bookings</h2>
            <span className="ml-auto text-xs text-slate-400 font-medium">{bookings.length} total</span>
          </div>

          {/* Bookings list */}
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <div className="bg-white p-14 rounded-[2rem] shadow-sm border border-slate-100 text-center">
                <p className="text-3xl mb-3">📋</p>
                <p className="font-bold text-slate-600 mb-1">No bookings yet</p>
                <p className="text-xs text-slate-400">Your bookings will appear here once you make one.</p>
              </div>
            ) : (
              bookings.map(booking => {
                const { dot, pill } = getStatusStyle(booking.status);
                const isPending = booking.status === 'pending';
                const isCancelling = cancellingId === booking._id;

                return (
                  <div
                    key={booking._id}
                    className="bg-white p-5 rounded-[1.5rem] shadow-sm border border-slate-100 hover:shadow-md transition-shadow duration-200"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-2.5 h-2.5 rounded-full ${dot} shrink-0 mt-0.5`} />
                        <div>
                          <p className="text-[10px] uppercase tracking-widest text-slate-400 mb-0.5">Service</p>
                          <h3 className="text-sm font-bold text-slate-900 capitalize">{booking.serviceType}</h3>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-tighter border ${pill}`}>
                          {booking.status}
                        </span>

                        {/* ✅ Cancel button — bigger icon, only for pending */}
                        {isPending && (
                          <button
                            onClick={() => handleCancelBooking(booking._id)}
                            disabled={isCancelling}
                            title="Cancel booking"
                            className="w-9 h-9 rounded-xl bg-red-50 hover:bg-red-100 flex items-center justify-center text-red-400 hover:text-red-500 transition-all disabled:opacity-40"
                          >
                            {isCancelling
                              ? <div className="w-4 h-4 border-2 border-red-300 border-t-transparent rounded-full animate-spin" />
                              : <FiTrash2 className="text-base" />
                            }
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs text-slate-500">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                          <FiCalendar className="text-[#1492B8] text-[10px]" />
                        </div>
                        <span>{new Date(booking.date).toLocaleDateString('en-GB')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                          <FiClock className="text-[#1492B8] text-[10px]" />
                        </div>
                        <span>{new Date(booking.date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                          <FiMapPin className="text-[#1492B8] text-[10px]" />
                        </div>
                        <span className="truncate">{booking.location}</span>
                      </div>
                      {booking.worker?.pricePerService && (
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                            <FiStar className="text-[#1492B8] text-[10px]" />
                          </div>
                          <span>{booking.worker.pricePerService} EGP/hr</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;