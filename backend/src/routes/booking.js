// src/routes/booking.js
const router = require('express').Router();
const ResourceBooking = require('../models/ResourceBooking');

/* ---------- Create a new booking ---------- */
router.post('/', async (req, res, next) => {
  try {
    const { resource, date, from, to } = req.body;
    
    // Validate input
    if (!resource || !date || !from || !to) {
      return res.status(400).json({ message: 'Missing required fields: resource, date, from, to' });
    }

    // Parse and validate date
    const bookingDate = new Date(date);
    if (isNaN(bookingDate.getTime())) {
      return res.status(400).json({ message: 'Invalid date format' });
    }

    console.log(`Creating booking for user ${req.user._id}: ${resource} on ${date} from ${from} to ${to}`);
    
    const booking = await ResourceBooking.create({
      userId: req.user._id,
      resource,
      date: bookingDate,
      from,
      to,
      status: 'confirmed',
    });
    
    console.log(`Booking created successfully: ${booking._id}`);
    res.status(201).json({ booking });
  } catch (e) {
    console.error('Booking creation error:', e);
    if (e.code === 11000) {
      // duplicate (resource already booked for that slot)
      return res.status(409).json({ message: 'Slot already taken' });
    }
    next(e);
  }
});

/* ---------- List all bookings for the logged‑in user ---------- */
router.get('/my', async (req, res, next) => {
  try {
    console.log(`Fetching bookings for user: ${req.user._id}`);
    
    const bookings = await ResourceBooking.find({
      userId: req.user._id,
    })
      .sort({ date: -1, from: 1 })
      .lean();

    console.log(`Found ${bookings.length} bookings for user ${req.user._id}`);
    res.json({ bookings });
  } catch (e) {
    console.error('Error fetching bookings:', e);
    next(e);
  }
});

/* ---------- Cancel a booking ---------- */
router.patch('/:id/cancel', async (req, res, next) => {
  try {
    const booking = await ResourceBooking.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking already cancelled' });
    }

    booking.status = 'cancelled';
    await booking.save();

    res.json({ message: 'Booking cancelled successfully', booking });
  } catch (e) {
    next(e);
  }
});

module.exports = router;