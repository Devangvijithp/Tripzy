import React from 'react';
import { Outlet } from 'react-router-dom';
import CarrierSidebar from './CarrierSidebar';

const CarrierLayout = () => {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F8FAFC' }}>
      <CarrierSidebar />
      <main style={{ flex: 1, padding: '40px' }}>
        <Outlet />
      </main>
    </div>
  );
};

export default CarrierLayout;