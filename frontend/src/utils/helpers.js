export const formatDate = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('mn-MN', {
    year:  'numeric',
    month: '2-digit',
    day:   '2-digit',
  });
};

export const getStatusLabel = (status) => {
  const labels = {
    pending:          'Хүлээгдэж байна',
    police_reviewing: 'Цагдаа шалгаж байна',
    police_reviewed:  'Цагдаа шалгасан',
    assessing:        'Үнэлгээ хийгдэж байна',
    assessed:         'Үнэлгээ дууссан',
    claim_submitted:  'Нэхэмжлэл гаргасан',
    claim_processing: 'Даатгал шийдвэрлэж байна',
    claim_approved:   'Нөхөн төлбөр зөвшөөрөгдсөн',
    claim_rejected:   'Нөхөн төлбөр татгалзсан',
    closed:           'Хаагдсан',
  };
  return labels[status] || status;
};

export const getStatusColor = (status) => {
  const colors = {
    pending:          '#f59e0b',
    police_reviewing: '#3b82f6',
    police_reviewed:  '#8b5cf6',
    assessing:        '#f97316',
    assessed:         '#06b6d4',
    claim_submitted:  '#0ea5e9',
    claim_processing: '#6366f1',
    claim_approved:   '#10b981',
    claim_rejected:   '#ef4444',
    closed:           '#6b7280',
  };
  return colors[status] || '#6b7280';
};

export const getRoleLabel = (role) => {
  const labels = {
    driver:    'Жолооч',
    police:    'Цагдаа',
    assessor:  'Үнэлгээний газар',
    insurance: 'Даатгал',
    admin:     'Admin',
  };
  return labels[role] || role;
};

export const formatCurrency = (amount) => {
  if (!amount) return '0₮';
  return `${Number(amount).toLocaleString()}₮`;
};