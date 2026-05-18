import React from 'react';
import { getStatusLabel, getStatusColor } from '../../utils/helpers';

const StatusBadge = ({ status }) => {
  const color = getStatusColor(status);
  return (
    <span style={{
      display:         'inline-flex',
      alignItems:      'center',
      gap:             '5px',
      backgroundColor: color + '15',
      color:           color,
      padding:         '5px 12px',
      borderRadius:    '20px',
      fontSize:        '12px',
      fontWeight:      '700',
      border:          `1px solid ${color}30`,
      whiteSpace:      'nowrap',
    }}>
      <span style={{
        width:           '6px',
        height:          '6px',
        borderRadius:    '50%',
        backgroundColor: color,
        flexShrink:      0,
      }} />
      {getStatusLabel(status)}
    </span>
  );
};

export default StatusBadge;