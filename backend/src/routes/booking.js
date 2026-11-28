export default (r, db) => {
  // Search trips from multiple companies with filters
  r.get('/api/bookings/search', [], ({ query }) => {
    const { origin, destination, date, passengers, companyId } = query;

    let baseQuery = `
      SELECT t.id, t.fare, t.method, t.ref, t.created_at,
             r.code as route_code, r.name_en, r.name_ar,
             v.code as vehicle_code, v.capacity,
             ci.name as company_name, ci.type as company_type
      FROM trips t
      JOIN routes r ON r.id = t.route_id
      JOIN vehicles v ON v.id = t.vehicle_id
      JOIN companies ci ON ci.id = v.company_id
      WHERE 1=1`;

    const params = [];

    if (companyId) {
      baseQuery += ' AND ci.id = ?';
      params.push(Number(companyId));
    }

    if (origin && destination) {
      baseQuery += ` AND r.name_en LIKE ? OR r.name_ar LIKE ?`;
      const search = `%${origin}%`;
      params.push(search, search);
    }

    if (date) {
      const dateMs = new Date(date).getTime();
      baseQuery += ' AND t.created_at >= ?';
      params.push(dateMs);
    }

    if (passengers) {
      baseQuery += ' AND v.capacity >= ?';
      params.push(Number(passengers));
    }

    baseQuery += ' ORDER BY t.created_at DESC';

    const trips = db.prepare(baseQuery).all(...params);

    // Enhance with seat availability
    const enhancedTrips = trips.map(trip => {
      // Check how many bookings exist for this trip/vehicle combination
      const bookedSeats = db.prepare(
        'SELECT COUNT(*) as count FROM bookings WHERE vehicle_id = ? AND status = \'CONFIRMED\' AND trip_id = ?'
      ).get(trip.vehicle_id, trip.id);

      return {
        ...trip,
        availableSeats: Math.max(0, trip.capacity - (bookedSeats?.count || 0)),
        totalSeats: trip.capacity,
      };
    });

    return enhancedTrips;
  });

  // Check seat availability for a specific trip
  r.get('/api/bookings/availability/:tripId', [], ({ params }) => {
    const tripId = params.tripId;

    // Get trip details with vehicle and company info
    const trip = db.prepare(`
      SELECT t.id, t.fare, r.code as route_code, r.name_en, r.name_ar,
             v.code as vehicle_code, v.capacity,
             ci.name as company_name, ci.type as company_type
      FROM trips t
      JOIN routes r ON r.id = t.route_id
      JOIN vehicles v ON v.id = t.vehicle_id
      JOIN companies ci ON ci.id = v.company_id
      WHERE t.id = ?
    `).get(tripId);

    if (!trip) return { error: 'Trip not found' };

    // Count already booked seats for this trip/vehicle
    const bookedRecord = db.prepare(`
      SELECT COUNT(*) as count FROM bookings
      WHERE vehicle_id = ? AND trip_id = ? AND status = 'CONFIRMED'
    `).get(trip.vehicle_id, tripId);

    const bookedSeats = bookedRecord?.count || 0;

    return {
      trip,
      availableSeats: Math.max(0, trip.capacity - bookedSeats),
      totalSeats: trip.capacity,
    };
  });

  // Create a booking hold (temporary reservation)
  r.post('/api/bookings/hold', ['passenger'], ({ user, body }) => {
    const { tripId, seatCount } = body;

    if (!tripId || !seatCount) {
      fail(400, 'tripId and seatCount required');
    }

    // Verify trip exists and has available seats
    const availability = db.prepare(`
      SELECT v.capacity, COUNT(b.id) as booked
      FROM vehicles v
      JOIN trips t ON t.vehicle_id = v.id
      LEFT JOIN bookings b ON b.vehicle_id = v.id AND b.trip_id = t.id AND b.status = 'CONFIRMED'
      WHERE t.id = ?
      GROUP BY v.id
    `).get(tripId);

    if (!availability || availability.booked >= availability.capacity) {
      fail(409, 'No available seats for this trip');
    }

    const availableSeats = availability.capacity - availability.booked;

    if (seatCount > availableSeats) {
      fail(409, `Only ${availableSeats} seats available, requested ${seatCount}`);
    }

    // Create a booking hold with expiry time (30 minutes from now)
    const holdId = 'HB-' + Math.floor(1e6 + Math.random() * 9e5);
    const expiryTime = Date.now() + 30 * 60 * 1000; // 30 minutes

    const result = db.prepare(`
      INSERT INTO bookings(id, trip_id, passenger_id, seat_count, status, hold_expiry, created_at)
      VALUES(?, ?, ?, ?, 'HOLD', ?, ?)
    `).run(holdId, tripId, user.id, seatCount, Date.now(), Date.now());

    // Also create seat_holds record for the specific seats
    for (let i = 1; i <= seatCount; i++) {
      db.prepare(`
        INSERT INTO seat_holds(id, booking_id, seat_number, status, created_at)
        VALUES(?, ?, ?, 'HELD', ?)
      `).run(`SH-${holdId}-${i}`, holdId, i, Date.now());
    }

    return {
      holdId,
      tripId,
      seatCount,
      expiryTime,
      availableSeats: availability.capacity - availability.booked,
      message: 'Seat hold created successfully. Please complete payment within 30 minutes.',
    };
  });

  // Confirm booking (convert hold to confirmed booking + payment)
  r.post('/api/bookings/confirm', ['passenger'], ({ user, body }) => {
    const { holdId } = body;

    if (!holdId) {
      fail(400, 'holdId required');
    }

    // Find the hold record
    const hold = db.prepare('SELECT * FROM bookings WHERE id = ? AND passenger_id = ?').get(holdId, user.id);

    if (!hold) {
      fail(404, 'Booking hold not found or expired');
    }

    // Check if hold expired
    if (hold.hold_expiry < Date.now()) {
      // Mark as expired
      db.prepare('UPDATE bookings SET status = \'EXPIRED\' WHERE id = ?').run(holdId);
      fail(410, 'Booking hold has expired. Please create a new hold.');
    }

    // Get trip and availability details
    const tripAvailability = db.prepare(`
      SELECT v.capacity, COUNT(b.id) as booked
      FROM vehicles v
      JOIN trips t ON t.vehicle_id = v.id
      LEFT JOIN bookings b ON b.vehicle_id = v.id AND b.trip_id = t.id AND b.status = 'CONFIRMED'
      WHERE t.id = ?
      GROUP BY v.id
    `).get(hold.trip_id);

    if (!tripAvailability || (tripAvailability.booked + hold.seatCount) > tripAvailability.capacity) {
      fail(409, 'No longer enough available seats');
    }

    // Mark booking as confirmed
    db.prepare('UPDATE bookings SET status = \'CONFIRMED\', confirmed_at = ? WHERE id = ?').run(Date.now(), holdId);

    // Create seat_holds if not already exist (or update status)
    for (let i = 1; i <= hold.seatCount; i++) {
      const seatExist = db.prepare(
        'SELECT id FROM seat_holds WHERE booking_id = ? AND seat_number = ?'
      ).get(holdId, i);

      if (!seatExist) {
        db.prepare(`
          INSERT INTO seat_holds(id, booking_id, seat_number, status, created_at)
          VALUES(?, ?, ?, 'CONFIRMED', ?)
        `).run(`SH-${holdId}-${i}`, holdId, i, Date.now());
      }
    }

    // Create transaction (demo payment - deduct from wallet)
    const fare = db.prepare('SELECT fare FROM trips WHERE id = ?').get(hold.trip_id);
    const amount = fare ? fare.fare * hold.seatCount : 0;

    // Begin transaction for atomicity
    db.exec('BEGIN');

    try {
      // Deduct from passenger wallet (demo: always succeeds for confirmed booking)
      const balanceResult = db.prepare('UPDATE users SET balance = balance - ? WHERE id = ?').run(amount, user.id);

      // Create transaction record
      const transactionRef = 'PAY-' + Math.floor(1e6 + Math.random() * 9e5);
      db.prepare(`
        INSERT INTO transactions(user_id, type, amount, ref, created_at)
        VALUES (?, 'payment', ?, ?, ?)
      `).run(user.id, amount, transactionRef, Date.now());

      // Create notification
      db.prepare(`
        INSERT INTO notifications(user_id, title, body, created_at)
        VALUES (?, ?, ?, ?)
      `).run(user.id, 'Booking confirmed', `Your booking for trip ${tripAvailability ? ' ' : ''} is confirmed. QR ticket will be generated.`, Date.now());

      // Record commission for platform admin (simple fixed amount)
      db.prepare(`
        INSERT INTO commission_records(company_id, amount, ref, created_at)
        VALUES (?, ?, ?, ?)
      `).run(
        // Get company_id from the trip's vehicle
        db.prepare('SELECT company_id FROM vehicles WHERE id = ?').get(
          db.prepare('SELECT vehicle_id FROM trips WHERE id = ?').get(hold.trip_id).vehicle_id
        ) || 0,
        amount,
        transactionRef,
        Date.now()
      );

      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }

    // Generate QR ticket after successful booking
    const qrRef = 'QR-' + Math.floor(1e7 + Math.random() * 9e7);
    const qrExpiresAt = Date.now() + 24 * 60 * 60 * 1000; // 24 hours validity

    db.prepare(`
      INSERT INTO qr_tickets(id, booking_id, passenger_id, qr_ref, expiry, used, created_at)
      VALUES (?, ?, ?, ?, ?, 0, ?)
    `).run(`QT-${holdId}`, holdId, user.id, qrRef, qrExpiresAt, Date.now());

    return {
      bookingId: holdId,
      status: 'CONFIRMED',
      fare: amount,
      transactionRef,
      qrTicket: {
        ref: qrRef,
        expiry: qrExpiresAt,
        message: 'Scan this QR code at the bus boarding point.',
      },
      seatHoldDetails: {
        seatCount: hold.seatCount,
        message: 'Seats confirmed. Please arrive at the boarding point on time.',
      },
    };
  });

  // Cancel a booking hold
  r.post('/api/bookings/cancel', ['passenger'], ({ user, body }) => {
    const { holdId } = body;

    if (!holdId) {
      fail(400, 'holdId required');
    }

    const hold = db.prepare('SELECT * FROM bookings WHERE id = ? AND passenger_id = ?').get(holdId, user.id);

    if (!hold) {
      fail(404, 'Booking hold not found');
    }

    if (hold.status !== 'HOLD') {
      fail(400, 'Booking is not in HOLD status');
    }

    if (hold.hold_expiry < Date.now()) {
      db.prepare('UPDATE bookings SET status = \'EXPIRED\' WHERE id = ?').run(holdId);
      fail(410, 'Booking hold has already expired');
    }

    // Mark as cancelled
    db.prepare('UPDATE bookings SET status = \'CANCELLED\' WHERE id = ?').run(holdId);

    // Release the seat holds (mark as available)
    db.prepare('UPDATE seat_holds SET status = \'AVAILABLE\' WHERE booking_id = ?').run(holdId);

    // Create notification
    db.prepare(`
      INSERT INTO notifications(user_id, title, body, created_at)
      VALUES (?, ?, ?, ?)
    `).run(user.id, 'Booking cancelled', 'Your booking has been cancelled. Seats have been released.', Date.now());

    return {
      bookingId: holdId,
      status: 'CANCELLED',
      message: 'Booking cancelled successfully. Seats have been released.',
    };
  });

  // Get passenger's bookings (upcoming and past)
  r.get('/api/bookings', ['passenger'], ({ user }) => {
    const bookings = db.prepare(`
      SELECT b.id, b.trip_id, b.seat_count, b.status, b.hold_expiry, b.confirmed_at,
             t.fare, r.code as route_code, r.name_en, r.name_ar,
             v.code as vehicle_code, DATE(t.departure) as trip_date
      FROM bookings b
      JOIN trips t ON b.trip_id = t.id
      JOIN routes r ON r.id = t.route_id
      JOIN vehicles v ON v.id = t.vehicle_id
      WHERE b.passenger_id = ?
      ORDER BY b.created_at DESC
    `).all(user.id);

    // Enhance with availability info
    const enhanced = bookings.map(b => {
      const seats = db.prepare('SELECT COUNT(*) as count FROM seat_holds WHERE booking_id = ? AND status = \'CONFIRMED\'').get(b.id);
      return {
        ...b,
        seatCount: seats?.count || 0,
        statusDisplay: b.status,
      };
    });

    return enhanced;
  });
};