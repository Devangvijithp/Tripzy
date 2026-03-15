import React from 'react';
import PropTypes from 'prop-types';

const StatCard = ({ title, value, trend, isNegative, subtext }) => {
  return (
    <div style={{ 
      backgroundColor: '#fff', 
      padding: '24px', 
      borderRadius: '24px', 
      border: '1px solid #E2E8F0',
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
    }}>
      <p style={{ fontSize: '12px', fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', marginBottom: '16px' }}>{title}</p>
      <h2 style={{ fontSize: '32px', fontWeight: '900', margin: '0 0 12px 0' }}>{value}</h2>
      {trend && (
        <span style={{ 
          fontSize: '12px', 
          fontWeight: '700', 
          padding: '4px 8px', 
          borderRadius: '8px',
          backgroundColor: isNegative ? '#FEF2F2' : '#ECFDF5',
          color: isNegative ? '#EF4444' : '#10B981'
        }}>
          {trend} this week
        </span>
      )}
      {subtext && (
        <span style={{ backgroundColor: '#000', color: '#fff', fontSize: '10px', padding: '4px 8px', borderRadius: '6px', fontWeight: 'bold' }}>
          ⚡ {subtext}
        </span>
      )}
    </div>
  );
};

StatCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  trend: PropTypes.string,
  isNegative: PropTypes.bool,
  subtext: PropTypes.string
};

export default StatCard;