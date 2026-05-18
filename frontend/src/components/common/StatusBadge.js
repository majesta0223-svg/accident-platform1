import React from 'react';
import { getStatusLabel, getStatusColor } from '../../utils/helpers';

const StatusBadge = ({ status }) => {
  return (
    <span style={{
      backgroundColor: getStatusColor(status) + '20',
      color:           getStatusColor(status),
      padding:         '4px 10px',
      borderRadius:    '20px',
      fontSize:        '12px',
      fontWeight:      '600',
      border:          `1px solid ${getStatusColor(status)}40`,
    }}>
      {getStatusLabel(status)}
    </span>
  );
};

export default StatusBadge;