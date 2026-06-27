- [ ] Update backend technician email lookup in bookingController for TECH-* (more flexible patterns)
- [ ] Add server-side diagnostics for technician lookup failures (log workerId, attempted email patterns, whether user/worker found, isApproved)
- [ ] Optionally guard frontend WorkerDetails booking payload to avoid undefined serviceType
- [ ] Restart backend and re-test POST /api/v1/bookings/TECH-1272

