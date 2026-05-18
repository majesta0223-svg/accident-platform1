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
  const [tab,       setTab]       = useState('accidents'); // accidents | claims
  const [form,      setForm]      = useState({ decision: 'approved', approvedAmount: '', rejectionReason: '', notes: '' });
  const [msg,       setMsg]       = useState('');

  const loadData = async () => {
    try {
      const [claimRes, accRes] = await Promise.all([
        getClaimsAPI(),
        getAccidentsAPI({ status: 'police_reviewed' }),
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

  return (
    <Layout>
      <h2 style={styles.title}>🏦 Даатгалын самбар</h2>
      {msg && <div style={styles.msg}>{msg}</div>}

      {/* Tab */}
      <div style={styles.tabs}>
        <button
          style={{ ...styles.tab, ...(tab === 'accidents' ? styles.activeTab : {}) }}
          onClick={() => setTab('accidents')}
        >
          🚗 Цагдаа шалгасан ослууд
          {accidents.length > 0 && (
            <span style={styles.badge}>{accidents.length}</span>
          )}
        </button>
        <button
          style={{ ...styles.tab, ...(tab === 'claims' ? styles.activeTab : {}) }}
          onClick={() => setTab('claims')}
        >
          📋 Нэхэмжлэлүүд
          {claims.length > 0 && (
            <span style={styles.badge}>{claims.length}</span>
          )}
        </button>
      </div>

      {loading ? (
        <p style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
          Ачааллаж байна...
        </p>
      ) : (
        <>
          {/* Цагдаа шалгасан ослууд */}
          {tab === 'accidents' && (
            <div style={styles.table}>
              {accidents.length === 0 ? (
                <p style={styles.empty}>Цагдаа шалгасан осол байхгүй байна</p>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={styles.thead}>
                      <th style={styles.th}>Ослын №</th>
                      <th style={styles.th}>Жолооч</th>
                      <th style={styles.th}>Байршил</th>
                      <th style={styles.th}>Огноо</th>
                      <th style={styles.th}>Хөнгөн осол</th>
                      <th style={styles.th}>Хохирлын дүн</th>
                    </tr>
                  </thead>
                  <tbody>
                    {accidents.map((acc, i) => (
                      <tr
                        key={acc._id}
                        style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8fafc' }}
                      >
                        <td style={styles.td}>
                          <b style={{ color: '#1a56a0' }}>{acc.accidentNumber}</b>
                        </td>
                        <td style={styles.td}>
                          {acc.reportedBy?.firstName} {acc.reportedBy?.lastName}
                        </td>
                        <td style={styles.td}>{acc.location?.address || '-'}</td>
                        <td style={styles.td}>{formatDate(acc.accidentDate)}</td>
                        <td style={styles.td}>
                          {acc.isMinorAccident
                            ? <span style={styles.yes}>✅ Тийм</span>
                            : <span style={styles.no}>❌ Үгүй</span>
                          }
                        </td>
                        <td style={styles.td}>
                          {formatCurrency(acc.propertyDamage?.estimated)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* Нэхэмжлэлүүд */}
          {tab === 'claims' && (
            <div style={styles.table}>
              {claims.length === 0 ? (
                <p style={styles.empty}>Нэхэмжлэл байхгүй байна</p>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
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
                      <tr
                        key={claim._id}
                        style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8fafc' }}
                      >
                        <td style={styles.td}>
                          <b style={{ color: '#1a56a0' }}>
                            {claim.accident?.accidentNumber}
                          </b>
                        </td>
                        <td style={styles.td}>
                          {claim.claimant?.firstName} {claim.claimant?.lastName}
                        </td>
                        <td style={styles.td}>
                          {formatCurrency(claim.damageAssessment?.totalEstimated)}
                        </td>
                        <td style={styles.td}>{formatDate(claim.createdAt)}</td>
                        <td style={styles.td}>
                          <span style={{
                            color:      statusColor(claim.status),
                            fontWeight: '600',
                            fontSize:   '13px',
                          }}>
                            {claim.status}
                          </span>
                        </td>
                        <td style={styles.td}>
                          {claim.status === 'submitted' ? (
                            <button
                              style={styles.reviewBtn}
                              onClick={() => setSelected(claim)}
                            >
                              Шийдвэрлэх
                            </button>
                          ) : (
                            <span style={{ color: '#10b981', fontSize: '13px' }}>
                              ✅ Шийдвэрлэсэн
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </>
      )}

      {/* Шийдвэр гаргах modal */}
      {selected && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>🏦 Нэхэмжлэл шийдвэрлэх</h3>
            <p style={{ color: '#64748b', marginBottom: '20px' }}>
              Ослын №: <b>{selected.accident?.accidentNumber}</b> |
              Нэхэмжлэгч: <b>{selected.claimant?.firstName} {selected.claimant?.lastName}</b>
            </p>

            <form onSubmit={handleDecision}>
              <div style={styles.field}>
                <label style={styles.label}>Шийдвэр</label>
                <select
                  style={styles.input}
                  value={form.decision}
                  onChange={(e) => setForm({ ...form, decision: e.target.value })}
                >
                  <option value="approved">✅ Зөвшөөрөх</option>
                  <option value="rejected">❌ Татгалзах</option>
                </select>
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
                  <label style={styles.label}>Татгалзсан шалтгаан</label>
                  <textarea
                    style={{ ...styles.input, height: '80px' }}
                    required
                    value={form.rejectionReason}
                    onChange={(e) => setForm({ ...form, rejectionReason: e.target.value })}
                  />
                </div>
              )}

              <div style={styles.field}>
                <label style={styles.label}>Тэмдэглэл</label>
                <textarea
                  style={{ ...styles.input, height: '60px' }}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  type="submit"
                  style={{
                    ...styles.submitBtn,
                    backgroundColor: form.decision === 'approved' ? '#059669' : '#dc2626',
                  }}
                >
                  {form.decision === 'approved' ? '✅ Зөвшөөрөх' : '❌ Татгалзах'}
                </button>
                <button
                  type="button"
                  style={styles.cancelBtn}
                  onClick={() => setSelected(null)}
                >
                  Болих
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

const styles = {
  title:     { color: '#1e293b', marginBottom: '24px' },
  msg:       { padding: '12px', borderRadius: '8px', marginBottom: '16px', backgroundColor: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0' },
  tabs:      { display: 'flex', gap: '8px', marginBottom: '24px' },
  tab:       { padding: '10px 24px', border: '1px solid #d1d5db', borderRadius: '8px', cursor: 'pointer', backgroundColor: '#fff', color: '#475569', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' },
  activeTab: { backgroundColor: '#1a56a0', color: '#fff', border: '1px solid #1a56a0' },
  badge:     { backgroundColor: '#ef4444', color: '#fff', borderRadius: '50%', padding: '2px 7px', fontSize: '12px', fontWeight: '700' },
  table:     { backgroundColor: '#fff', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' },
  empty:     { textAlign: 'center', padding: '40px', color: '#94a3b8' },
  thead:     { backgroundColor: '#1a56a0' },
  th:        { padding: '14px 16px', textAlign: 'left', color: '#fff', fontSize: '13px', fontWeight: '600' },
  td:        { padding: '14px 16px', fontSize: '14px', color: '#374151', borderTop: '1px solid #f1f5f9' },
  yes:       { color: '#10b981', fontWeight: '600', fontSize: '13px' },
  no:        { color: '#ef4444', fontWeight: '600', fontSize: '13px' },
  reviewBtn: { backgroundColor: '#1a56a0', color: '#fff', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' },
  overlay:   { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal:     { backgroundColor: '#fff', borderRadius: '12px', padding: '32px', width: '100%', maxWidth: '480px', maxHeight: '90vh', overflowY: 'auto' },
  modalTitle:{ margin: '0 0 16px', color: '#1e293b' },
  field:     { marginBottom: '16px' },
  label:     { display: 'block', marginBottom: '6px', color: '#374151', fontSize: '14px', fontWeight: '500' },
  input:     { width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' },
  submitBtn: { flex: 1, padding: '12px', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px' },
  cancelBtn: { flex: 1, padding: '12px', backgroundColor: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px' },
};

export default InsuranceDashboard;