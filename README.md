# 🚌 AK Travel Partner — Bus Booking System

> Full-stack online bus booking platform inspired by RedBus, AbhiBus & MakeMyTrip.
> Built with **Java 17 + Spring Boot 3 + React 18 + MySQL 8**.

---

## 📋 Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [API Reference](#api-reference)
- [Default Credentials](#default-credentials)

---

## ✨ Features

### Passenger
- 🔍 Search buses by source, destination & date
- 💺 Visual interactive seat selection layout
- 🔒 Seat locking with 10-minute TTL (prevents double booking)
- 📋 Multi-passenger booking with passenger details
- 💳 Payment via UPI / Card / Net Banking / Wallet (Razorpay)
- 🎫 Auto PNR generation & e-ticket email confirmation
- ❌ Cancellation with dynamic refund policy
- 📜 Full booking history

### Operator
- 🚌 Add & manage bus fleet
- 🗓️ Create schedules (seats auto-generated on creation)
- 📊 View live seat availability per schedule

### Admin
- 📈 Real-time platform dashboard (revenue, bookings, users)
- ✅ Approve / reject operator registrations
- 🗺️ Manage routes across India

---

## 🛠 Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Backend    | Java 17, Spring Boot 3.2, Spring Security |
| Auth       | JWT (jjwt 0.11), BCrypt                |
| ORM        | Hibernate 6, Spring Data JPA            |
| Database   | MySQL 8                                 |
| Frontend   | React 18, React Router v6, TailwindCSS  |
| HTTP       | Axios                                   |
| Payment    | Razorpay (mock-ready)                  |
| Email      | JavaMail (Gmail SMTP)                  |
| DevOps     | Docker, Docker Compose, Nginx          |

---

## 📁 Project Structure

```
ak-travel-partner/
├── backend/
│   ├── src/main/java/com/aktravelpartner/
│   │   ├── config/          # Security, CORS, ModelMapper
│   │   ├── controller/      # REST Controllers (7 controllers)
│   │   ├── service/         # Business Logic (8 services)
│   │   ├── repository/      # JPA Repositories (9 repos)
│   │   ├── model/entity/    # JPA Entities (10 entities)
│   │   ├── model/enums/     # Role, BusType, SeatStatus, etc.
│   │   ├── dto/             # Request & Response DTOs
│   │   ├── security/        # JwtUtil, JwtAuthFilter
│   │   ├── exception/       # GlobalExceptionHandler
│   │   └── util/            # PNR, FareCalculator, CancellationPolicy
│   └── src/main/resources/
│       ├── application.properties
│       └── schema.sql
├── frontend/
│   └── src/
│       ├── pages/           # HomePage, Search, SeatSelect, Checkout, etc.
│       ├── components/      # Navbar, Footer, BusCard, SeatLayout
│       ├── services/        # API service modules
│       ├── context/         # AuthContext, BookingContext
│       └── utils/           # formatCurrency, formatDate, etc.
├── docker-compose.yml
└── README.md
```

---

## 🚀 Quick Start

### Option A — Docker (Recommended)

> **Ports used:**
> - Frontend → http://localhost:3000
> - Backend API → http://localhost:8081
> - MySQL → localhost:3307 (internal)
>
> If any of these ports conflict, edit `docker-compose.yml` and change the left side of the port mapping.
### Option A — Docker (Recommended)

```bash
git clone https://github.com/yourusername/ak-travel-partner.git
cd ak-travel-partner
docker-compose up --build
```
- Frontend: http://localhost:3000
- Backend API: http://localhost:8081

---

### Option B — Manual Setup

**1. Database**
```sql
CREATE DATABASE ak_travel_partner;
-- Run: backend/src/main/resources/schema.sql
```

**2. Backend**
```bash
cd backend
# Edit src/main/resources/application.properties (DB credentials, email)
mvn clean install
mvn spring-boot:run
```

**3. Frontend**
```bash
cd frontend
npm install --legacy-peer-deps
cp .env.example .env
npm start
```

---

## 🔗 API Reference

| Method | Endpoint                        | Auth     | Description                    |
|--------|---------------------------------|----------|--------------------------------|
| POST   | /api/v1/auth/register           | Public   | Register new user              |
| POST   | /api/v1/auth/login              | Public   | Login → JWT token              |
| GET    | /api/v1/buses/search            | Public   | Search buses                   |
| GET    | /api/v1/seats/schedule/{id}     | Public   | Get seat layout                |
| POST   | /api/v1/seats/lock              | User     | Lock selected seats            |
| POST   | /api/v1/bookings                | User     | Create booking                 |
| GET    | /api/v1/bookings/my             | User     | My bookings                    |
| PUT    | /api/v1/bookings/{id}/cancel    | User     | Cancel booking                 |
| POST   | /api/v1/payments/initiate       | User     | Create Razorpay order          |
| POST   | /api/v1/payments/verify         | User     | Verify & confirm payment       |
| POST   | /api/v1/operator/buses          | Operator | Add bus                        |
| POST   | /api/v1/operator/schedules      | Operator | Create schedule                |
| GET    | /api/v1/admin/dashboard         | Admin    | Platform stats                 |
| PUT    | /api/v1/admin/operators/{id}/approve | Admin | Approve operator          |

---

## 🔑 Default Credentials

| Role     | Email                          | Password     |
|----------|--------------------------------|--------------|
| Admin    | admin@aktravelpartner.com      | Admin@1234   |

> Register new Passenger or Operator accounts via /register

---

## 💰 Cancellation Policy

| Time Before Departure | Refund  |
|-----------------------|---------|
| 72+ hours             | 90%     |
| 48–72 hours           | 75%     |
| 24–48 hours           | 50%     |
| 4–24 hours            | 25%     |
| Less than 4 hours     | 0%      |

---

## 👨‍💻 Author

**Akash A K**
B.Tech Information Technology — Anna University, 2026
📧 your-email@example.com | 🌐 akashak328.github.io

---

> Built for client delivery. MNC-level architecture with clean separation of concerns,
> JWT security, dynamic seat locking, payment integration, and role-based access.
