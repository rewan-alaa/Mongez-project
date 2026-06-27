import React, { useState, useEffect } from 'react';
import api from '../../api/services/axios';
import { useNavigate } from 'react-router-dom';
import { FiSearch, FiSliders, FiStar, FiMapPin, FiClock, FiChevronRight, FiX } from 'react-icons/fi';

const ServicesPage = () => {
  const navigate = useNavigate();
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ location: 'All', maxPrice: 2000, minRating: 0 });

  // AI Mode
  const [aiMode, setAiMode] = useState(false);
  const [aiError, setAiError] = useState(null);

  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [bookingDetails, setBookingDetails] = useState({ date: '', location: '' });
  const [bookingStatus, setBookingStatus] = useState({ loading: false, success: false, error: null });

  const categories = ['All', 'Electrical', 'Plumbing', 'Cleaning', 'Painting', 'Carpentry', 'Appliance Repair'];

  const applianceRepairServices = ['AC Repair', 'Tiling', 'Roofing'];

  const egyptAreas = [
    'All', 'Maadi', 'Zamalek', 'Heliopolis', 'Nasr City', 'Dokki',
    'Mohandessin', 'New Cairo', '6th October', 'Giza', 'Alexandria',
    'Shubra', 'Haram', 'Ain Shams', 'Agouza', 'Imbaba'
  ];

  const mapCategoryToService = (category) => {
    if (category === 'Appliance Repair') return applianceRepairServices;
    if (category === 'All') return ['All'];
    return [category];
  };

  // ─── Helper: convert CSV technician → UI provider shape ───
  const mapTechnician = (t, isAI = false) => ({
    _id: t._id || t.technician_id,  // ← MongoDB _id أولاً، fallback للـ CSV id
    name: t.name,
    user: { name: t.name },
    services: [t.service_type],
    location: t.area,
    rating: t.rating,
    totalReviews: t.completed_jobs,
    pricePerService: t.price_per_hour_egp,
    experienceYears: t.years_experience,
    description: t.description,
    rankingScore: t.ranking_score,
    isAIResult: isAI,
  });

  useEffect(() => {
    fetchAllWorkers();
  }, []);

  const fetchAllWorkers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await api.post(
        '/workers/ai-recommend',
        { area: 'All', service: 'All', top_n: 100 },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const technicians = (response.data.technicians || []).map((t) => mapTechnician(t, false));
      setProviders(technicians);
    } catch (error) {
      console.error('Fetch Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAIFilter = async () => {
    if (filters.location === 'All') {
      setAiError('Please select a location first from the Filters menu.');
      return;
    }
    if (activeFilter === 'All') {
      setAiError('Please select a service category first (e.g. Plumbing).');
      return;
    }
    setAiError(null);
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const servicesToFetch = mapCategoryToService(activeFilter);
      let allResults = [];

      for (const service of servicesToFetch) {
        const response = await api.post(
          '/workers/ai-recommend',
          { area: filters.location, service, top_n: 6 },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const results = (response.data.technicians || []).map((t) => mapTechnician(t, true));
        allResults = [...allResults, ...results];
      }

      allResults.sort((a, b) => (b.rankingScore || 0) - (a.rankingScore || 0));
      allResults = allResults.slice(0, 6);

      setProviders(allResults);
      setAiMode(true);
    } catch (err) {
      const msg = err.response?.data?.error || 'AI service unavailable. Try again later.';
      setAiError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResetAI = async () => {
    setAiMode(false);
    setAiError(null);
    await fetchAllWorkers();
  };

  const handleResetFilters = () => {
    setFilters({ location: 'All', maxPrice: 2000, minRating: 0 });
    setShowFilters(false);
  };

  const filteredProviders = aiMode
    ? providers
    : providers.filter((p) => {
        const name = p.user?.name || p.name || 'Worker';
        const location = p.location || 'N/A';
        const rating = p.rating || 0;

        const matchesCategory =
          activeFilter === 'All' ||
          (activeFilter === 'Appliance Repair'
            ? applianceRepairServices.some((s) =>
                p.services?.some((ps) => ps.toLowerCase() === s.toLowerCase())
              )
            : p.services?.some((s) => s.toLowerCase() === activeFilter.toLowerCase()));

        const matchesSearch   = name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesLocation = filters.location === 'All' || location === filters.location;
        const matchesPrice    = (p.pricePerService || 0) <= filters.maxPrice;
        const matchesRating   = rating >= filters.minRating;

        return matchesCategory && matchesSearch && matchesLocation && matchesPrice && matchesRating;
      });

  const handleOpenBooking = (e, worker) => {
    e.stopPropagation();
    setSelectedWorker(worker);
    setShowBookingModal(true);
    setBookingStatus({ loading: false, success: false, error: null });
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setBookingStatus({ loading: true, success: false, error: null });
    try {
      const token = localStorage.getItem('token');
      const payload = {
        serviceType: selectedWorker.services[0].toLowerCase(),
        date: new Date(bookingDetails.date).toISOString(),
        location: bookingDetails.location,
      };
      await api.post(`/bookings/${selectedWorker._id}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookingStatus({ loading: false, success: true, error: null });
      setTimeout(() => setShowBookingModal(false), 2500);
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Booking failed.';
      setBookingStatus({ loading: false, success: false, error: errorMsg });
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50/50 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-[#1492B8] border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-400 text-sm font-medium">
          {aiMode ? 'Finding best matches with AI...' : 'Loading service providers...'}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50/50 pt-10 pb-20 px-6 md:px-20 font-sans relative">

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-1 tracking-tight">Service Providers</h1>
        <p className="text-slate-500 text-sm italic">Verified professionals for all your home needs</p>
      </div>

      {aiMode && (
        <div className="mb-6 flex items-center justify-between bg-purple-50 border border-purple-200 rounded-2xl px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="text-purple-600 text-lg">✨</span>
            <p className="text-purple-700 text-sm font-bold">
              AI Results — Top picks for <span className="text-purple-900">{activeFilter}</span> in <span className="text-purple-900">{filters.location}</span>
            </p>
          </div>
          <button onClick={handleResetAI} className="text-purple-500 hover:text-purple-700 text-xs font-bold underline">
            Reset
          </button>
        </div>
      )}

      {aiError && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-600 text-xs font-medium flex items-center justify-between">
          <span>⚠️ {aiError}</span>
          <button onClick={() => setAiError(null)}><FiX /></button>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-4 mb-8 items-center relative">
        <div className="relative flex-1 w-full group">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg group-focus-within:text-[#1492B8] transition-colors" />
          <input
            type="text"
            placeholder="Search by name..."
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 bg-white shadow-sm focus:ring-2 focus:ring-[#1492B8]/10 focus:border-[#1492B8] outline-none text-sm transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            disabled={aiMode}
          />
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          <div className="relative w-full md:w-auto">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm shadow-sm transition-all w-full md:w-auto ${showFilters ? 'bg-[#1492B8] text-white' : 'bg-white border border-slate-100 text-[#1492B8] hover:bg-blue-50'}`}
            >
              <FiSliders /> Filters
            </button>

            {showFilters && (
              <div className="absolute right-0 mt-3 w-full md:w-80 bg-white rounded-2xl shadow-xl border border-slate-100 p-6 z-50">
                <div className="flex justify-between items-center mb-5">
                  <h4 className="text-sm font-bold text-slate-900">Filter Options</h4>
                  <button onClick={() => setShowFilters(false)} className="text-slate-400 hover:text-slate-600"><FiX /></button>
                </div>

                <div className="mb-5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2 tracking-widest">Location</label>
                  <select
                    className="w-full bg-slate-50 border-none rounded-lg p-2.5 text-xs text-slate-600 outline-none"
                    value={filters.location}
                    onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                  >
                    {egyptAreas.map((area) => <option key={area} value={area}>{area}</option>)}
                  </select>
                </div>

                <div className="mb-5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2 tracking-widest">
                    Max Price: <span className="text-[#1492B8] font-black">{filters.maxPrice} EGP</span>
                  </label>
                  <input
                    type="range" min="100" max="2000" step="50"
                    className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-[#1492B8]"
                    value={filters.maxPrice}
                    onChange={(e) => setFilters({ ...filters, maxPrice: Number(e.target.value) })}
                  />
                </div>

                <div className="mb-6">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2 tracking-widest">Minimum Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button key={star} onClick={() => setFilters({ ...filters, minRating: star })}
                        className={`transition-all ${filters.minRating >= star ? 'text-amber-400' : 'text-slate-200'}`}>
                        <FiStar className="fill-current text-sm" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button onClick={handleResetFilters} className="flex-1 bg-slate-100 text-slate-600 py-2.5 rounded-xl text-xs font-bold hover:bg-slate-200 transition-all">Reset</button>
                  <button onClick={() => setShowFilters(false)} className="flex-1 bg-[#1492B8] text-white py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-blue-50 hover:bg-[#0f7ea0] transition-all">Apply Filters</button>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={aiMode ? handleResetAI : handleAIFilter}
            className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm shadow-sm transition-all whitespace-nowrap ${
              aiMode ? 'bg-purple-600 text-white hover:bg-purple-700' : 'bg-white border border-slate-100 text-purple-600 hover:bg-purple-50'
            }`}
          >
            ✨ {aiMode ? 'Reset AI' : 'AI Recommend'}
          </button>
        </div>
      </div>

      <div className="flex gap-2 mb-10 overflow-x-auto pb-4 no-scrollbar">
        {categories.map((cat) => (
          <button key={cat} onClick={() => setActiveFilter(cat)}
            className={`px-6 py-2 rounded-xl whitespace-nowrap transition-all font-bold text-[14px] shadow-sm ${activeFilter === cat ? 'bg-[#1492B8] text-white' : 'bg-white text-slate-500 border border-slate-100'}`}>
            {cat}
          </button>
        ))}
      </div>

      {filteredProviders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-slate-400">
          <p className="text-4xl mb-4">🔍</p>
          <p className="font-bold text-slate-600 mb-1">No providers found</p>
          <p className="text-xs text-center max-w-xs">
            {aiMode ? 'No AI matches for this area & service. Try a different combination.' : 'Try adjusting your filters or search query.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProviders.map((provider) => {
            const displayName = provider.user?.name || provider.name || 'Service Pro';
            const majorService = provider.services?.[0] || 'Home Service';
            const rating = provider.rating || 0;
            const reviewCount = provider.totalReviews || 0;
            const locationText = provider.location || 'N/A';

            return (
              <div
                key={provider._id}
                onClick={() => {
                  if (provider._id) {
                    navigate(`/workers/${provider._id}`);
                  } else {
                    alert('Worker profile not available.');
                  }
                }}
                className={`bg-white p-6 rounded-[2rem] border shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col cursor-pointer ${provider.isAIResult ? 'border-purple-200' : 'border-slate-100'}`}
              >
                {provider.isAIResult && (
                  <div className="flex justify-end mb-2">
                    <span className="text-[9px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-tighter bg-purple-50 text-purple-600">✨ AI Pick</span>
                  </div>
                )}

                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-blue-50 flex items-center justify-center text-[#1492B8] font-bold text-lg shrink-0">
                      {displayName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[.2em] text-slate-400 mb-1">{majorService}</p>
                      <h3 className="text-sm font-bold text-slate-900 leading-tight">{displayName}</h3>
                      <div className="flex items-center gap-1 text-amber-400 text-[10px]">
                        <FiStar className="fill-current" />
                        <span className="font-bold text-slate-700">{rating.toFixed(1)}</span>
                        <span className="text-slate-400">({reviewCount} jobs)</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-[9px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-tighter bg-emerald-50 text-emerald-600">Available</span>
                </div>

                <p className="text-slate-500 text-[12px] italic mb-6 line-clamp-2 h-9 leading-relaxed">
                  {provider.description || `Experienced ${majorService} specialist ready to help.`}
                </p>

                <div className="flex flex-col gap-2 mb-6 text-slate-400 text-[11px] font-medium">
                  <div className="flex items-center gap-2"><FiMapPin className="text-[#1492B8]" /> {locationText}</div>
                  <div className="flex items-center gap-2"><FiClock className="text-[#1492B8]" /> {provider.experienceYears} Years Experience</div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-50 mt-auto">
                  <div>
                    <span className="text-lg font-black text-slate-900">{provider.pricePerService} EGP</span>
                    <span className="text-[10px] text-slate-400 font-bold ml-1">/hr</span>
                  </div>
                  <button onClick={(e) => handleOpenBooking(e, provider)}
                    className="bg-[#1492B8] text-white px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 hover:bg-[#0f7ea0] transition-all shadow-md shadow-blue-50">
                    Book Now <FiChevronRight />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showBookingModal && selectedWorker && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-sm font-bold text-slate-900">Book {selectedWorker.user?.name || selectedWorker.name}</h3>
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
                  <input type="datetime-local"
                    className="w-full bg-slate-50 rounded-lg p-2.5 text-xs text-slate-600 outline-none border border-slate-100"
                    value={bookingDetails.date}
                    onChange={(e) => setBookingDetails({ ...bookingDetails, date: e.target.value })} />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2 tracking-widest">Your Location</label>
                  <input type="text" placeholder="Enter your address..."
                    className="w-full bg-slate-50 rounded-lg p-2.5 text-xs text-slate-600 outline-none border border-slate-100"
                    value={bookingDetails.location}
                    onChange={(e) => setBookingDetails({ ...bookingDetails, location: e.target.value })} />
                </div>
                {bookingStatus.error && <p className="text-red-500 text-xs">{bookingStatus.error}</p>}
                <button onClick={handleConfirmBooking} disabled={bookingStatus.loading}
                  className="w-full bg-[#1492B8] text-white py-2.5 rounded-xl text-xs font-bold hover:bg-[#0f7ea0] transition-all disabled:opacity-50">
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

export default ServicesPage;