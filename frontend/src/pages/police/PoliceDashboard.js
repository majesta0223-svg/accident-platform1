import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPoliceAccidentsAPI } from '../../api/policeAPI';
import { createPoliceReviewAPI } from '../../api/policeAPI';
import Layout from '../../components/layout/Layout';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/helpers';

const PoliceDashboard = () => {
  const [accidents, setAccidents] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [selected,  setSelected]  = useState(null);
  const [form,      setForm]      = useState({ isMinorAccident: true, findings: '', violationCode: '', protocolNumber: '' });
  const [msg,       setMsg]       = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    getPoliceAccidentsAPI()
      .then((res) => setAccidents(res.data.accidents))
      .finally(() => setLoading(false));
  }, []);

  const handleReview = async (e) => {
    e.preventDefault();
    try {
      await createPoliceReviewAPI(selected._id, {
        ...form,
        isMinorAccident: form.isMinorAccident === 'true' || form.isMinorAccident === true,
      });
      setMsg('✅ Шалгалт амжилттай бүртгэгдлээ');
      setSelected(null);
      const res = await getPoliceAccidentsAPI();
      setAccidents(res.data.accidents);
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Алдаа гарлаа'));
    }
  };

  return (
    <Layout>
      <h2 style={styles.title}>👮 Цагдаагийн хяналтын самбар</h2>
      {msg && <div style={styles.msg}>{msg}</div>}

      {loading ? (
        <p style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>Ачааллаж байна...</p>
      ) : (
        <div style={styles.table}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={styles.thead}>
                <th style={styles.th}>Дугаар</th>
                <th style={styles.th}>Жолооч</th>
                <th style={styles.th}>Байршил</th>
                <th style={styles.th}>Огноо</th>
                <th style={styles.th}>Төлөв</th>
                <th style={styles.th}>Үйлдэл</th>
              </tr>
            </thead>
            <tbody>
              {accidents.map((acc, i) => (
                <tr key={acc._id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8fafc' }}>
                  <td style={styles.td}><b style={{ color: '#1a56a0' }}>{acc.accidentNumber}</b></td>
                  <td style={styles.td}>{acc.reportedBy?.firstName} {acc.reportedBy?.lastName}</td>
                  <td style={styles.td}>{acc.location?.address || '-'}</td>
                  <td style={styles.td}>{formatDate(acc.accidentDate)}</td>
                  <td style={styles.td}><StatusBadge status={acc.status} /></td>
                  <td style={styles.td}>
                    {!acc.policeReview ? (
                      <button style={styles.reviewBtn} onClick={() => setSelected(acc)}>
                        Шалгах
                      </button>
                    ) : (
                      <span style={{ color: '#10b981', fontSize: '13px' }}>✅ Шалгасан</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Шалгалтын modal */}
      {selected && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>👮 Шалгалт бүртгэх — {selected.accidentNumber}</h3>

            <form onSubmit={handleReview}>
              <div style={styles.field}>
                <label style={styles.label}>Хөнгөн осол эсэх?</label>
                <select style={styles.input} value={form.isMinorAccident}
                  onChange={(e) => setForm({ ...form, isMinorAccident: e.target.value })}>
                  <option value="true">Тийм — Хөнгөн осол</option>
                  <option value="false">Үгүй — Хүнд осол</option>
                </select>
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Шалгалтын дүгнэлт *</label>
                <textarea style={{ ...styles.input, height: '80px' }} required
                  value={form.findings}
                  onChange={(e) => setForm({ ...form, findings: e.target.value })}
                  placeholder="Шалгалтын дүгнэлтийг бичнэ үү..." />
              </div>

              <div style={styles.row}>
                <div style={styles.field}>
                  <label style={styles.label}>Зөрчлийн код</label>
                  <input style={styles.input} value={form.violationCode}
                    onChange={(e) => setForm({ ...form, violationCode: e.target.value })} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Протоколын №</label>
                  <input style={styles.input} value={form.protocolNumber}
                    onChange={(e) => setForm({ ...form, protocolNumber: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="submit" style={styles.submitBtn}>✅ Баталгаажуулах</button>
                <button type="button" style={styles.cancelBtn} onClick={() => setSelected(null)}>Болих</button>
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
  table:     { backgroundColor: '#fff', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' },
  thead:     { backgroundColor: '#1a56a0' },
  th:        { padding: '14px 16px', textAlign: 'left', color: '#fff', fontSize: '13px', fontWeight: '600' },
  td:        { padding: '14px 16px', fontSize: '14px', color: '#374151', borderTop: '1px solid #f1f5f9' },
  reviewBtn: { backgroundColor: '#1a56a0', color: '#fff', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' },
  overlay:   { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal:     { backgroundColor: '#fff', borderRadius: '12px', padding: '32px', width: '100%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' },
  modalTitle:{ margin: '0 0 24px', color: '#1e293b' },
  row:       { display: 'flex', gap: '16px' },
  field:     { marginBottom: '16px', flex: 1 },
  label:     { display: 'block', marginBottom: '6px', color: '#374151', fontSize: '14px', fontWeight: '500' },
  input:     { width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' },
  submitBtn: { flex: 1, padding: '12px', backgroundColor: '#1a56a0', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px' },
  cancelBtn: { flex: 1, padding: '12px', backgroundColor: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px' },
};

export default PoliceDashboard;