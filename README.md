# Railway Reservation Management System

Full-stack **Railway Reservation Management System** built with **Angular**, **Spring Boot (Java 21)**, and **MySQL 8**, following the project ER diagram and relational schema.

## Architecture

```text
Angular Frontend (http://localhost:4200)
        │
        ▼  REST API (JSON over HTTP)
Spring Boot Backend (http://localhost:8080/api)
        │
        ▼  Spring Data JPA / Hibernate
MySQL 8 Database (127.0.0.1:3306 / railway_reservation_db)
```

## Project Structure

```text
Railway-Reservation-System/
├── backend/
│   ├── database/
│   │   ├── schema.sql
│   │   └── sample_data.sql
│   ├── src/
│   │   ├── main/java/com/railway/
│   │   │   ├── config/
│   │   │   ├── controller/
│   │   │   ├── dto/
│   │   │   ├── entity/
│   │   │   ├── exception/
│   │   │   ├── repository/
│   │   │   ├── service/
│   │   │   └── RailwayApplication.java
│   │   └── main/resources/
│   │       └── application.properties
│   ├── pom.xml
│   ├── mvnw
│   └── mvnw.cmd
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/
│   │   │   ├── models/
│   │   │   ├── pages/
│   │   │   ├── services/
│   │   │   ├── app.config.ts
│   │   │   └── app.routes.ts
│   │   ├── assets/
│   │   └── styles.css
│   ├── angular.json
│   ├── package.json
│   └── tsconfig.json
├── .gitignore
└── README.md
```

## Database Design (11 Tables)

- `passenger` — stores `date_of_birth` directly and embedded composite `Address` (`house_number`, `street`, `city`, `state`, `pin_code`). Age is computed dynamically from `date_of_birth` (no `passenger_age` column).
- `passenger_phone` — multivalued `Phone` attribute for `passenger`.
- `passenger_language` — multivalued `Language` attribute for `passenger`.
- `booking` — `PASSENGER 1:N BOOKING`. `Journey_Duration` is a derived attribute computed dynamically from associated tickets' `platform_allocation` timings when sufficient timing data exists.
- `train` — train fleet details (`train_name`, `train_type`, `total_coaches`).
- `station` — technical primary key `station_id`, with independent `station_name` and `station_location`.
- `station_facility` — multivalued `Facilities` connected directly to `station`.
- `train_station` — junction table for `TRAIN M:N STATION` (`STOPS_AT`).
- `platform_allocation` — `STATION 1:N PLATFORM_ALLOCATION` with `arrival_time`, `departure_time`, and `allocated_date`.
- `ticket` — `BOOKING 1:N TICKET`, `TRAIN 1:N TICKET`, and `TICKET N:1 PLATFORM_ALLOCATION`.
- `ticket_pnr` — multivalued unique `PNR` attribute for `ticket`.

## Prerequisites

- **Java JDK 21**
- **Node.js & npm** + **Angular CLI** (`ng`)
- **MySQL Server 8** running on `127.0.0.1:3306`

Database settings are preconfigured in `backend/src/main/resources/application.properties`. On startup, Spring Boot automatically creates `railway_reservation_db` if it does not exist, creates/updates the tables via Hibernate, and seeds initial sample data only when the database is empty.

## Running the Application

### 1. Start the Spring Boot Backend

```cmd
cd backend
mvnw.cmd spring-boot:run
```

Backend runs at `http://localhost:8080`.

### 2. Start the Angular Frontend

```cmd
cd frontend
npm install
ng serve
```

Frontend runs at `http://localhost:4200`.

## REST API Endpoints

- `GET /api/dashboard`
- `GET/POST /api/passengers`, `GET/PUT/DELETE /api/passengers/{id}`, `POST/DELETE /api/passengers/{id}/phones`, `POST/DELETE /api/passengers/{id}/languages`
- `GET/POST /api/bookings`, `GET/PUT/DELETE /api/bookings/{id}`
- `GET/POST /api/trains`, `GET/PUT/DELETE /api/trains/{id}`, `POST/DELETE /api/trains/{id}/stations/{stationId}`
- `GET/POST /api/stations`, `GET/PUT/DELETE /api/stations/{id}`, `POST/DELETE /api/stations/{id}/facilities`
- `GET/POST /api/tickets`, `GET/PUT/DELETE /api/tickets/{id}`, `POST/DELETE /api/tickets/{id}/pnrs`
- `GET/POST /api/platform-allocations`, `GET/PUT/DELETE /api/platform-allocations/{id}`, `POST/DELETE /api/platform-allocations/{id}/tickets/{ticketId}`

## Frontend Modules

1. **Dashboard** (`/dashboard`) — live counts across all 6 main entities, recent bookings, and booking/ticket status summaries.
2. **Passengers** (`/passengers`) — full CRUD, search, composite address, multivalued phones & languages, and dynamic age calculation from DOB.
3. **Bookings** (`/bookings`) — full CRUD, search, passenger selection, status updates, and derived `Journey_Duration`.
4. **Trains** (`/trains`) — full CRUD, search, and `Train` ↔ `Station` (`STOPS_AT`) M:N assignment.
5. **Stations** (`/stations`) — full CRUD, search, independent `Station_Name` & `Station_Location`, and multivalued facilities.
6. **Tickets & PNRs** (`/tickets`) — generate/edit/delete tickets, assign booking/train/platform allocation, manage multivalued PNRs, and search by Ticket ID or PNR.
7. **Platform Allocations** (`/platform-allocations`) — full CRUD, station & time window scheduling, and ticket association/dissociation.
