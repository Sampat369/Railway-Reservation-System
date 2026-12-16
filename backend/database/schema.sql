CREATE DATABASE IF NOT EXISTS railway_reservation_db;
USE railway_reservation_db;

-- 1. PASSENGER (Date_of_Birth stored directly; Passenger_Age removed & computed dynamically; Address composite embedded)
CREATE TABLE IF NOT EXISTS passenger (
    passenger_id BIGINT NOT NULL AUTO_INCREMENT,
    first_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100) NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender VARCHAR(20) NOT NULL,
    email VARCHAR(150) NOT NULL,
    house_number VARCHAR(50) NOT NULL,
    street VARCHAR(150) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pin_code VARCHAR(20) NOT NULL,
    CONSTRAINT pk_passenger PRIMARY KEY (passenger_id),
    CONSTRAINT uk_passenger_email UNIQUE (email)
);

-- 2. PASSENGER_PHONE (Multivalued attribute Phone of PASSENGER)
CREATE TABLE IF NOT EXISTS passenger_phone (
    passenger_id BIGINT NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    CONSTRAINT pk_passenger_phone PRIMARY KEY (passenger_id, phone_number),
    CONSTRAINT fk_passenger_phone_passenger FOREIGN KEY (passenger_id)
        REFERENCES passenger (passenger_id) ON DELETE CASCADE
);

-- 3. PASSENGER_LANGUAGE (Multivalued attribute Language of PASSENGER)
CREATE TABLE IF NOT EXISTS passenger_language (
    passenger_id BIGINT NOT NULL,
    language_name VARCHAR(60) NOT NULL,
    CONSTRAINT pk_passenger_language PRIMARY KEY (passenger_id, language_name),
    CONSTRAINT fk_passenger_language_passenger FOREIGN KEY (passenger_id)
        REFERENCES passenger (passenger_id) ON DELETE CASCADE
);

-- 4. BOOKING (PASSENGER 1:N BOOKING; Journey_Duration is a derived attribute, not stored)
CREATE TABLE IF NOT EXISTS booking (
    booking_id BIGINT NOT NULL AUTO_INCREMENT,
    passenger_id BIGINT NOT NULL,
    booking_date DATE NOT NULL,
    journey_date DATE NOT NULL,
    booking_class VARCHAR(50) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(30) NOT NULL,
    CONSTRAINT pk_booking PRIMARY KEY (booking_id),
    CONSTRAINT fk_booking_passenger FOREIGN KEY (passenger_id)
        REFERENCES passenger (passenger_id)
);

-- 5. TRAIN
CREATE TABLE IF NOT EXISTS train (
    train_id BIGINT NOT NULL AUTO_INCREMENT,
    train_name VARCHAR(150) NOT NULL,
    train_type VARCHAR(60) NOT NULL,
    total_coaches INT NOT NULL,
    CONSTRAINT pk_train PRIMARY KEY (train_id)
);

-- 6. STATION (Technical PK Station_ID; Station_Location and Station_Name are independent attributes)
CREATE TABLE IF NOT EXISTS station (
    station_id BIGINT NOT NULL AUTO_INCREMENT,
    station_location VARCHAR(200) NOT NULL,
    station_name VARCHAR(150) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    CONSTRAINT pk_station PRIMARY KEY (station_id),
    CONSTRAINT uk_station_name_city UNIQUE (station_name, city)
);

-- 7. STATION_FACILITY (Multivalued attribute Facilities connected directly to STATION)
CREATE TABLE IF NOT EXISTS station_facility (
    station_id BIGINT NOT NULL,
    facility_name VARCHAR(100) NOT NULL,
    CONSTRAINT pk_station_facility PRIMARY KEY (station_id, facility_name),
    CONSTRAINT fk_station_facility_station FOREIGN KEY (station_id)
        REFERENCES station (station_id) ON DELETE CASCADE
);

-- 8. TRAIN_STATION (Junction table for TRAIN M:N STATION - STOPS_AT)
CREATE TABLE IF NOT EXISTS train_station (
    train_id BIGINT NOT NULL,
    station_id BIGINT NOT NULL,
    CONSTRAINT pk_train_station PRIMARY KEY (train_id, station_id),
    CONSTRAINT fk_train_station_train FOREIGN KEY (train_id)
        REFERENCES train (train_id) ON DELETE CASCADE,
    CONSTRAINT fk_train_station_station FOREIGN KEY (station_id)
        REFERENCES station (station_id) ON DELETE CASCADE
);

-- 9. PLATFORM_ALLOCATION (STATION 1:N PLATFORM_ALLOCATION)
CREATE TABLE IF NOT EXISTS platform_allocation (
    allocation_id BIGINT NOT NULL AUTO_INCREMENT,
    station_id BIGINT NOT NULL,
    arrival_time TIME NOT NULL,
    departure_time TIME NOT NULL,
    allocated_date DATE NOT NULL,
    CONSTRAINT pk_platform_allocation PRIMARY KEY (allocation_id),
    CONSTRAINT fk_allocation_station FOREIGN KEY (station_id)
        REFERENCES station (station_id)
);

-- 10. TICKET (BOOKING 1:N TICKET, TRAIN 1:N TICKET, TICKET N:1 PLATFORM_ALLOCATION)
CREATE TABLE IF NOT EXISTS ticket (
    ticket_id BIGINT NOT NULL AUTO_INCREMENT,
    booking_id BIGINT NOT NULL,
    train_id BIGINT NOT NULL,
    allocation_id BIGINT NULL,
    seat_number VARCHAR(20) NOT NULL,
    fare DECIMAL(10, 2) NOT NULL,
    status VARCHAR(30) NOT NULL,
    CONSTRAINT pk_ticket PRIMARY KEY (ticket_id),
    CONSTRAINT fk_ticket_booking FOREIGN KEY (booking_id)
        REFERENCES booking (booking_id) ON DELETE CASCADE,
    CONSTRAINT fk_ticket_train FOREIGN KEY (train_id)
        REFERENCES train (train_id),
    CONSTRAINT fk_ticket_allocation FOREIGN KEY (allocation_id)
        REFERENCES platform_allocation (allocation_id) ON DELETE SET NULL
);

-- 11. TICKET_PNR (Multivalued attribute PNR of TICKET)
CREATE TABLE IF NOT EXISTS ticket_pnr (
    pnr_id BIGINT NOT NULL AUTO_INCREMENT,
    ticket_id BIGINT NOT NULL,
    pnr_number VARCHAR(30) NOT NULL,
    CONSTRAINT pk_ticket_pnr PRIMARY KEY (pnr_id),
    CONSTRAINT uk_ticket_pnr_number UNIQUE (pnr_number),
    CONSTRAINT fk_ticket_pnr_ticket FOREIGN KEY (ticket_id)
        REFERENCES ticket (ticket_id) ON DELETE CASCADE
);
