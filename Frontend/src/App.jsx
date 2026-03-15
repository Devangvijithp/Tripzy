import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import Navbar from "./Components/Navbar";

import HomePage from "./Pages/HomePage";
import LoginPage from "./Pages/LoginPage";

import FlightSearchPage from "./Pages/FlightSearchPage";
import FlightBookingPage from "./Pages/FlightBookingPage";

import TrainSearchPage from "./Pages/TrainSearchPage";
import TrainBookingPage from "./Pages/TrainBookingPage";

import SeatSelectionPage from "./Pages/SeatSelectionPage";
import TrainSeatSelectionPage from "./Pages/TrainSeatSelectionPage";
import RegisterPage from "./Pages/RegisterPage";
import AdminDashboard from "./Pages/AdminDashboard";
import AdminRoute from "./Components/AdminRoute";
import AdminSquad from "./Pages/AdminSquad";
import AllBookings from "./Pages/AllBookings";
import FleetRoutes from "./Pages/FleetRoutes";
import AdminLayout from "./Components/Admin/AdminLayout";
import CarrierLayout from "./Components/Carrier/CarrierLayout";
import CarrierDashboard from "./Pages/CarrierDashboard";
import Vehicles from "./Pages/Vehicles";
import CarrierRoutes from "./Pages/CarrierRoutes";
import CarrierTrips from "./Pages/CarrierTrips";
import CarrierBookings from "./Pages/CarrierBookings";
import AdminTrash from './Pages/AdminTrash';



function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

function AppContent() {
  const user = JSON.parse(localStorage.getItem('user')) || { role: '' };
  const navigate = useNavigate();
  const location = useLocation();
  const [searchData, setSearchData] = useState({});

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const data = {};
    params.forEach((value, key) => {
      data[key] = value;
    });
    setSearchData(data);
  }, [location.search]);

  const handleNavigate = (page, data = {}) => {
    const path = page === 'home' ? '/' : `/${page}`;
    const queryString = new URLSearchParams(data).toString();
    navigate(`${path}${queryString ? '?' + queryString : ''}`);
  };

  return (
    <div style={{ fontFamily: "'DM Sans', system-ui, sans-serif", minHeight: '100vh', background: '#f5f5f5' }}>
      {!location.pathname.includes('login') && <Navbar navigate={handleNavigate} currentPage={location.pathname} />}
      <Routes>
        {/* Home */}
        <Route path="/" element={<HomePage navigate={handleNavigate} />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        {/* Protected Admin Routes */}
        <Route 
          path="/admin" 
          element={user.role === 'admin' ? <AdminLayout /> : <Navigate to="/login" />} 
        >
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="squad" element={<AdminSquad />} />
          <Route path="bookings" element={<AllBookings />} />
          <Route path="fleets" element={<FleetRoutes />} />
          <Route path="/admin/trash" element={<AdminTrash />} />
        </Route>
        {/* Protected Carrier Routes */}
        <Route 
          path="/carrier" 
          element={user.role === 'operator' ? <CarrierLayout /> : <Navigate to="/login" />} 
        >
          <Route path="dashboard" element={<CarrierDashboard />} />
          <Route path="vehicles" element={<Vehicles />} />
          <Route path="routes" element={<CarrierRoutes />} />
          <Route path="trips" element={<CarrierTrips />} />
          <Route path="bookings" element={<CarrierBookings />} />
        </Route>
        {/* Flight Routes */}
        <Route path="/flight-search" element={<FlightSearchPage navigate={handleNavigate} {...searchData} />} />
        <Route path="/flight-booking" element={<FlightBookingPage navigate={handleNavigate} {...searchData} />} />
        <Route path="/seat-selection" element={<SeatSelectionPage navigate={handleNavigate} />} />
        <Route path="/train-search" element={<TrainSearchPage navigate={handleNavigate} {...searchData} />} />
        <Route path="/train-booking" element={<TrainBookingPage navigate={handleNavigate} />} />
        <Route path="/train-seat" element={<TrainSeatSelectionPage navigate={handleNavigate} />} />
        {/* Train Routes */}
        <Route path="/train-search" element={<TrainSearchPage />} />
        <Route path="/train-booking" element={<TrainBookingPage />} />
        <Route path="/train-seat-selection" element={<TrainSeatSelectionPage />} />
      </Routes>
    </div>
  );
}


export default App;

