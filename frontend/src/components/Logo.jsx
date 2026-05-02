import React from 'react';

const Logo = ({ size = 'large' }) => {
  // size can be 'large' for auth pages, 'small' for navbar
  const dimensions = size === 'large' ? { width: 80, height: 80 } : { width: 40, height: 40 };
  const fontSize = size === 'large' ? '28px' : '20px';
  const flexDirection = size === 'large' ? 'column' : 'row';
  
  return (
    <div style={{ display: 'flex', flexDirection, alignItems: 'center', gap: size === 'large' ? '12px' : '10px' }}>
      <svg 
        width={dimensions.width} 
        height={dimensions.height} 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Blue Cross */}
        <path 
          d="M35 15 H65 V35 H85 V65 H65 V85 H35 V65 H15 V35 H35 V15 Z" 
          fill="#0B2B5E" 
        />
        
        {/* Green EKG Line */}
        <polyline 
          points="10,50 30,50 40,25 55,75 65,50 90,50" 
          stroke="#28A745" 
          strokeWidth="6" 
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none" 
        />
      </svg>
      
      <div style={{ 
        fontFamily: "'Poppins', sans-serif", 
        fontWeight: 700, 
        fontSize: fontSize,
        color: '#0B2B5E',
        letterSpacing: '-0.5px',
        lineHeight: 1
      }}>
        VitalFlow
      </div>
    </div>
  );
};

export default Logo;
