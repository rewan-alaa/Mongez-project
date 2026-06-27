import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/services/axios';
import { FiMapPin, FiStar, FiArrowLeft, FiX } from 'react-icons/fi';

const WorkerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [worker, setWorker] = useState(null);
  const [loading, setLoading] = useState(true);

  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingDetails, setBookingDetails] = useState({ date: '', location: '' });
  const [bookingStatus, setBookingStatus] = useState({ loading: false, success: false, error: null });

  const [completedBooking, setCompletedBooking] = useState(null);
  const [reviewData, setReviewData] = useState({ rating: 0, comment: '' });
  const [reviewStatus, setReviewStatus] = useState({ loading: false, success: false, error: null });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };

        const workerRes = await api.get(`/workers/${id}`, { headers });

        // ── handle both response shapes ──
        const workerData =
          workerRes.data?.data?.worker ||
          workerRes.data?.worker ||
          null;

        setWorker(workerData);

        try {
          const bookingsRes = await api.get('/bookings/my', { headers });
          const bookings = bookingsRes.data?.data?.bookings || [];

          const completed = bookings.find(
            b => (b.worker?._id?.toString() === id || b.worker?.toString() === id)
              && b.status === 'completed'
          );
          setCompletedBooking(completed || null);
        } catch {
          setCompletedBooking(null);
        }

      } catch (error) {
        console.error("Error fetching worker data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setBookingStatus({ loading: true, success: false, error: null });
    try {
      const token = localStorage.getItem('token');
      await api.post(`/bookings/${id}`, {
        serviceType: worker.services[0].toLowerCase(),
        date: new Date(bookingDetails.date).toISOString(),
        location: bookingDetails.location,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookingStatus({ loading: false, success: true, error: null });
      setTimeout(() => setShowBookingModal(false), 2500);
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Booking failed.';
      setBookingStatus({ loading: false, success: false, error: errorMsg });
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!completedBooking) return;
    setReviewStatus({ loading: true, success: false, error: null });
    try {
      const token = localStorage.getItem('token');
      await api.post(`/reviews/${completedBooking._id}`, {
        rating: reviewData.rating,
        comment: reviewData.comment,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReviewStatus({ loading: false, success: true, error: null });
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Review failed.';
      setReviewStatus({ loading: false, success: false, error: errorMsg });
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50/50 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-[#1492B8] border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-400 text-sm font-medium">Loading worker profile...</p>
      </div>
    </div>
  );

  if (!worker) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-red-400 text-sm">Worker not found!</div>
    </div>
  );

  const displayName = worker.user?.name || 'Service Pro';
  const rating = worker.rating || 0;
  const totalReviews = worker.totalReviews || 0;

  return (
    <div className="min-h-screen bg-gray-50/50 pt-10 pb-20 px-6 md:px-20 font-sans">

      <button
        onClick={() => navigate(-1)}
        className="mb-8 flex items-center gap-2 text-[#1492B8] font-bold text-sm hover:opacity-80 transition-all"
      >
        <FiArrowLeft /> Back to Services
      </button>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

        {/* Left Column */}
        <div className="md:col-span-1 bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 text-center">
          <div className="w-24 h-24 bg-blue-50 rounded-2xl mx-auto mb-4 flex items-center justify-center text-3xl font-bold text-[#1492B8]">
            {displayName.charAt(0)}
          </div>
          <h1 className="text-xl font-bold text-slate-900">{displayName}</h1>
          <p className="text-[#1492B8] font-medium text-sm mb-4">{worker.services?.join(' & ')}</p>

          <div className="flex justify-center gap-6 border-t border-slate-100 pt-4">
            <div>
              <div className="flex items-center justify-center gap-1 text-amber-400">
                <FiStar className="fill-current text-sm" />
                <span className="font-bold text-slate-800">{rating.toFixed(1)}</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Rating</p>
            </div>
            <div className="border-l border-slate-100 pl-6">
              <p className="font-bold text-slate-800">{totalReviews}</p>
              <p className="text-[10px] text-slate-400 mt-1">Reviews</p>
            </div>
            <div className="border-l border-slate-100 pl-6">
              <p className="font-bold text-slate-800">{worker.experienceYears || 0}</p>
              <p className="text-[10px] text-slate-400 mt-1">Yrs Exp</p>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="md:col-span-2 space-y-6">

          {/* About */}
          <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-900 mb-4 border-b border-slate-100 pb-3">About the Specialist</h2>
            <p className="text-slate-500 text-sm leading-relaxed mb-6">
              {worker.bio || "Experienced professional dedicated to providing high-quality maintenance services with a focus on reliability and customer satisfaction."}
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-xl">
                <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-1">Service Price</p>
                <p className="text-xl font-bold text-[#1492B8]">{worker.pricePerService || 0} EGP<span className="text-xs text-slate-400 font-normal">/hr</span></p>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl">
                <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-1">Experience</p>
                <p className="text-xl font-bold text-slate-800">{worker.experienceYears || 0} <span className="text-sm font-normal text-slate-400">Years</span></p>
              </div>
            </div>

            <button
              onClick={() => {
                setShowBookingModal(true);
                setBookingStatus({ loading: false, success: false, error: null });
              }}
              className="w-full mt-6 bg-[#1492B8] text-white py-3 rounded-xl font-bold text-sm hover:bg-[#0f7ea0] transition-all shadow-md shadow-blue-50"
            >
              Book Appointment Now
            </button>
          </div>

          {/* Location & Availability */}
          <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Location & Availability</h2>
            <div className="flex items-center gap-2 text-slate-500 text-sm mb-4">
              <FiMapPin className="text-[#1492B8]" />
              <span>Based in: <span className="font-medium text-slate-800">{worker.location || 'Cairo'}</span></span>
            </div>
            <div className="flex flex-wrap gap-2">
              {worker.availability?.length > 0 ? (
                worker.availability.map((slot, index) => (
                  <span key={index} className="px-3 py-1 bg-blue-50 text-[#1492B8] rounded-lg text-xs font-medium border border-blue-100">
                    {slot.day} {slot.from} - {slot.to}
                  </span>
                ))
              ) : (
                <p className="text-slate-400 text-sm">No availability set yet.</p>
              )}
            </div>
          </div>

          {/* Review Section */}
          {completedBooking && (
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-900 mb-4 border-b border-slate-100 pb-3">Leave a Review</h2>

              {reviewStatus.success ? (
                <div className="text-center py-4">
                  <div className="text-emerald-500 text-3xl mb-2">✓</div>
                  <p className="text-slate-700 font-bold text-sm">Review submitted!</p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2 tracking-widest">Your Rating</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setReviewData({ ...reviewData, rating: star })}
                          className={`text-2xl transition-all ${reviewData.rating >= star ? 'text-amber-400' : 'text-slate-200'}`}
                        >
                          <FiStar className="fill-current" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2 tracking-widest">Your Comment</label>
                    <textarea
                      rows={3}
                      placeholder="Share your experience..."
                      className="w-full bg-slate-50 rounded-xl p-3 text-xs text-slate-600 outline-none border border-slate-100 resize-none"
                      value={reviewData.comment}
                      onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                    />
                  </div>

                  {reviewStatus.error && (
                    <p className="text-red-500 text-xs">{reviewStatus.error}</p>
                  )}

                  <button
                    onClick={handleSubmitReview}
                    disabled={reviewStatus.loading || reviewData.rating === 0}
                    className="w-full bg-[#1492B8] text-white py-2.5 rounded-xl text-xs font-bold hover:bg-[#0f7ea0] transition-all disabled:opacity-50"
                  >
                    {reviewStatus.loading ? 'Submitting...' : 'Submit Review'}
                  </button>
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-sm font-bold text-slate-900">Book {displayName}</h3>
              <button onClick={() => setShowBookingModal(false)} className="text-slate-400 hover:text-slate-600"><FiX /></button>
            </div>

            {bookingStatus.success ? (
              <div className="text-center py-6">
                <div className="text-emerald-500 text-4xl mb-3">✓</div>
                <p className="text-slate-700 font-bold">Booking Confirmed!</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2 tracking-widest">Date & Time</label>
                  <input
                    type="datetime-local"
                    className="w-full bg-slate-50 rounded-lg p-2.5 text-xs text-slate-600 outline-none border border-slate-100"
                    value={bookingDetails.date}
                    onChange={(e) => setBookingDetails({ ...bookingDetails, date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2 tracking-widest">Your Location</label>
                  <input
                    type="text"
                    placeholder="Enter your address..."
                    className="w-full bg-slate-50 rounded-lg p-2.5 text-xs text-slate-600 outline-none border border-slate-100"
                    value={bookingDetails.location}
                    onChange={(e) => setBookingDetails({ ...bookingDetails, location: e.target.value })}
                  />
                </div>
                {bookingStatus.error && (
                  <p className="text-red-500 text-xs">{bookingStatus.error}</p>
                )}
                <button
                  onClick={handleConfirmBooking}
                  disabled={bookingStatus.loading}
                  className="w-full bg-[#1492B8] text-white py-2.5 rounded-xl text-xs font-bold hover:bg-[#0f7ea0] transition-all disabled:opacity-50"
                >
                  {bookingStatus.loading ? 'Confirming...' : 'Confirm Booking'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkerDetails;