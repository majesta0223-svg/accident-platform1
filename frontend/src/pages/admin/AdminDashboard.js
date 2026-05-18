import React, { useEffect, useState } from 'react';
import { getDashboardStatsAPI, getAllUsersAPI, toggleUserStatusAPI } from '../../api/adminAPI';
import Layout from '../../components/layout/Layout';
import { getRoleLabel, formatDate } from '../../utils/helpers';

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
    } catch (err) {
      setMsg('❌ Алдаа гарлаа');
    }
  };

  if (loading) return <Layout><p style={{ textAlign: 'center', padding: '40px' }}>Ачааллаж байна...</p></Layout>;

  return (
    <Layout>
      <h2 style={styles.title}>⚙️ Admin самбар</h2>
      {msg && <div style={styles.msg}>{msg}</div>}

      {/* Tab */}
      <div style={styles.tabs}>
        <button style={{ ...styles.tab, ...(tab === 'stats' ? styles.activeTab : {}) }}
          onClick={() => setTab('stats')}>📊 Статистик</button>
        <button style={{ ...styles.tab, ...(tab === 'users' ? styles.activeTab : {}) }}
          onClick={() => setTab('users')}>👥 Хэрэглэгчид</button>
      </div>

      {/* Статистик */}
      {tab === 'stats' && stats && (
        <div>
          <div style={styles.statGrid}>
            {[
              { label: 'Нийт хэрэглэгч',  value: stats.totalUsers,      icon: '👥', color: '#3b82f6' },
              { label: 'Нийт осол',        value: stats.totalAccidents,  icon: '🚗', color: '#f59e0b' },
              { label: 'Хүлээгдэж буй',   value: stats.pendingAccidents,icon: '⏳', color: '#ef4444' },
              { label: 'Нийт нэхэмжлэл',  value: stats.totalClaims,     icon: '📋', color: '#8b5cf6' },
              { label: 'Зөвшөөрөгдсөн',   value: stats.approvedClaims,  icon: '✅', color: '#10b981' },
            ].map((s) => (
              <div key={s.label} style={{ ...styles.statCard, borderTop: `4px solid ${s.color}` }}>
                <div style={styles.statIcon}>{s.icon}</div>
                <div style={{ ...styles.statValue, color: s.color }}>{s.value}</div>
                <div style={styles.statLabel}>{s.label}</div>
              </div>
            ))}
          </div>

          <div style={styles.card}>
            <h3 style={styles.sectionTitle}>👥 Үүргээр хэрэглэгчид</h3>
            <div style={styles.roleGrid}>
              {stats.usersByRole?.map((r) => (
                <div key={r._id} style={styles.roleCard}>
                  <div style={styles.roleCount}>{r.count}</div>
                  <div style={styles.roleLabel}>{getRoleLabel(r._id)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Хэрэглэгчид */}
      {tab === 'users' && (
        <div style={styles.table}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={styles.thead}>
                <th style={styles.th}>Нэр</th>
                <th style={styles.th}>И-мэйл</th>
                <th style={styles.th}>Утас</th>
                <th style={styles.th}>Үүрэг</th>
                <th style={styles.th}>Бүртгэгдсэн</th>
                <th style={styles.th}>Төлөв</th>
                <th style={styles.th}>Үйлдэл</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={u._id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8fafc' }}>
                  <td style={styles.td}>{u.lastName} {u.firstName}</td>
                  <td style={styles.td}>{u.email}</td>
                  <td style={styles.td}>{u.phone}</td>
                  <td style={styles.td}><span style={styles.roleBadge}>{getRoleLabel(u.role)}</span></td>
                  <td style={styles.td}>{formatDate(u.createdAt)}</td>
                  <td style={styles.td}>
                    <span style={{ color: u.isActive ? '#10b981' : '#ef4444', fontWeight: '600', fontSize: '13px' }}>
                      {u.isActive ? '✅ Идэвхтэй' : '❌ Идэвхгүй'}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <button style={{ ...styles.toggleBtn, backgroundColor: u.isActive ? '#fee2e2' : '#dcfce7', color: u.isActive ? '#dc2626' : '#16a34a' }}
                      onClick={() => handleToggle(u._id)}>
                      {u.isActive ? 'Хаах' : 'Нээх'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
};

const styles = {
  title:       { color: '#1e293b', marginBottom: '24px' },
  msg:         { padding: '12px', borderRadius: '8px', marginBottom: '16px', backgroundColor: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0' },
  tabs:        { display: 'flex', gap: '8px', marginBottom: '24px' },
  tab:         { padding: '10px 24px', border: '1px solid #d1d5db', borderRadius: '8px', cursor: 'pointer', backgroundColor: '#fff', color: '#475569', fontSize: '14px' },
  activeTab:   { backgroundColor: '#1a56a0', color: '#fff', border: '1px solid #1a56a0' },
  statGrid:    { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' },
  statCard:    { backgroundColor: '#fff', borderRadius: '10px', padding: '20px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  statIcon:    { fontSize: '28px', marginBottom: '8px' },
  statValue:   { fontSize: '32px', fontWeight: '700', marginBottom: '4px' },
  statLabel:   { color: '#64748b', fontSize: '13px' },
  card:        { backgroundColor: '#fff', borderRadius: '10px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  sectionTitle:{ margin: '0 0 16px', color: '#1e293b' },
  roleGrid:    { display: 'flex', gap: '16px', flexWrap: 'wrap' },
  roleCard:    { textAlign: 'center', padding: '20px 32px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' },
  roleCount:   { fontSize: '28px', fontWeight: '700', color: '#1a56a0' },
  roleLabel:   { color: '#64748b', fontSize: '14px', marginTop: '4px' },
  table:       { backgroundColor: '#fff', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' },
  thead:       { backgroundColor: '#1a56a0' },
  th:          { padding: '14px 16px', textAlign: 'left', color: '#fff', fontSize: '13px', fontWeight: '600' },
  td:          { padding: '14px 16px', fontSize: '14px', color: '#374151', borderTop: '1px solid #f1f5f9' },
  roleBadge:   { backgroundColor: '#dbeafe', color: '#1e40af', padding: '2px 8px', borderRadius: '4px', fontSize: '12px' },
  toggleBtn:   { border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '500' },
};

export default AdminDashboard;