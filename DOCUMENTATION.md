Project: Tripzy
===============

**Overview**
- **Purpose:** Tripzy is a two-part web application (Backend + Frontend) for managing carriers, vehicles (planes), routes, trips, bookings, and payments.
- **Stack:** Node.js + Express + Mongoose (MongoDB) for backend; React (Vite) for frontend.

**Repository layout**
- **Backend/**: server, REST API routes and Mongoose models.
  - Key files:
    - [Backend/server.js](Backend/server.js)
    - [Backend/models/Booking.js](Backend/models/Booking.js)
    - [Backend/models/Flight.js](Backend/models/Flight.js)
    - [Backend/models/Trip.js](Backend/models/Trip.js)
    - [Backend/models/Vehicle.js](Backend/models/Vehicle.js)
    - [Backend/routes/bookings.js](Backend/routes/bookings.js)
    - [Backend/routes/flights.js](Backend/routes/flights.js)
    - [Backend/routes/vehicles.js](Backend/routes/vehicles.js)
    - [Backend/routes/trips.js](Backend/routes/trips.js)
    - [Backend/routes/authRoutes.js](Backend/routes/authRoutes.js)
    - [Backend/routes/airports.js](Backend/routes/airports.js)
    - [Backend/routes/payments.js](Backend/routes/payments.js)
    - [Backend/routes/adminRoutes.js](Backend/routes/adminRoutes.js)

- **Frontend/**: React app (Vite) with pages and components.
  - Key files:
    - [Frontend/src/main.jsx](Frontend/src/main.jsx)
    - [Frontend/src/Pages/CarrierDashboard.jsx](Frontend/src/Pages/CarrierDashboard.jsx)
    - [Frontend/src/Pages/Vehicles.jsx](Frontend/src/Pages/Vehicles.jsx)
    - [Frontend/src/Pages/CarrierRoutes.jsx](Frontend/src/Pages/CarrierRoutes.jsx)
    - [Frontend/src/Pages/CarrierTrips.jsx](Frontend/src/Pages/CarrierTrips.jsx)
    - [Frontend/src/Pages/FlightBookingPage.jsx](Frontend/src/Pages/FlightBookingPage.jsx)
    - [Frontend/src/Components/Carrier/CreateRouteModal.jsx](Frontend/src/Components/Carrier/CreateRouteModal.jsx)
    - [Frontend/src/Components/Carrier/AddVehicleModal.jsx](Frontend/src/Components/Carrier/AddVehicleModal.jsx)
    - [Frontend/src/Components/Admin/BookingTable.jsx](Frontend/src/Components/Admin/BookingTable.jsx)

**Quick start (development)**
- Prereqs: Node.js (LTS), npm, MongoDB (or MongoDB Atlas).

- Backend
  - From repo root:
    ```bash
    cd Backend
    npm install
    npm start   # or node server.js
    ```
  - Config: check environment variables or config in server.js for MongoDB URL and server port.

- Frontend
  - From repo root:
    ```bash
    cd Frontend
    npm install
    npm run dev   # or npm start depending on package.json
    ```

**Database models (summary)**
- Booking (Backend/models/Booking.js)
  - Fields: bookingId, tripRef/flightRef, passengers array, price details, saved flight snapshot `flight` (Mixed) — used to compute revenue reliably.
- Flight (Backend/models/Flight.js)
  - Represents a route leg: from, to, departure, arrival, price, vehicleId, operator
- Trip (Backend/models/Trip.js)
  - Represents a scheduled instance of a route (one or multi-leg). Fields: tripId, routeId (ref Flight), origin, destination, departureDate/time, vehicle info, capacity, price, operator, and (added) `path` (array) and `rawChain` to represent multi-leg routes.
- Vehicle (Backend/models/Vehicle.js)
  - Represents carrier-owned vehicle/plane with vehicleId, type, model, capacity, operator info, status.

**API endpoints (high-level)**
- Authentication
  - POST /api/auth/login
  - POST /api/auth/register
- Vehicles / Planes
  - GET /api/planes/operator/:email — list operator's planes
  - POST /api/planes/add — add a plane (returns detailed missing-field errors on 400)
  - GET /api/vehicles/revenue/:vehicleId — revenue for a single vehicle
- Flights (routes)
  - GET /api/flights/operator/:email — list flights (legs) for operator
  - POST /api/flights/add — create route leg (now accepts lightweight from/to payload)
- Trips
  - GET /api/trips/operator/:email — list trips for operator
  - POST /api/trips/create — create a trip (accepts price, path, rawChain to support multi-leg trips)
  - PUT /api/trips/:id/status — update trip status
- Bookings
  - GET /api/bookings/operator/:email/vehicle-revenue — aggregation: revenue grouped by vehicle
  - GET /api/bookings/operator/:email/airline-revenue — aggregation by airline
  - POST /api/bookings — creates a booking and stores flight snapshot in booking.flight

(See the route files in Backend/routes for exact route paths and request/response shapes.)

**Revenue calculation**
- Revenue for a booking is computed as: ticket price × number of passengers.
- Aggregation logic prefers the booking.flight snapshot price when present, otherwise falls back to the referenced Flight.price.
- Endpoints that compute revenue for an operator are exposed in Backend/routes/bookings.js.

**Frontend behavior & important components**
- `CarrierDashboard.jsx` — fetches operator vehicle revenue and airline revenue, listens for booking events (`booking:created`) to refresh stats.
- `Vehicles.jsx` — shows operator planes, merges per-plane revenue from backend; hides maintenance details (shows "Coming soon").
- `CreateRouteModal.jsx` — supports multi-leg route creation (N legs). Chained behavior: leg N.from pre-filled from previous leg.to; subsequent 'from' selects are locked.
- `CarrierRoutes.jsx` — groups leg flights into connected chains and shows multi-leg routes in a single row.
- `CarrierTrips.jsx` — updated to show multi-leg trip `path` in each trip card and the Create Trip modal asks for Price-per-seat and sends the selected route's `path`/`rawChain` to backend.
- `FlightBookingPage.jsx` — booking flow saves a flight snapshot into booking records and triggers the booking event for live updates.

**Events & live updates**
- After a successful booking, frontend dispatches a `CustomEvent` named `booking:created`. Pages (CarrierDashboard, Vehicles) listen for this event and refetch revenue and bookings.

**Errors & troubleshooting**
- Common 400s on creates: backend now returns detailed missing-field messages (check network response body). Ensure frontend surfaces the JSON error message when POST fails (AddVehicleModal, CreateTrip handling added).
- If revenue is 0 despite bookings: ensure bookings include a `flight` snapshot or that Flight.price is present. Backend aggregation was updated to prefer booking snapshot.

**Testing**
- Manual: Create operator, add planes, create multi-leg routes (Create Route), create trips from those routes with a seat price, then make bookings via booking UI and verify carrier dashboard revenue updates.
- API: Use Postman / curl to call endpoints. Example create trip payload (multi-leg):
  ```json
  {
    "routeId": "<flightId-of-first-leg>",
    "departureDate":"2026-03-16",
    "departureTime":"08:00",
    "vehicleId":"PL-123",
    "vehicleType":"ATR-72",
    "capacity":48,
    "price": 45.00,
    "path": ["ABQ","XYZ","DEF"],
    "rawChain": [{/* flight leg objects */}]
  }
  ```

**Deployment notes**
- Backend: host Node server and MongoDB (Atlas). Set environment variables for DB URI, PORT, and any JWT secrets.
- Frontend: build with `npm run build` (Vite) and serve the `dist` artifacts from a static host; ensure API base URL is configured.

**Where to look in code for common changes**
- To change revenue logic: [Backend/routes/bookings.js](Backend/routes/bookings.js)
- To change trip structure: [Backend/models/Trip.js](Backend/models/Trip.js) and [Backend/routes/trips.js](Backend/routes/trips.js)
- To change Create Route UI/logic: [Frontend/src/Components/Carrier/CreateRouteModal.jsx](Frontend/src/Components/Carrier/CreateRouteModal.jsx)
- To change Create Trip UI/logic: [Frontend/src/Pages/CarrierTrips.jsx](Frontend/src/Pages/CarrierTrips.jsx)

**Next recommended improvements**
- Add unit/integration tests for aggregation endpoints.
- Add input sanitization and server-side validation schemas (e.g., using Joi or express-validator).
- Improve route/trip UI to show leg-level timings and aggregate duration.
- Add CI (GitHub Actions) to run lint/tests and deploy.

---

If you want, I can also:
- generate a README.md at the repo root with a trimmed starter guide,
- produce an API reference file that lists every endpoint with request/response samples extracted from route code,
- or create a developer quickstart script for local Docker Compose (Mongo + Backend + Frontend).

Tell me which of the above you'd like next.