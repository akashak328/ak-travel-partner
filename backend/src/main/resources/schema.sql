-- ============================================================
-- AK TRAVEL PARTNER - DATABASE SCHEMA
-- MySQL 8.0+   |   Database: ak_travel_partner
-- ============================================================

CREATE DATABASE IF NOT EXISTS ak_travel_partner CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ak_travel_partner;

-- ── USERS ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name         VARCHAR(100)        NOT NULL,
    email             VARCHAR(150)        NOT NULL UNIQUE,
    password          VARCHAR(255)        NOT NULL,
    phone             VARCHAR(15)         NOT NULL UNIQUE,
    role              ENUM('ROLE_USER','ROLE_OPERATOR','ROLE_ADMIN') NOT NULL DEFAULT 'ROLE_USER',
    is_active         TINYINT(1)          NOT NULL DEFAULT 1,
    is_email_verified TINYINT(1)          NOT NULL DEFAULT 0,
    profile_picture   VARCHAR(500),
    created_at        DATETIME            DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME            DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email),
    INDEX idx_users_role  (role)
);

-- ── OPERATORS ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS operators (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    company_name        VARCHAR(150)        NOT NULL,
    email               VARCHAR(150)        NOT NULL UNIQUE,
    phone               VARCHAR(15)         NOT NULL UNIQUE,
    contact_person_name VARCHAR(100)        NOT NULL,
    gst_number          VARCHAR(20)         UNIQUE,
    pan_number          VARCHAR(20)         UNIQUE,
    address             TEXT,
    status              ENUM('PENDING','APPROVED','REJECTED','SUSPENDED') NOT NULL DEFAULT 'PENDING',
    password            VARCHAR(255)        NOT NULL,
    logo_url            VARCHAR(500),
    rating              DECIMAL(3,2),
    total_trips         INT                 DEFAULT 0,
    user_id             BIGINT,
    created_at          DATETIME            DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME            DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ── BUSES ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS buses (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    bus_number      VARCHAR(20)     NOT NULL UNIQUE,
    bus_name        VARCHAR(100)    NOT NULL,
    bus_type        ENUM('SEATER','SLEEPER','SEMI_SLEEPER','AC_SEATER','AC_SLEEPER','VOLVO','LUXURY') NOT NULL,
    total_seats     INT             NOT NULL,
    total_rows      INT             NOT NULL,
    seats_per_row   INT             NOT NULL,
    has_ac          TINYINT(1)      DEFAULT 0,
    has_wifi        TINYINT(1)      DEFAULT 0,
    has_usb_charging TINYINT(1)     DEFAULT 0,
    has_live_tracking TINYINT(1)    DEFAULT 0,
    has_blanket     TINYINT(1)      DEFAULT 0,
    has_water       TINYINT(1)      DEFAULT 0,
    has_entertainment TINYINT(1)    DEFAULT 0,
    is_active       TINYINT(1)      NOT NULL DEFAULT 1,
    operator_id     BIGINT          NOT NULL,
    created_at      DATETIME        DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (operator_id) REFERENCES operators(id) ON DELETE CASCADE,
    INDEX idx_buses_operator (operator_id)
);

-- ── ROUTES ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS routes (
    id                          BIGINT AUTO_INCREMENT PRIMARY KEY,
    source_city                 VARCHAR(100) NOT NULL,
    destination_city            VARCHAR(100) NOT NULL,
    source_state                VARCHAR(100),
    destination_state           VARCHAR(100),
    distance_km                 DECIMAL(8,2),
    estimated_duration_minutes  INT,
    is_active                   TINYINT(1)   NOT NULL DEFAULT 1,
    created_at                  DATETIME     DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_routes_src_dest (source_city, destination_city)
);

CREATE TABLE IF NOT EXISTS route_stops (
    route_id  BIGINT       NOT NULL,
    stop_name VARCHAR(150) NOT NULL,
    FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS route_dropping_points (
    route_id  BIGINT       NOT NULL,
    stop_name VARCHAR(150) NOT NULL,
    FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE
);

-- ── SCHEDULES ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS schedules (
    id                          BIGINT AUTO_INCREMENT PRIMARY KEY,
    bus_id                      BIGINT         NOT NULL,
    route_id                    BIGINT         NOT NULL,
    journey_date                DATE           NOT NULL,
    departure_time              TIME           NOT NULL,
    arrival_time                TIME           NOT NULL,
    estimated_duration_minutes  INT,
    base_fare                   DECIMAL(10,2)  NOT NULL,
    current_fare                DECIMAL(10,2)  NOT NULL,
    available_seats             INT            NOT NULL DEFAULT 0,
    is_active                   TINYINT(1)     NOT NULL DEFAULT 1,
    is_cancelled                TINYINT(1)     NOT NULL DEFAULT 0,
    created_at                  DATETIME       DEFAULT CURRENT_TIMESTAMP,
    updated_at                  DATETIME       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (bus_id)   REFERENCES buses(id)  ON DELETE CASCADE,
    FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE,
    INDEX idx_schedules_route_date (route_id, journey_date),
    INDEX idx_schedules_bus_date   (bus_id,   journey_date)
);

-- ── SEATS ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS seats (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    seat_number     VARCHAR(10)     NOT NULL,
    seat_row        INT             NOT NULL,
    seat_col        INT             NOT NULL,
    seat_type       VARCHAR(30)     NOT NULL,
    status          ENUM('AVAILABLE','BOOKED','LOCKED','LADIES_ONLY','DISABLED') NOT NULL DEFAULT 'AVAILABLE',
    lock_expires_at DATETIME,
    locked_by_user_id BIGINT,
    schedule_id     BIGINT          NOT NULL,
    updated_at      DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (schedule_id) REFERENCES schedules(id) ON DELETE CASCADE,
    INDEX idx_seats_schedule  (schedule_id),
    INDEX idx_seats_status    (status),
    UNIQUE KEY uk_seat_schedule (schedule_id, seat_number)
);

-- ── BOOKINGS ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS bookings (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    pnr_number      VARCHAR(20)     NOT NULL UNIQUE,
    user_id         BIGINT          NOT NULL,
    schedule_id     BIGINT          NOT NULL,
    base_fare       DECIMAL(10,2)   NOT NULL,
    taxes           DECIMAL(10,2)   NOT NULL,
    convenience_fee DECIMAL(10,2)   NOT NULL,
    total_amount    DECIMAL(10,2)   NOT NULL,
    status          ENUM('PENDING','CONFIRMED','CANCELLED','COMPLETED','FAILED') NOT NULL DEFAULT 'PENDING',
    boarding_point  VARCHAR(150),
    dropping_point  VARCHAR(150),
    contact_name    VARCHAR(100),
    contact_phone   VARCHAR(15),
    contact_email   VARCHAR(150),
    created_at      DATETIME        DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)     REFERENCES users(id)     ON DELETE CASCADE,
    FOREIGN KEY (schedule_id) REFERENCES schedules(id) ON DELETE CASCADE,
    INDEX idx_bookings_user   (user_id),
    INDEX idx_bookings_pnr    (pnr_number),
    INDEX idx_bookings_status (status)
);

CREATE TABLE IF NOT EXISTS booking_seats (
    booking_id  BIGINT       NOT NULL,
    seat_number VARCHAR(10)  NOT NULL,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

-- ── PASSENGERS ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS passengers (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    age         INT          NOT NULL,
    gender      VARCHAR(10)  NOT NULL,
    seat_number VARCHAR(10),
    id_type     VARCHAR(20),
    id_number   VARCHAR(50),
    booking_id  BIGINT       NOT NULL,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

-- ── PAYMENTS ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS payments (
    id                      BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id              BIGINT          NOT NULL UNIQUE,
    amount                  DECIMAL(10,2)   NOT NULL,
    payment_method          VARCHAR(30)     NOT NULL,
    status                  ENUM('PENDING','SUCCESS','FAILED','REFUNDED','PARTIALLY_REFUNDED') NOT NULL DEFAULT 'PENDING',
    razorpay_order_id       VARCHAR(100),
    razorpay_payment_id     VARCHAR(100),
    razorpay_signature      VARCHAR(255),
    transaction_id          VARCHAR(100),
    refund_amount           DECIMAL(10,2),
    refund_transaction_id   VARCHAR(100),
    refund_initiated_at     DATETIME,
    refund_completed_at     DATETIME,
    created_at              DATETIME        DEFAULT CURRENT_TIMESTAMP,
    updated_at              DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

-- ── CANCELLATIONS ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cancellations (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id          BIGINT          NOT NULL UNIQUE,
    reason              TEXT            NOT NULL,
    original_amount     DECIMAL(10,2)   NOT NULL,
    cancellation_charge DECIMAL(10,2)   NOT NULL,
    refund_amount       DECIMAL(10,2)   NOT NULL,
    cancellation_policy VARCHAR(255),
    cancelled_by        VARCHAR(20),
    cancelled_at        DATETIME        DEFAULT CURRENT_TIMESTAMP,
    refund_processed_at DATETIME,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

-- ══════════════════════════════════════════════════════════════════
-- SEED DATA — Passwords below are BCrypt hashed (strength 10)
-- Admin:    Admin@1234
-- Operator: Operator@1234
-- User:     User@1234
-- ══════════════════════════════════════════════════════════════════

-- Admin User
INSERT IGNORE INTO users (full_name, email, password, phone, role, is_active, is_email_verified)
VALUES (
  'AK Admin',
  'admin@aktravelpartner.com',
  '$2b$10$p4xR8QUydthOLXJ8xMoMmu70yA0vDLBB5OHao5toj31lHqyQB6c1S',
  '9000000001',
  'ROLE_ADMIN', 1, 1
);

-- Operator User
INSERT IGNORE INTO users (full_name, email, password, phone, role, is_active, is_email_verified)
VALUES (
  'Karthik Travels',
  'operator@aktravelpartner.com',
  '$2b$10$ZieUhVCkNe7CSJ81yzsMR.hc5QfyS37KoC8RtnakeymDyvipObdcC',
  '9000000002',
  'ROLE_OPERATOR', 1, 1
);

-- Passenger User
INSERT IGNORE INTO users (full_name, email, password, phone, role, is_active, is_email_verified)
VALUES (
  'Akash Kumar',
  'user@aktravelpartner.com',
  '$2b$10$zmojfF.sintZZtYV294LxOCL2YoM6SEgmcGWv3t09baSQV4r4/Cq.',
  '9000000003',
  'ROLE_USER', 1, 1
);

-- Operator Profile (APPROVED, linked to operator user)
-- Using SET @uid to avoid subquery-in-INSERT restriction on strict MySQL configs
SET @uid = (SELECT id FROM users WHERE email = 'operator@aktravelpartner.com');
INSERT IGNORE INTO operators (
  company_name, email, phone, contact_person_name,
  gst_number, status, password, rating, total_trips, user_id
)
VALUES (
  'Karthik Travels Pvt Ltd',
  'operator@aktravelpartner.com',
  '9000000002',
  'Karthik Selvam',
  '33AABCK1234F1Z5',
  'APPROVED',
  '$2b$10$ZieUhVCkNe7CSJ81yzsMR.hc5QfyS37KoC8RtnakeymDyvipObdcC',
  4.5, 320,
  @uid
);

-- Sample Routes (8 routes across India)
INSERT IGNORE INTO routes (source_city, source_state, destination_city, destination_state, distance_km, estimated_duration_minutes, is_active)
VALUES
  ('Chennai',    'Tamil Nadu',    'Bangalore',   'Karnataka',      350.0, 420, 1),
  ('Chennai',    'Tamil Nadu',    'Coimbatore',  'Tamil Nadu',     500.0, 480, 1),
  ('Bangalore',  'Karnataka',     'Hyderabad',   'Telangana',      570.0, 540, 1),
  ('Mumbai',     'Maharashtra',   'Pune',        'Maharashtra',    150.0, 180, 1),
  ('Delhi',      'Delhi',         'Jaipur',      'Rajasthan',      280.0, 300, 1),
  ('Hyderabad',  'Telangana',     'Vijayawada',  'Andhra Pradesh', 275.0, 300, 1),
  ('Coimbatore', 'Tamil Nadu',    'Chennai',     'Tamil Nadu',     500.0, 480, 1),
  ('Bangalore',  'Karnataka',     'Chennai',     'Tamil Nadu',     350.0, 420, 1);

SELECT 'AK Travel Partner database initialized successfully!' AS status;
