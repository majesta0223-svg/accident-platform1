import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAccidentsAPI } from '../../api/accidentAPI';
import { useAuth } from '../../context/AuthContext';
import Layout from '../../components/layout/Layout';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/helpers';

const DriverDashboard = () => {
  const { user }                  = useAuth();
  const [accidents, setAccidents] = useState([]);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    getAccidentsAPI()
      .then((res) => setAccidents(res.data.accidents))
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    total:    accidents.length,
    pending:  accidents.filter(a => a.status === 'pending').length,
    approved: accidents.filter(a => a.status === 'claim_approved').length,
    closed:   accidents.filter(a => a.status === 'closed').length,
  };

  return (
    <Layout>
      {/* Мэндчилгээ */}
      <div style={styles.welcomeBox}>
        <div>
          <h1 style={styles.welcomeTitle}>
            Сайн байна уу, {user?.lastName} {user?.firstName}! 👋
          </h1>
          <p style={styles.welcomeDesc}>
            Таны ослын бүртгэлийн мэдээлэл энд харагдана
          </p>
        </div>
        <Link to="/driver/accident/new" style={styles.newBtn}>
          + Осол бүртгэх
        </Link>
      </div>

      {/* Статистик */}
      <div style={styles.statsGrid}>
        {[
          { label: 'Нийт осол',        value: stats.total,    icon: '🚗', color: '#3b82f6' },
          { label: 'Хүлээгдэж байна',  value: stats.pending,  icon: '⏳', color: '#f59e0b' },
          { label: 'Зөвшөөрөгдсөн',    value: stats.approved, icon: '✅', color: '#10b981' },
          { label: 'Хаагдсан',          value: stats.closed,   icon: '🔒', color: '#6b7280' },
        ].map((s) => (
          <div key={s.label} style={styles.statCard}>
            <div style={styles.statTop}>
              <span style={styles.statIcon}>{s.icon}</span>
              <span style={{ ...styles.statValue, color: s.color }}>{s.value}</span>
            </div>
            <div style={styles.statLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Жагсаалт */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>📋 Ослын бүртгэлүүд</h2>
          <span style={styles.count}>{accidents.length} бүртгэл</span>
        </div>

        {loading ? (
          <div style={styles.loadingBox}>
            <div style={styles.spinner} />
            <p>Ачааллаж байна...</p>
          </div>
        ) : accidents.length === 0 ? (
          <div style={styles.emptyBox}>
            <div style={styles.emptyIcon}>🚗</div>
            <h3 style={styles.emptyTitle}>Бүртгэлтэй осол байхгүй</h3>
            <p style={styles.emptyDesc}>Осол гарсан тохиолдолд шуурхай бүртгэнэ үү</p>
            <Link to="/driver/accident/new" style={styles.emptyBtn}>
              + Осол бүртгэх
            </Link>
          </div>
        ) : (
          <div style={styles.cardGrid}>
            {accidents.map((acc) => (
              <Link key={acc._id} to={`/driver/accident/${acc._id}`} style={styles.accCard}>
                <div style={styles.accCardTop}>
                  <span style={styles.accNum}>{acc.accidentNumber}</span>
                  <StatusBadge status={acc.status} />
                </div>
                <p style={styles.accDesc}>{acc.description}</p>
                <div style={styles.accCardBottom}>
                  <span style={styles.accMeta}>📍 {acc.location?.address || 'Байршил байхгүй'}</span>
                  <span style={styles.accMeta}>📅 {formatDate(acc.accidentDate)}</span>
                </div>
                <div style={styles.accCardArrow}>Дэлгэрэнгүй →</div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

const styles = {
  welcomeBox:    { background: 'linear-gradient(135deg, #1a56a0, #0f3460)', borderRadius: '16px', padding: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', color: '#fff' },
  welcomeTitle:  { fontSize: '24px', fontWeight: '800', marginBottom: '6px' },
  welcomeDesc:   { color: '#93c5fd', fontSize: '14px' },
  newBtn:        { background: '#fff', color: '#1a56a0', padding: '12px 24px', borderRadius: '12px', fontWeight: '700', fontSize: '14px', whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' },
  statsGrid:     { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' },
  statCard:      { backgroundColor: '#fff', borderRadius: '14px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' },
  statTop:       { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  statIcon:      { fontSize: '24px' },
  statValue:     { fontSize: '32px', fontWeight: '800' },
  statLabel:     { fontSize: '13px', color: '#64748b', fontWeight: '500' },
  section:       { backgroundColor: '#fff', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' },
  sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  sectionTitle:  { fontSize: '18px', fontWeight: '700', color: '#1e293b' },
  count:         { backgroundColor: '#f1f5f9', color: '#475569', padding: '4px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: '600' },
  loadingBox:    { textAlign: 'center', padding: '60px', color: '#64748b' },
  spinner:       { width: '32px', height: '32px', border: '3px solid #e2e8f0', borderTop: '3px solid #1a56a0', borderRadius: '50%', margin: '0 auto 16px', animation: 'spin 1s linear infinite' },
  emptyBox:      { textAlign: 'center', padding: '60px 40px' },
  emptyIcon:     { fontSize: '48px', marginBottom: '16px' },
  emptyTitle:    { fontSize: '18px', fontWeight: '700', color: '#1e293b', marginBottom: '8px' },
  emptyDesc:     { color: '#64748b', marginBottom: '24px' },
  emptyBtn:      { background: 'linear-gradient(135deg, #1a56a0, #0f3460)', color: '#fff', padding: '12px 28px', borderRadius: '12px', fontWeight: '700', fontSize: '14px' },
  cardGrid:      { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' },
  accCard:       { border: '1px solid #e2e8f0', borderRadius: '14px', padding: '20px', display: 'block', color: 'inherit', transition: 'all 0.2s', backgroundColor: '#fafafa' },
  accCardTop:    { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' },
  accNum:        { fontWeight: '800', color: '#1a56a0', fontSize: '15px' },
  accDesc:       { color: '#475569', fontSize: '14px', marginBottom: '14px', lineHeight: 1.6, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' },
  accCardBottom: { display: 'flex', justifyContent: 'space-between', marginBottom: '12px' },
  accMeta:       { fontSize: '12px', color: '#94a3b8' },
  accCardArrow:  { fontSize: '13px', color: '#1a56a0', fontWeight: '600', textAlign: 'right' },
};

export default DriverDashboard;