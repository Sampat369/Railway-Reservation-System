USE railway_reservation_db;

-- Synchronized sample data matching DatabaseInitializer.java (safe manual script if database is empty)

INSERT INTO station (station_id, station_location, station_name, city, state) VALUES
(1, 'Majestic Railway Zone, Platform Complex A', 'KSR Bengaluru City', 'Bengaluru', 'Karnataka'),
(2, 'Park Town Heritage Terminal', 'MGR Chennai Central', 'Chennai', 'Tamil Nadu'),
(3, 'Fort Heritage Rail Precinct', 'Chhatrapati Shivaji Maharaj Terminus', 'Mumbai', 'Maharashtra'),
(4, 'Ajmeri Gate & Paharganj Concourse', 'New Delhi Railway Station', 'New Delhi', 'Delhi');

INSERT INTO station_facility (station_id, facility_name) VALUES
(1, 'Wi-Fi'), (1, 'Executive Lounge'), (1, 'Escalators'), (1, 'Digital Reservation Counter'), (1, 'Cloak Room'),
(2, 'Wi-Fi'), (2, 'AC Waiting Hall'), (2, 'Food Plaza'), (2, 'Medical Aid'), (2, 'Automated Ticket Vending'),
(3, 'Wi-Fi'), (3, 'Heritage Lounge'), (3, 'Dormitory'), (3, 'EV Shuttle Bay'),
(4, 'Wi-Fi'), (4, 'Executive Lounge'), (4, 'Retiring Rooms'), (4, 'Escalators'), (4, '24x7 Help Desk');

INSERT INTO train (train_id, train_name, train_type, total_coaches) VALUES
(1, 'Shatabdi Express 12008', 'Shatabdi', 18),
(2, 'Udyan Express 11302', 'Express', 22),
(3, 'Rajdhani Express 12952', 'Rajdhani', 20),
(4, 'Karnataka Express 12627', 'Superfast', 24);

INSERT INTO train_station (train_id, station_id) VALUES
(1, 1), (1, 2),
(2, 1), (2, 3),
(3, 3), (3, 4),
(4, 1), (4, 4);

INSERT INTO passenger (passenger_id, first_name, middle_name, last_name, date_of_birth, gender, email, house_number, street, city, state, pin_code) VALUES
(1, 'Aarav', 'S.', 'Kulkarni', '1996-04-14', 'Male', 'aarav.kulkarni@railmail.in', '#42', 'MG Road', 'Bengaluru', 'Karnataka', '560001'),
(2, 'Diya', NULL, 'Menon', '1999-11-08', 'Female', 'diya.menon@railmail.in', '18B', 'Anna Salai', 'Chennai', 'Tamil Nadu', '600002'),
(3, 'Rohan', 'Vikram', 'Deshmukh', '1988-07-22', 'Male', 'rohan.deshmukh@railmail.in', '704', 'Marine Drive', 'Mumbai', 'Maharashtra', '400020'),
(4, 'Ananya', NULL, 'Sharma', '2001-02-19', 'Female', 'ananya.sharma@railmail.in', '12', 'Connaught Circus', 'New Delhi', 'Delhi', '110001');

INSERT INTO passenger_phone (passenger_id, phone_number) VALUES
(1, '+91-9845011223'), (1, '+91-8022334455'),
(2, '+91-9840099887'), (2, '+91-4428154321'),
(3, '+91-9820144556'),
(4, '+91-9811223344'), (4, '+91-9811998877');

INSERT INTO passenger_language (passenger_id, language_name) VALUES
(1, 'Kannada'), (1, 'English'), (1, 'Hindi'),
(2, 'Tamil'), (2, 'Malayalam'), (2, 'English'),
(3, 'Marathi'), (3, 'Hindi'), (3, 'English'),
(4, 'Hindi'), (4, 'English'), (4, 'Punjabi');

INSERT INTO platform_allocation (allocation_id, station_id, arrival_time, departure_time, allocated_date) VALUES
(1, 1, '06:00:00', '06:15:00', '2026-12-20'),
(2, 2, '11:00:00', '11:15:00', '2026-12-20'),
(3, 1, '20:25:00', '20:40:00', '2026-12-22'),
(4, 3, '19:50:00', '20:10:00', '2026-12-23'),
(5, 4, '08:30:00', '08:45:00', '2026-12-24');

INSERT INTO booking (booking_id, passenger_id, booking_date, journey_date, booking_class, total_amount, status) VALUES
(1, 1, '2026-12-10', '2026-12-20', 'Executive Chair (EC)', 2450.00, 'CONFIRMED'),
(2, 2, '2026-12-12', '2026-12-22', 'AC 2 Tier (2A)', 3120.00, 'CONFIRMED'),
(3, 3, '2026-12-14', '2026-12-23', 'AC 3 Tier (3A)', 1890.00, 'WAITLISTED'),
(4, 4, '2026-12-15', '2026-12-25', 'Sleeper (SL)', 850.00, 'PENDING');

INSERT INTO ticket (ticket_id, booking_id, train_id, allocation_id, seat_number, fare, status) VALUES
(1, 1, 1, 1, 'C1-14', 1225.00, 'CONFIRMED'),
(2, 1, 1, 2, 'C1-15', 1225.00, 'CONFIRMED'),
(3, 2, 2, 3, 'A2-21', 3120.00, 'CONFIRMED'),
(4, 3, 3, 4, 'B4-08', 945.00, 'WAITLISTED'),
(5, 3, 3, 5, 'B4-09', 945.00, 'WAITLISTED');

INSERT INTO ticket_pnr (ticket_id, pnr_number) VALUES
(1, '4521890123'), (1, '4521890124'),
(2, '4521890999'),
(3, '6712340011'), (3, '6712340012'),
(4, '8192034451'),
(5, '8192034452'), (5, '8192034453');
