import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAccidentsAPI } from '../../api/accidentAPI';
import { useAuth } from '../../context/AuthContext';
import Layout from '../../components/layout/Layout';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/helpers';

const DriverDashboard = () => {
  const { user }                    = useAuth();
  const [accidents, setAccidents]   = useState([]);
  const [loading,   setLoading]     = useState(true);

  useEffect(() => {
    getAccidentsAPI()
      .then((res) => setAccidents(res.data.accidents))
      .catch((err) => console.error(err))
      .finally(()  => setLoading(false));
  }, []);

  return (
    <Layout>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Сайн байна уу, {user?.firstName}!</h2>
          <p style={styles.subtitle}>Таны ослын бүртгэлүүд</p>
        </div>
        <Link to="/driver/accident/new" style={styles.newBtn}>
          + Осол бүртгэх
        </Link>
      </div>

      {loading ? (
        <p style={styles.loading}>Ачааллаж байна...</p>
      ) : accidents.length === 0 ? (
        <div style={styles.empty}>
          <p>🚗 Одоогоор бүртгэлтэй осол байхгүй байна</p>
          <Link to="/driver/accident/new" style={styles.newBtn}>
            Осол бүртгэх
          </Link>
        </div>
      ) : (
        <div style={styles.grid}>
          {accidents.map((accident) => (
            <Link
              key={accident._id}
              to={`/driver/accident/${accident._id}`}
              style={styles.card}
            >
              <div style={styles.cardHeader}>
                <span style={styles.accNum}>{accident.accidentNumber}</span>
                <StatusBadge status={accident.status} />
              </div>
              <p style={styles.desc}>{accident.description}</p>
              <div style={styles.cardFooter}>
                <span>📍 {accident.location?.address || 'Байршил байхгүй'}</span>
                <span>📅 {formatDate(accident.accidentDate)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Layout>
  );
};

const styles = {
  header:    { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  title:     { margin: 0, color: '#1e293b', fontSize: '24px' },
  subtitle:  { margin: '4px 0 0', color: '#64748b' },
  newBtn:    { backgroundColor: '#1a56a0', color: '#fff', padding: '10px 20px', borderRadius: '8px', textDecoration: 'none', fontSize: '14px', fontWeight: '600' },
  loading:   { textAlign: 'center', color: '#64748b', padding: '40px' },
  empty:     { textAlign: 'center', padding: '60px', color: '#64748b' },
  grid:      { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' },
  card:      { backgroundColor: '#fff', borderRadius: '10px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', textDecoration: 'none', color: 'inherit', display: 'block', border: '1px solid #e2e8f0' },
  cardHeader:{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' },
  accNum:    { fontWeight: '700', color: '#1a56a0' },
  desc:      { color: '#475569', fontSize: '14px', margin: '0 0 12px', lineHeight: '1.5' },
  cardFooter:{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#94a3b8' },
};

export default DriverDashboard;