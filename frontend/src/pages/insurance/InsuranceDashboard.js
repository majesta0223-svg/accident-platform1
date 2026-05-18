import React, { useEffect, useState } from 'react';
import { getClaimsAPI, makeDecisionAPI } from '../../api/claimAPI';
import { getAccidentsAPI } from '../../api/accidentAPI';
import Layout from '../../components/layout/Layout';
import { formatDate, formatCurrency } from '../../utils/helpers';

const InsuranceDashboard = () => {
  const [claims,    setClaims]    = useState([]);
  const [accidents, setAccidents] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [selected,  setSelected]  = useState(null);
  const [tab,       setTab]       = useState('accidents');
  const [form,      setForm]      = useState({
    decision: 'approved', approvedAmount: '', rejectionReason: '', notes: '',
  });
  const [msg, setMsg] = useState('');

  const loadData = async () => {
    try {
      const [claimRes, accRes] = await Promise.all([
        getClaimsAPI(),
        getAccidentsAPI({ status: 'assessed' }),
      ]);
      setClaims(claimRes.data.claims);
      setAccidents(accRes.data.accidents);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleDecision = async (e) => {
    e.preventDefault();
    try {
      await makeDecisionAPI(selected._id, form);
      setMsg('✅ Шийдвэр амжилттай бүртгэгдлээ');
      setSelected(null);
      loadData();
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Алдаа гарлаа'));
    }
  };

  const statusColor = (s) => ({
    submitted:    '#f59e0b',
    under_review: '#3b82f6',
    approved:     '#10b981',
    rejected:     '#ef4444',
    paid:         '#8b5cf6',
  }[s] || '#6b7280');

  const statusLabel = (s) => ({
    submitted:    'Хүлээгдэж байна',
    under_review: 'Шалгаж байна',
    approved:     'Зөвшөөрөгдсөн',
    rejected:     'Татгалзсан',
    paid:         'Төлөгдсөн',
  }[s] || s);

  return (
    <Layout>
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.title}>🏦 Даатгалын самбар</h1>
          <p style={styles.subtitle}>Нэхэмжлэлийн шийдвэрлэлт</p>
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

      {/* Статистик */}
      <div style={styles.statsRow}>
        {[
          { label: 'Үнэлгээ дууссан ослууд', value: accidents.length, icon: '🚗', color: '#3b82f6' },
          { label: 'Нийт нэхэмжлэл',          value: claims.length,   icon: '📋', color: '#8b5cf6' },
          { label: 'Хүлээгдэж байгаа',         value: claims.filter(c => c.status === 'submitted').length, icon: '⏳', color: '#f59e0b' },
          { label: 'Зөвшөөрөгдсөн',            value: claims.filter(c => c.status === 'approved').length,  icon: '✅', color: '#10b981' },
        ].map((s) => (
          <div key={s.label} style={styles.statCard}>
            <span style={styles.statIcon}>{s.icon}</span>
            <span style={{ ...styles.statVal, color: s.color }}>{s.value}</span>
            <span style={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Tab */}
      <div style={styles.tabs}>
        <button
          style={{ ...styles.tab, ...(tab === 'accidents' ? styles.activeTab : {}) }}
          onClick={() => setTab('accidents')}
        >
          🚗 Үнэлгээ дууссан ослууд
          {accidents.length > 0 && <span style={styles.badge}>{accidents.length}</span>}
        </button>
        <button
          style={{ ...styles.tab, ...(tab === 'claims' ? styles.activeTab : {}) }}
          onClick={() => setTab('claims')}
        >
          📋 Нэхэмжлэлүүд
          {claims.filter(c => c.status === 'submitted').length > 0 && (
            <span style={styles.badge}>{claims.filter(c => c.status === 'submitted').length}</span>
          )}
        </button>
      </div>

      {loading ? (
        <div style={styles.loading}>Ачааллаж байна...</div>
      ) : (
        <div style={styles.tableCard}>
          {/* Үнэлгээ дууссан ослууд */}
          {tab === 'accidents' && (
            accidents.length === 0 ? (
              <div style={styles.empty}>
                <div style={styles.emptyIcon}>✅</div>
                <p>Шийдвэрлэх осол байхгүй байна</p>
              </div>
            ) : (
              <table style={styles.table}>
                <thead>
                  <tr style={styles.thead}>
                    <th style={styles.th}>Ослын №</th>
                    <th style={styles.th}>Жолооч</th>
                    <th style={styles.th}>Байршил</th>
                    <th style={styles.th}>Хохирлын дүн</th>
                    <th style={styles.th}>Хөнгөн осол</th>
                    <th style={styles.th}>Огноо</th>
                  </tr>
                </thead>
                <tbody>
                  {accidents.map((acc, i) => (
                    <tr key={acc._id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8fafc' }}>
                      <td style={styles.td}>
                        <span style={styles.accNum}>{acc.accidentNumber}</span>
                      </td>
                      <td style={styles.td}>
                        <div style={styles.personName}>
                          {acc.reportedBy?.lastName} {acc.reportedBy?.firstName}
                        </div>
                      </td>
                      <td style={styles.td}>{acc.location?.address || '-'}</td>
                      <td style={styles.td}>
                        <span style={styles.amount}>
                          {formatCurrency(acc.damageAssessment?.totalAmount || acc.propertyDamage?.estimated)}
                        </span>
                      </td>
                      <td style={styles.td}>
                        {acc.isMinorAccident
                          ? <span style={styles.yes}>✅ Тийм</span>
                          : <span style={styles.no}>❌ Үгүй</span>
                        }
                      </td>
                      <td style={styles.td}>{formatDate(acc.accidentDate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}

          {/* Нэхэмжлэлүүд */}
          {tab === 'claims' && (
            claims.length === 0 ? (
              <div style={styles.empty}>
                <div style={styles.emptyIcon}>📋</div>
                <p>Нэхэмжлэл байхгүй байна</p>
              </div>
            ) : (
              <table style={styles.table}>
                <thead>
                  <tr style={styles.thead}>
                    <th style={styles.th}>Ослын №</th>
                    <th style={styles.th}>Нэхэмжлэгч</th>
                    <th style={styles.th}>Нийт дүн</th>
                    <th style={styles.th}>Огноо</th>
                    <th style={styles.th}>Төлөв</th>
                    <th style={styles.th}>Үйлдэл</th>
                  </tr>
                </thead>
                <tbody>
                  {claims.map((claim, i) => (
                    <tr key={claim._id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8fafc' }}>
                      <td style={styles.td}>
                        <span style={styles.accNum}>{claim.accident?.accidentNumber}</span>
                      </td>
                      <td style={styles.td}>
                        <div style={styles.personName}>
                          {claim.claimant?.lastName} {claim.claimant?.firstName}
                        </div>
                        <div style={styles.personPhone}>{claim.claimant?.phone}</div>
                      </td>
                      <td style={styles.td}>
                        <span style={styles.amount}>
                          {formatCurrency(claim.damageAssessment?.totalEstimated)}
                        </span>
                      </td>
                      <td style={styles.td}>{formatDate(claim.createdAt)}</td>
                      <td style={styles.td}>
                        <span style={{
                          backgroundColor: statusColor(claim.status) + '20',
                          color:           statusColor(claim.status),
                          padding:         '4px 10px',
                          borderRadius:    '20px',
                          fontSize:        '12px',
                          fontWeight:      '700',
                        }}>
                          {statusLabel(claim.status)}
                        </span>
                      </td>
                      <td style={styles.td}>
                        {claim.status === 'submitted' ? (
                          <button style={styles.decideBtn} onClick={() => setSelected(claim)}>
                            ⚖️ Шийдвэрлэх
                          </button>
                        ) : (
                          <span style={styles.doneText}>✅ Шийдвэрлэсэн</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}
        </div>
      )}

      {/* Modal */}
      {selected && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>⚖️ Нэхэмжлэл шийдвэрлэх</h3>
              <span style={styles.modalAccNum}>{selected.accident?.accidentNumber}</span>
            </div>

            <div style={styles.claimInfo}>
              <div style={styles.claimInfoRow}>
                <span style={styles.claimInfoLabel}>Нэхэмжлэгч</span>
                <span style={styles.claimInfoValue}>
                  {selected.claimant?.lastName} {selected.claimant?.firstName}
                </span>
              </div>
              <div style={styles.claimInfoRow}>
                <span style={styles.claimInfoLabel}>Хүсэлт дүн</span>
                <span style={{ ...styles.claimInfoValue, fontWeight: '700', color: '#1a56a0' }}>
                  {formatCurrency(selected.damageAssessment?.totalEstimated)}
                </span>
              </div>
            </div>

            <div style={styles.modalBody}>
              <form onSubmit={handleDecision}>
                <div style={styles.field}>
                  <label style={styles.label}>Шийдвэр</label>
                  <div style={styles.decisionGroup}>
                    {[
                      { value: 'approved', label: '✅ Зөвшөөрөх', color: '#059669', bg: '#f0fdf4', border: '#86efac' },
                      { value: 'rejected', label: '❌ Татгалзах', color: '#dc2626', bg: '#fef2f2', border: '#fca5a5' },
                    ].map((opt) => (
                      <div
                        key={opt.value}
                        style={{
                          ...styles.decisionCard,
                          border:          `2px solid ${form.decision === opt.value ? opt.border : '#e2e8f0'}`,
                          backgroundColor: form.decision === opt.value ? opt.bg : '#f8fafc',
                          color:           form.decision === opt.value ? opt.color : '#64748b',
                        }}
                        onClick={() => setForm({ ...form, decision: opt.value })}
                      >
                        <span style={styles.decisionLabel}>{opt.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {form.decision === 'approved' ? (
                  <div style={styles.field}>
                    <label style={styles.label}>Зөвшөөрсөн дүн (₮)</label>
                    <input
                      style={styles.input}
                      type="number"
                      required
                      value={form.approvedAmount}
                      onChange={(e) => setForm({ ...form, approvedAmount: e.target.value })}
                      placeholder="500000"
                    />
                  </div>
                ) : (
                  <div style={styles.field}>
                    <label style={styles.label}>Татгалзсан шалтгаан *</label>
                    <textarea
                      style={{ ...styles.input, height: '80px' }}
                      required
                      value={form.rejectionReason}
                      onChange={(e) => setForm({ ...form, rejectionReason: e.target.value })}
                      placeholder="Татгалзсан шалтгааг дэлгэрэнгүй бичнэ үү..."
                    />
                  </div>
                )}

                <div style={styles.field}>
                  <label style={styles.label}>Нэмэлт тэмдэглэл</label>
                  <textarea
                    style={{ ...styles.input, height: '60px' }}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Нэмэлт тэмдэглэл..."
                  />
                </div>

                <div style={styles.modalActions}>
                  <button
                    type="submit"
                    style={{
                      ...styles.confirmBtn,
                      backgroundColor: form.decision === 'approved' ? '#059669' : '#dc2626',
                    }}
                  >
                    {form.decision === 'approved' ? '✅ Зөвшөөрөх' : '❌ Татгалзах'}
                  </button>
                  <button type="button" style={styles.cancelBtn} onClick={() => setSelected(null)}>
                    Болих
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

const styles = {
  pageHeader:     { marginBottom: '24px' },
  title:          { fontSize: '26px', fontWeight: '800', color: '#1e293b', marginBottom: '4px' },
  subtitle:       { color: '#64748b', fontSize: '14px' },
  msgBox:         { padding: '14px 18px', borderRadius: '12px', marginBottom: '20px', fontSize: '14px', fontWeight: '600' },
  statsRow:       { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' },
  statCard:       { backgroundColor: '#fff', borderRadius: '14px', padding: '20px', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' },
  statIcon:       { fontSize: '24px' },
  statVal:        { fontSize: '26px', fontWeight: '800' },
  statLabel:      { fontSize: '12px', color: '#64748b', fontWeight: '500' },
  tabs:           { display: 'flex', gap: '8px', marginBottom: '16px' },
  tab:            { padding: '10px 20px', border: '1px solid #e2e8f0', borderRadius: '10px', cursor: 'pointer', backgroundColor: '#fff', color: '#475569', fontSize: '14px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' },
  activeTab:      { backgroundColor: '#1a56a0', color: '#fff', border: '1px solid #1a56a0' },
  badge:          { backgroundColor: '#ef4444', color: '#fff', borderRadius: '50%', padding: '2px 7px', fontSize: '11px', fontWeight: '800' },
  loading:        { textAlign: 'center', padding: '40px', color: '#64748b' },
  tableCard:      { backgroundColor: '#fff', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' },
  empty:          { textAlign: 'center', padding: '60px', color: '#94a3b8' },
  emptyIcon:      { fontSize: '40px', marginBottom: '12px' },
  table:          { width: '100%', borderCollapse: 'collapse' },
  thead:          { backgroundColor: '#1a56a0' },
  th:             { padding: '14px 20px', textAlign: 'left', color: '#fff', fontSize: '13px', fontWeight: '600' },
  td:             { padding: '14px 20px', fontSize: '14px', color: '#374151', borderTop: '1px solid #f1f5f9' },
  accNum:         { fontWeight: '800', color: '#1a56a0' },
  personName:     { fontWeight: '600', color: '#1e293b' },
  personPhone:    { fontSize: '12px', color: '#94a3b8', marginTop: '2px' },
  amount:         { fontWeight: '700', color: '#1e293b' },
  yes:            { color: '#10b981', fontWeight: '700', fontSize: '13px' },
  no:             { color: '#ef4444', fontWeight: '700', fontSize: '13px' },
  decideBtn:      { backgroundColor: '#8b5cf6', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '700' },
  doneText:       { color: '#10b981', fontWeight: '600', fontSize: '13px' },
  overlay:        { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15,20,40,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' },
  modal:          { backgroundColor: '#fff', borderRadius: '20px', width: '100%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' },
  modalHeader:    { background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)', padding: '24px 28px', borderRadius: '20px 20px 0 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle:     { color: '#fff', fontSize: '18px', fontWeight: '700', margin: 0 },
  modalAccNum:    { backgroundColor: 'rgba(255,255,255,0.2)', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: '700' },
  claimInfo:      { backgroundColor: '#faf5ff', padding: '16px 28px', borderBottom: '1px solid #e9d5ff' },
  claimInfoRow:   { display: 'flex', gap: '8px', marginBottom: '6px', fontSize: '14px' },
  claimInfoLabel: { color: '#7c3aed', fontWeight: '600', minWidth: '90px', fontSize: '13px' },
  claimInfoValue: { color: '#1e293b' },
  modalBody:      { padding: '24px 28px' },
  field:          { marginBottom: '18px' },
  label:          { display: 'block', marginBottom: '8px', color: '#374151', fontSize: '13px', fontWeight: '600' },
  input:          { width: '100%', padding: '11px 14px', border: '2px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', outline: 'none', backgroundColor: '#f8fafc', boxSizing: 'border-box' },
  decisionGroup:  { display: 'flex', gap: '12px' },
  decisionCard:   { flex: 1, padding: '14px', borderRadius: '12px', cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s' },
  decisionLabel:  { fontSize: '15px', fontWeight: '700' },
  modalActions:   { display: 'flex', gap: '12px' },
  confirmBtn:     { flex: 1, padding: '13px', color: '#fff', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: '15px', fontWeight: '700' },
  cancelBtn:      { flex: 1, padding: '13px', backgroundColor: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: '15px', fontWeight: '600' },
};

export default InsuranceDashboard;