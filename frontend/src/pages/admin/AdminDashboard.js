import React, { useEffect, useState } from 'react';
import { getDashboardStatsAPI, getAllUsersAPI, toggleUserStatusAPI } from '../../api/adminAPI';
import Layout from '../../components/layout/Layout';
import { getRoleLabel, formatDate } from '../../utils/helpers';

const ROLE_COLORS = {
  driver:    { bg: '#dbeafe', color: '#1d4ed8' },
  police:    { bg: '#dcfce7', color: '#15803d' },
  assessor:  { bg: '#fef3c7', color: '#b45309' },
  insurance: { bg: '#f3e8ff', color: '#7c3aed' },
  admin:     { bg: '#fee2e2', color: '#dc2626' },
};

const AdminDashboard = () => {
  const [stats,   setStats]   = useState(null);
  const [users,   setUsers]   = useState([]);
  const [tab,     setTab]     = useState('stats');
  const [loading, setLoading] = useState(true);
  const [msg,     setMsg]     = useState('');

  useEffect(() => {
    Promise.all([getDashboardStatsAPI(), getAllUsersAPI()])
      .then(([sRes, uRes]) => {
        setStats(sRes.data.stats);
        setUsers(uRes.data.users);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = async (userId) => {
    try {
      await toggleUserStatusAPI(userId);
      const res = await getAllUsersAPI();
      setUsers(res.data.users);
      setMsg('✅ Хэрэглэгчийн төлөв өөрчлөгдлөө');
      setTimeout(() => setMsg(''), 3000);
    } catch {
      setMsg('❌ Алдаа гарлаа');
    }
  };

  if (loading) return (
    <Layout>
      <div style={styles.loadingBox}>Ачааллаж байна...</div>
    </Layout>
  );

  return (
    <Layout>
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.title}>⚙️ Admin самбар</h1>
          <p style={styles.subtitle}>Системийн удирдлага, хяналт</p>
        </div>
      </div>

      {msg && (
        <div style={{
          ...styles.msgBox,
          backgroundColor: msg.startsWith('❌') ? '#fef2f2' : '#f0fdf4',
          color:           msg.startsWith('❌') ? '#dc2626'  : '#166534',
          border:          `1px solid ${msg.startsWith('❌') ? '#fecaca' : '#bbf7d0'}`,
        }}>
          {msg}
        </div>
      )}

      {/* Tab */}
      <div style={styles.tabs}>
        {[
          { key: 'stats', label: '📊 Статистик' },
          { key: 'users', label: '👥 Хэрэглэгчид' },
        ].map((t) => (
          <button
            key={t.key}
            style={{ ...styles.tab, ...(tab === t.key ? styles.activeTab : {}) }}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Статистик */}
      {tab === 'stats' && stats && (
        <div>
          {/* Үндсэн тоо */}
          <div style={styles.statGrid}>
            {[
              { label: 'Нийт хэрэглэгч',  value: stats.totalUsers,       icon: '👥', color: '#3b82f6', bg: '#eff6ff' },
              { label: 'Нийт осол',        value: stats.totalAccidents,   icon: '🚗', color: '#f59e0b', bg: '#fffbeb' },
              { label: 'Хүлээгдэж байна', value: stats.pendingAccidents, icon: '⏳', color: '#ef4444', bg: '#fef2f2' },
              { label: 'Нийт нэхэмжлэл',  value: stats.totalClaims,      icon: '📋', color: '#8b5cf6', bg: '#f5f3ff' },
              { label: 'Зөвшөөрөгдсөн',   value: stats.approvedClaims,   icon: '✅', color: '#10b981', bg: '#f0fdf4' },
            ].map((s) => (
              <div key={s.label} style={{ ...styles.statCard, backgroundColor: s.bg }}>
                <div style={styles.statTop}>
                  <span style={styles.statIcon}>{s.icon}</span>
                  <span style={{ ...styles.statValue, color: s.color }}>{s.value}</span>
                </div>
                <div style={styles.statLabel}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Үүргээр */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>👥 Үүргээр хэрэглэгчдийн тоо</h3>
            <div style={styles.roleGrid}>
              {stats.usersByRole?.map((r) => {
                const rc = ROLE_COLORS[r._id] || { bg: '#f1f5f9', color: '#475569' };
                return (
                  <div key={r._id} style={{ ...styles.roleCard, backgroundColor: rc.bg }}>
                    <div style={{ ...styles.roleCount, color: rc.color }}>{r.count}</div>
                    <div style={{ ...styles.roleLabel, color: rc.color }}>
                      {getRoleLabel(r._id)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Төлвөөр */}
          {stats.accidentsByStatus && (
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>🚗 Ослын төлвийн мэдээлэл</h3>
              <div style={styles.statusGrid}>
                {stats.accidentsByStatus.map((s) => (
                  <div key={s._id} style={styles.statusItem}>
                    <div style={styles.statusCount}>{s.count}</div>
                    <div style={styles.statusLabel}>{s._id}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Хэрэглэгчид */}
      {tab === 'users' && (
        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                <th style={styles.th}>Хэрэглэгч</th>
                <th style={styles.th}>И-мэйл</th>
                <th style={styles.th}>Утас</th>
                <th style={styles.th}>Үүрэг</th>
                <th style={styles.th}>Бүртгэгдсэн</th>
                <th style={styles.th}>Төлөв</th>
                <th style={styles.th}>Үйлдэл</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => {
                const rc = ROLE_COLORS[u.role] || { bg: '#f1f5f9', color: '#475569' };
                return (
                  <tr key={u._id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8fafc' }}>
                    <td style={styles.td}>
                      <div style={styles.userCell}>
                        <div style={{ ...styles.avatar, backgroundColor: rc.bg, color: rc.color }}>
                          {u.lastName?.[0]}{u.firstName?.[0]}
                        </div>
                        <div>
                          <div style={styles.userName}>{u.lastName} {u.firstName}</div>
                        </div>
                      </div>
                    </td>
                    <td style={styles.td}>{u.email}</td>
                    <td style={styles.td}>{u.phone}</td>
                    <td style={styles.td}>
                      <span style={{ backgroundColor: rc.bg, color: rc.color, padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '700' }}>
                        {getRoleLabel(u.role)}
                      </span>
                    </td>
                    <td style={styles.td}>{formatDate(u.createdAt)}</td>
                    <td style={styles.td}>
                      <span style={{
                        backgroundColor: u.isActive ? '#dcfce7' : '#fee2e2',
                        color:           u.isActive ? '#16a34a' : '#dc2626',
                        padding:         '4px 10px',
                        borderRadius:    '20px',
                        fontSize:        '12px',
                        fontWeight:      '700',
                      }}>
                        {u.isActive ? '✅ Идэвхтэй' : '❌ Идэвхгүй'}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <button
                        style={{
                          ...styles.toggleBtn,
                          backgroundColor: u.isActive ? '#fee2e2' : '#dcfce7',
                          color:           u.isActive ? '#dc2626' : '#16a34a',
                        }}
                        onClick={() => handleToggle(u._id)}
                      >
                        {u.isActive ? 'Хаах' : 'Нээх'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
};

const styles = {
  loadingBox:   { textAlign: 'center', padding: '80px', color: '#64748b' },
  pageHeader:   { marginBottom: '24px' },
  title:        { fontSize: '26px', fontWeight: '800', color: '#1e293b', marginBottom: '4px' },
  subtitle:     { color: '#64748b', fontSize: '14px' },
  msgBox:       { padding: '14px 18px', borderRadius: '12px', marginBottom: '20px', fontSize: '14px', fontWeight: '600' },
  tabs:         { display: 'flex', gap: '8px', marginBottom: '24px' },
  tab:          { padding: '10px 24px', border: '1px solid #e2e8f0', borderRadius: '10px', cursor: 'pointer', backgroundColor: '#fff', color: '#475569', fontSize: '14px', fontWeight: '600' },
  activeTab:    { backgroundColor: '#1a56a0', color: '#fff', border: '1px solid #1a56a0' },
  statGrid:     { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px', marginBottom: '20px' },
  statCard:     { borderRadius: '14px', padding: '20px', border: '1px solid #e2e8f0' },
  statTop:      { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  statIcon:     { fontSize: '24px' },
  statValue:    { fontSize: '30px', fontWeight: '800' },
  statLabel:    { fontSize: '12px', color: '#64748b', fontWeight: '500' },
  card:         { backgroundColor: '#fff', borderRadius: '16px', padding: '24px', marginBottom: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' },
  cardTitle:    { fontSize: '16px', fontWeight: '700', color: '#1e293b', marginBottom: '20px', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9' },
  roleGrid:     { display: 'flex', gap: '16px', flexWrap: 'wrap' },
  roleCard:     { padding: '20px 32px', borderRadius: '12px', textAlign: 'center', flex: 1, minWidth: '120px' },
  roleCount:    { fontSize: '32px', fontWeight: '800', marginBottom: '6px' },
  roleLabel:    { fontSize: '13px', fontWeight: '600' },
  statusGrid:   { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '12px' },
  statusItem:   { backgroundColor: '#f8fafc', borderRadius: '10px', padding: '16px', textAlign: 'center', border: '1px solid #e2e8f0' },
  statusCount:  { fontSize: '24px', fontWeight: '800', color: '#1a56a0', marginBottom: '4px' },
  statusLabel:  { fontSize: '12px', color: '#64748b' },
  tableCard:    { backgroundColor: '#fff', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' },
  table:        { width: '100%', borderCollapse: 'collapse' },
  thead:        { backgroundColor: '#1a56a0' },
  th:           { padding: '14px 20px', textAlign: 'left', color: '#fff', fontSize: '13px', fontWeight: '600' },
  td:           { padding: '14px 20px', fontSize: '14px', color: '#374151', borderTop: '1px solid #f1f5f9' },
  userCell:     { display: 'flex', alignItems: 'center', gap: '10px' },
  avatar:       { width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '13px', flexShrink: 0 },
  userName:     { fontWeight: '600', color: '#1e293b', fontSize: '14px' },
  toggleBtn:    { border: 'none', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '700' },
};

export default AdminDashboard;