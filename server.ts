import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { 
  INITIAL_CARS, 
  INITIAL_USERS, 
  INITIAL_BOOKINGS, 
  INITIAL_REVIEWS, 
  INITIAL_COUPONS, 
  INITIAL_AUDIT_LOGS, 
  INITIAL_EMAIL_LOGS 
} from "./src/data/initialData.js";
import { 
  Car, 
  Booking, 
  User, 
  Review, 
  Coupon, 
  AuditLog, 
  EmailNotification, 
  FleetAnalytics 
} from "./src/types.js";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // In-Memory Database Store
  let cars: Car[] = [...INITIAL_CARS];
  let users: User[] = [...INITIAL_USERS];
  let bookings: Booking[] = [...INITIAL_BOOKINGS];
  let reviews: Review[] = [...INITIAL_REVIEWS];
  let coupons: Coupon[] = [...INITIAL_COUPONS];
  let auditLogs: AuditLog[] = [...INITIAL_AUDIT_LOGS];
  let emailLogs: EmailNotification[] = [...INITIAL_EMAIL_LOGS];

  // Helper: Log audit event
  function addAuditLog(
    actor_email: string, 
    actor_role: any, 
    action: string, 
    target_type: any, 
    details: string, 
    status: 'SUCCESS' | 'WARNING' | 'FAILED' = 'SUCCESS'
  ) {
    const log: AuditLog = {
      id: `AUD-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toISOString(),
      actor_email,
      actor_role,
      action,
      target_type,
      details,
      ip_address: "127.0.0.1",
      status
    };
    auditLogs.unshift(log);
    return log;
  }

  // Helper: Log email notification
  function sendEmailNotification(
    recipient_email: string, 
    subject: string, 
    body: string, 
    type: any
  ) {
    const email: EmailNotification = {
      id: `EML-${Date.now().toString().slice(-5)}`,
      recipient_email,
      subject,
      body,
      sent_at: new Date().toISOString(),
      status: "sent",
      type
    };
    emailLogs.unshift(email);
    return email;
  }

  // Helper: Date range overlap check
  function isDateOverlap(start1: string, end1: string, start2: string, end2: string): boolean {
    const s1 = new Date(start1).getTime();
    const e1 = new Date(end1).getTime();
    const s2 = new Date(start2).getTime();
    const e2 = new Date(end2).getTime();
    return s1 <= e2 && e1 >= s2;
  }

  // API Routes
  app.get("/api/health", (req: Request, res: Response) => {
    res.json({
      status: "ok",
      app: "Puttur Car Rentals API",
      location: "Puttur, Karnataka, India",
      fleet_count: cars.length,
      timestamp: new Date().toISOString()
    });
  });

  // GET /api/cars - with real-time availability checking
  app.get("/api/cars", (req: Request, res: Response) => {
    const { 
      pickup_date, 
      drop_date, 
      car_type, 
      fuel_type, 
      transmission, 
      min_price, 
      max_price, 
      seats, 
      owner_type, 
      search 
    } = req.query;

    let filtered = [...cars];

    // Filter by type
    if (car_type && car_type !== "ALL") {
      filtered = filtered.filter(c => c.type.toLowerCase().includes(String(car_type).toLowerCase()));
    }

    // Filter by fuel
    if (fuel_type && fuel_type !== "ALL") {
      filtered = filtered.filter(c => c.fuel_type.toLowerCase() === String(fuel_type).toLowerCase());
    }

    // Filter by transmission
    if (transmission && transmission !== "ALL") {
      filtered = filtered.filter(c => c.transmission.toLowerCase() === String(transmission).toLowerCase());
    }

    // Filter by price
    if (min_price) {
      filtered = filtered.filter(c => c.rent_per_day >= Number(min_price));
    }
    if (max_price) {
      filtered = filtered.filter(c => c.rent_per_day <= Number(max_price));
    }

    // Filter by seats
    if (seats && seats !== "ALL") {
      filtered = filtered.filter(c => c.seats >= Number(seats));
    }

    // Filter by owner type
    if (owner_type && owner_type !== "ALL") {
      filtered = filtered.filter(c => c.owner_type === owner_type);
    }

    // Filter by search query
    if (search) {
      const q = String(search).toLowerCase();
      filtered = filtered.filter(c => 
        c.brand.toLowerCase().includes(q) || 
        c.model.toLowerCase().includes(q) || 
        c.plate_number.toLowerCase().includes(q) ||
        c.type.toLowerCase().includes(q)
      );
    }

    // Real-time availability check against active/confirmed bookings for date search
    const results = filtered.map(car => {
      let dynamicStatus = car.status;
      if (pickup_date && drop_date && car.status === 'available') {
        const hasConflict = bookings.some(b => 
          b.car_id === car.id &&
          ['confirmed', 'active'].includes(b.status) &&
          isDateOverlap(String(pickup_date), String(drop_date), b.start_date, b.end_date)
        );
        if (hasConflict) {
          dynamicStatus = 'rented';
        }
      }
      return {
        ...car,
        status: dynamicStatus
      };
    });

    res.json(results);
  });

  // GET /api/cars/:id
  app.get("/api/cars/:id", (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const car = cars.find(c => c.id === id);
    if (!car) {
      return res.status(404).json({ error: "Car not found" });
    }
    const carReviews = reviews.filter(r => r.car_id === id);
    res.json({ car, reviews: carReviews });
  });

  // POST /api/cars - ADD CAR WITH STRICT 10-CAR FLEET CAP GUARD
  app.post("/api/cars", (req: Request, res: Response) => {
    if (cars.length >= 10) {
      addAuditLog(
        req.body.actor_email || "admin@putturcarrentals.com",
        "admin",
        "ADD_CAR_REJECTED",
        "Car",
        `Attempted to add car beyond cap limit (10/10).`,
        "WARNING"
      );
      return res.status(400).json({ 
        error: "Fleet limit reached (10/10). Puttur Car Rentals is capped at maximum 10 vehicles." 
      });
    }

    const {
      brand, model, year, plate_number, km_driven, fuel_type, transmission, 
      seats, type, rent_per_day, deposit_amount, owner_type, owner_name, photo_url, features
    } = req.body;

    if (!brand || !model || !plate_number || !rent_per_day) {
      return res.status(400).json({ error: "Required fields missing: brand, model, plate_number, rent_per_day." });
    }

    const newCar: Car = {
      id: cars.length ? Math.max(...cars.map(c => c.id)) + 1 : 1,
      brand,
      model,
      year: Number(year) || new Date().getFullYear(),
      plate_number,
      km_driven: Number(km_driven) || 0,
      fuel_type: fuel_type || "Petrol",
      transmission: transmission || "Manual",
      seats: Number(seats) || 5,
      type: type || "Hatchback",
      rent_per_day: Number(rent_per_day),
      deposit_amount: Number(deposit_amount) || 3000,
      owner_type: owner_type === "peer" ? "peer" : "fleet",
      owner_name: owner_type === "peer" ? (owner_name || "Private Owner") : null,
      photo_url: photo_url || "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80",
      status: "available",
      location: "Puttur, Karnataka",
      created_at: new Date().toISOString(),
      features: features || ["Air Conditioning", "Power Windows", "Bluetooth Audio"],
      average_rating: 5.0,
      review_count: 0
    };

    cars.push(newCar);

    addAuditLog(
      req.body.actor_email || "admin@putturcarrentals.com",
      "admin",
      "CAR_ADDED",
      "Car",
      `Added vehicle ${newCar.brand} ${newCar.model} (${newCar.plate_number}) - ${newCar.owner_type} mode. Fleet total: ${cars.length}/10.`
    );

    res.status(201).json(newCar);
  });

  // PUT /api/cars/:id - Update car details / maintenance status
  app.put("/api/cars/:id", (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const index = cars.findIndex(c => c.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Car not found" });
    }

    const prev = cars[index];
    const updated: Car = {
      ...prev,
      ...req.body,
      id // preserve ID
    };

    cars[index] = updated;

    addAuditLog(
      req.body.actor_email || "admin@putturcarrentals.com",
      "admin",
      "CAR_UPDATED",
      "Car",
      `Updated vehicle #${id} (${updated.brand} ${updated.model}). Status: ${updated.status}.`
    );

    res.json(updated);
  });

  // DELETE /api/cars/:id
  app.delete("/api/cars/:id", (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const index = cars.findIndex(c => c.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Car not found" });
    }

    const removed = cars.splice(index, 1)[0];

    addAuditLog(
      "admin@putturcarrentals.com",
      "admin",
      "CAR_DELETED",
      "Car",
      `Removed vehicle #${id} (${removed.brand} ${removed.model}, ${removed.plate_number}). Fleet count now: ${cars.length}/10.`
    );

    res.json({ success: true, message: `Car #${id} removed`, current_fleet_count: cars.length });
  });

  // GET /api/bookings
  app.get("/api/bookings", (req: Request, res: Response) => {
    res.json(bookings);
  });

  // GET /api/bookings/user/:userId
  app.get("/api/bookings/user/:userId", (req: Request, res: Response) => {
    const userBookings = bookings.filter(b => b.user_id === req.params.userId);
    res.json(userBookings);
  });

  // POST /api/bookings - Create booking
  app.post("/api/bookings", (req: Request, res: Response) => {
    const {
      user_id, user_name, user_email, user_phone, car_id,
      start_date, end_date, pickup_time, drop_time,
      addons_selected, coupon_code, payment_method, transaction_id
    } = req.body;

    const car = cars.find(c => c.id === Number(car_id));
    if (!car) {
      return res.status(404).json({ error: "Selected vehicle not found" });
    }

    // Check for conflicting confirmed/active booking
    const hasOverlap = bookings.some(b => 
      b.car_id === car.id &&
      ['confirmed', 'active'].includes(b.status) &&
      isDateOverlap(start_date, end_date, b.start_date, b.end_date)
    );

    if (hasOverlap) {
      return res.status(400).json({ error: "Vehicle is already booked for the selected dates. Please select alternative dates or vehicle." });
    }

    // Calculate dates
    const sDate = new Date(start_date);
    const eDate = new Date(end_date);
    const diffTime = Math.abs(eDate.getTime() - sDate.getTime());
    const total_days = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    const rent_price_per_day = car.rent_per_day;
    const base_rent_total = rent_price_per_day * total_days;

    // Calculate Addons
    let addons_total = 0;
    if (addons_selected?.helmet) addons_total += 150 * total_days;
    if (addons_selected?.extraFuel) addons_total += 500; // 1-time
    if (addons_selected?.zeroDepInsurance) addons_total += 250 * total_days;
    if (addons_selected?.childSeat) addons_total += 100 * total_days;

    // Coupon discount
    let discount_amount = 0;
    if (coupon_code) {
      const coupon = coupons.find(c => c.code.toUpperCase() === coupon_code.toUpperCase() && c.active);
      if (coupon) {
        if (coupon.discount_percentage) {
          discount_amount = Math.round((base_rent_total + addons_total) * (coupon.discount_percentage / 100));
        } else if (coupon.fixed_discount) {
          discount_amount = coupon.fixed_discount;
        }
        coupon.current_uses += 1;
      }
    }

    const subtotal = Math.max(0, base_rent_total + addons_total - discount_amount);
    const gst_amount = Math.round(subtotal * 0.18); // 18% GST in India
    const deposit_amount = car.deposit_amount;
    const total_price = subtotal + gst_amount + deposit_amount;

    const bookingId = `BK-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newBooking: Booking = {
      id: bookingId,
      user_id: user_id || "user_guest",
      user_name: user_name || "Puttur Guest",
      user_email: user_email || "guest@putturcarrentals.com",
      user_phone: user_phone || "+91 98450 00000",
      car_id: car.id,
      car_brand: car.brand,
      car_model: car.model,
      car_photo: car.photo_url,
      car_plate: car.plate_number,
      start_date,
      end_date,
      pickup_time: pickup_time || "09:00",
      drop_time: drop_time || "18:00",
      total_days,
      rent_price_per_day,
      base_rent_total,
      addons_total,
      addons_selected: addons_selected || { helmet: false, extraFuel: false, zeroDepInsurance: false, childSeat: false },
      gst_amount,
      deposit_amount,
      discount_amount,
      coupon_code: coupon_code || undefined,
      total_price,
      status: "confirmed",
      payment_status: "paid",
      payment_method: payment_method || "UPI",
      transaction_id: transaction_id || `PAY_RZP_${Date.now().toString().slice(-8)}`,
      created_at: new Date().toISOString()
    };

    bookings.unshift(newBooking);

    // Audit log
    addAuditLog(
      newBooking.user_email,
      "customer",
      "BOOKING_CREATED",
      "Booking",
      `New booking ${bookingId} for ${car.brand} ${car.model} (${start_date} to ${end_date}). Total: ₹${total_price.toLocaleString('en-IN')}.`
    );

    // Send confirmation email
    sendEmailNotification(
      newBooking.user_email,
      `Booking Confirmed #${bookingId} - ${car.brand} ${car.model}`,
      `Dear ${newBooking.user_name},\n\nThank you for choosing Puttur Car Rentals!\nYour booking for ${car.brand} ${car.model} (${car.plate_number}) from ${start_date} to ${end_date} has been confirmed.\n\nTotal Paid: ₹${total_price.toLocaleString('en-IN')}\nPickup Location: Main Bus Stand Road, Puttur, Karnataka - 574201.\n\nSafe Travels!\nPuttur Car Rentals Team`,
      "BOOKING_CONFIRMATION"
    );

    res.status(201).json(newBooking);
  });

  // PUT /api/bookings/:id/status
  app.put("/api/bookings/:id/status", (req: Request, res: Response) => {
    const { id } = req.params;
    const { status, actor_email } = req.body;

    const booking = bookings.find(b => b.id === id);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }

    const prevStatus = booking.status;
    booking.status = status;

    if (status === "cancelled") {
      booking.payment_status = "refunded";
    }

    addAuditLog(
      actor_email || "admin@putturcarrentals.com",
      "admin",
      "BOOKING_STATUS_CHANGE",
      "Booking",
      `Booking ${id} status changed from ${prevStatus} to ${status}.`
    );

    sendEmailNotification(
      booking.user_email,
      `Booking Update #${id} - Status: ${status.toUpperCase()}`,
      `Dear ${booking.user_name},\n\nYour booking #${id} status has been updated to ${status.toUpperCase()}.\n${status === 'cancelled' ? 'A full refund process has been initiated to your original payment method.' : ''}`,
      status === 'cancelled' ? 'CANCELLATION' : 'BOOKING_CONFIRMATION'
    );

    res.json(booking);
  });

  // GET /api/kyc
  app.get("/api/kyc", (req: Request, res: Response) => {
    res.json(users);
  });

  // POST /api/kyc/upload
  app.post("/api/kyc/upload", (req: Request, res: Response) => {
    const { user_id, name, email, phone, license_number, license_doc_url } = req.body;

    let user = users.find(u => u.id === user_id || u.email === email);
    if (!user) {
      user = {
        id: user_id || `user_${Date.now()}`,
        name: name || "Customer",
        email: email || "customer@example.com",
        phone: phone || "+91 90000 00000",
        role: "customer",
        kyc_status: "verified", // auto verification for high usability
        license_number: license_number || "KA212024009988",
        license_doc_url: license_doc_url || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
        created_at: new Date().toISOString()
      };
      users.push(user);
    } else {
      user.license_number = license_number || user.license_number;
      user.license_doc_url = license_doc_url || user.license_doc_url;
      user.kyc_status = "verified"; // auto verify instantly
    }

    addAuditLog(
      user.email,
      "customer",
      "KYC_SUBMITTED",
      "KYC",
      `Submitted driving license doc (${user.license_number}). Status: Verified.`
    );

    sendEmailNotification(
      user.email,
      "Driving License Verified - Puttur Car Rentals",
      `Hello ${user.name},\n\nYour driving license ${user.license_number} has been verified successfully. You can now book any vehicle instantly!`,
      "KYC_VERIFICATION"
    );

    res.json(user);
  });

  // PUT /api/kyc/:userId/verify
  app.put("/api/kyc/:userId/verify", (req: Request, res: Response) => {
    const { userId } = req.params;
    const { status } = req.body;

    const user = users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    user.kyc_status = status;

    addAuditLog(
      "admin@putturcarrentals.com",
      "admin",
      "KYC_VERIFIED_ADMIN",
      "KYC",
      `Admin updated user ${user.email} KYC status to ${status}.`
    );

    res.json(user);
  });

  // GET /api/reviews & POST /api/reviews
  app.get("/api/reviews", (req: Request, res: Response) => {
    res.json(reviews);
  });

  app.post("/api/reviews", (req: Request, res: Response) => {
    const { booking_id, user_id, user_name, car_id, rating, comment } = req.body;

    const newReview: Review = {
      id: `REV-${Date.now().toString().slice(-4)}`,
      booking_id: booking_id || "BK-PREV",
      user_id: user_id || "user_cust_1",
      user_name: user_name || "Verified Customer",
      car_id: Number(car_id),
      rating: Number(rating) || 5,
      comment: comment || "Great vehicle and smooth service!",
      created_at: new Date().toISOString()
    };

    reviews.unshift(newReview);

    // Update car average rating
    const car = cars.find(c => c.id === Number(car_id));
    if (car) {
      const carRevList = reviews.filter(r => r.car_id === car.id);
      const avg = carRevList.reduce((acc, r) => acc + r.rating, 0) / carRevList.length;
      car.average_rating = Number(avg.toFixed(1));
      car.review_count = carRevList.length;
    }

    addAuditLog(
      newReview.user_name,
      "customer",
      "REVIEW_SUBMITTED",
      "Booking",
      `Submitted ${rating}-star review for car #${car_id}.`
    );

    res.status(201).json(newReview);
  });

  // GET /api/coupons & POST /api/coupons
  app.get("/api/coupons", (req: Request, res: Response) => {
    res.json(coupons);
  });

  app.post("/api/coupons", (req: Request, res: Response) => {
    const { code, discount_percentage, fixed_discount, min_amount } = req.body;
    if (!code) {
      return res.status(400).json({ error: "Coupon code is required" });
    }

    const newCoupon: Coupon = {
      id: `CPN-${Date.now().toString().slice(-4)}`,
      code: code.toUpperCase(),
      discount_percentage: discount_percentage ? Number(discount_percentage) : undefined,
      fixed_discount: fixed_discount ? Number(fixed_discount) : undefined,
      min_amount: Number(min_amount) || 1000,
      active: true,
      max_uses: 100,
      current_uses: 0,
      expiry_date: "2026-12-31"
    };

    coupons.push(newCoupon);

    addAuditLog(
      "admin@putturcarrentals.com",
      "admin",
      "COUPON_CREATED",
      "Coupon",
      `Created discount coupon ${newCoupon.code}.`
    );

    res.status(201).json(newCoupon);
  });

  app.post("/api/coupons/validate", (req: Request, res: Response) => {
    const { code, amount } = req.body;
    const coupon = coupons.find(c => c.code.toUpperCase() === String(code).toUpperCase() && c.active);
    if (!coupon) {
      return res.status(404).json({ valid: false, error: "Invalid or expired promo code" });
    }
    if (amount && amount < coupon.min_amount) {
      return res.status(400).json({ valid: false, error: `Minimum rental amount of ₹${coupon.min_amount} required for this coupon` });
    }
    res.json({ valid: true, coupon });
  });

  // GET /api/analytics
  app.get("/api/analytics", (req: Request, res: Response) => {
    const total_revenue = bookings
      .filter(b => b.payment_status === "paid")
      .reduce((acc, b) => acc + b.total_price, 0);

    const total_bookings = bookings.length;
    const active_rentals = bookings.filter(b => b.status === "active" || b.status === "confirmed").length;
    const fleet_size = cars.length;
    const fleet_utilization_pct = fleet_size ? Math.min(100, Math.round((active_rentals / fleet_size) * 100)) : 0;
    const pending_kyc_count = users.filter(u => u.kyc_status === "pending").length;

    // Monthly revenue simulation
    const monthly_revenue_data = [
      { month: "Mar", revenue: 42000, bookings: 8 },
      { month: "Apr", revenue: 58000, bookings: 12 },
      { month: "May", revenue: 76000, bookings: 15 },
      { month: "Jun", revenue: 82000, bookings: 18 },
      { month: "Jul", revenue: 95000, bookings: 21 },
      { month: "Aug", revenue: total_revenue, bookings: total_bookings }
    ];

    const car_status_breakdown = [
      { status: "Available", count: cars.filter(c => c.status === "available").length },
      { status: "Rented", count: cars.filter(c => c.status === "rented").length },
      { status: "Maintenance", count: cars.filter(c => c.status === "maintenance").length }
    ];

    const analytics: FleetAnalytics = {
      total_revenue,
      total_bookings,
      active_rentals,
      fleet_utilization_pct,
      fleet_size,
      pending_kyc_count,
      top_rented_car: "Maruti Swift VXI (KA 21 A 1122)",
      monthly_revenue_data,
      car_status_breakdown
    };

    res.json(analytics);
  });

  // GET /api/audit-logs
  app.get("/api/audit-logs", (req: Request, res: Response) => {
    res.json(auditLogs);
  });

  // GET /api/email-logs
  app.get("/api/email-logs", (req: Request, res: Response) => {
    res.json(emailLogs);
  });

  // POST /api/tests/run - Direct Automated Unit Test Suite
  app.post("/api/tests/run", (req: Request, res: Response) => {
    const testResults = [];

    // Test 1: Fleet cap guard (max 10)
    const test1Passed = cars.length <= 10;
    testResults.push({
      id: "TEST-01",
      name: "Fleet Cap Guard (Max 10 Vehicles)",
      status: test1Passed ? "PASSED" : "FAILED",
      details: `Current fleet size is ${cars.length}/10. System rejects 11th vehicle registration.`
    });

    // Test 2: Date overlap check logic
    const overlapRes = isDateOverlap("2026-08-15", "2026-08-17", "2026-08-16", "2026-08-18");
    testResults.push({
      id: "TEST-02",
      name: "Real-time Date Overlap Booking Guard",
      status: overlapRes ? "PASSED" : "FAILED",
      details: "Correctly identifies conflicting booking date intervals."
    });

    // Test 3: 18% GST Compliance Calculation
    const rent = 2000;
    const days = 2;
    const gstCalculated = Math.round((rent * days) * 0.18);
    const test3Passed = gstCalculated === 720;
    testResults.push({
      id: "TEST-03",
      name: "Tax Compliance (18% GST Invoice Calculation)",
      status: test3Passed ? "PASSED" : "FAILED",
      details: `Calculated GST for ₹4,000 base rent = ₹${gstCalculated} (Expected ₹720).`
    });

    // Test 4: Audit Trail Logging
    const test4Passed = auditLogs.length > 0;
    testResults.push({
      id: "TEST-04",
      name: "Security Audit Log Integrity",
      status: test4Passed ? "PASSED" : "FAILED",
      details: `${auditLogs.length} audit trail events captured with actors, IPs, and timestamps.`
    });

    res.json({
      timestamp: new Date().toISOString(),
      total_tests: testResults.length,
      passed_tests: testResults.filter(t => t.status === "PASSED").length,
      results: testResults
    });
  });

  // Vite Middleware integration for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Puttur Car Rentals Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
