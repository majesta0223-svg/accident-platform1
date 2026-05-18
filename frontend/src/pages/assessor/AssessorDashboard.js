import React, { useEffect, useState } from 'react';
import { getAssessmentsAPI, createAssessmentAPI } from '../../api/assessmentAPI';
import Layout from '../../components/layout/Layout';
import { formatDate } from '../../utils/helpers';

const AssessorDashboard = () => {
  const [accidents, setAccidents] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [selected,  setSelected]  = useState(null);
  const [msg,       setMsg]       = useState('');
  const [form,      setForm]      = useState({
    vehicleDamage:   { description: '', amount: '' },
    medicalExpenses: { description: '', amount: '' },
    otherDamages:    { description: '', amount: '' },
    notes: '',
  });

  const total =
    Number(form.vehicleDamage.amount   || 0) +
    Number(form.medicalExpenses.amount || 0) +
    Number(form.otherDamages.amount    || 0);

  const loadData = () => {
    setLoading(true);
    getAssessmentsAPI()
      .then((res) => setAccidents(res.data.accidents))
      .catch((e)  => console.error(e))
      .finally(()  => setLoading(false));
  };

  useEffect(() => { loadData(); }, []);

  const resetForm = () => setForm({
    vehicleDamage:   { description: '', amount: '' },
    medicalExpenses: { description: '', amount: '' },
    otherDamages:    { description: '', amount: '' },
    notes: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createAssessmentAPI(selected._id, form);
      setMsg('✅ Үнэлгээ амжилттай бүртгэгдлээ');
      setSelected(null);
      resetForm();
      loadData();
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Алдаа гарлаа'));
    }
  };

  return (
    <Layout>
      <h2 style={styles.title}>📋 Үнэлгээний самбар</h2>
      {msg && <div style={styles.msg}>{msg}</div>}

      {loading ? (
        <p style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
          Ачааллаж байна...
        </p>
      ) : accidents.length === 0 ? (
        <div style={styles.empty}>
          <p>✅ Үнэлгээ хүлээж буй осол байхгүй байна</p>
        </div>
      ) : (
        <div style={styles.table}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={styles.thead}>
                <th style={styles.th}>Ослын №</th>
                <th style={styles.th}>Жолооч</th>
                <th style={styles.th}>Байршил</th>
                <th style={styles.th}>Огноо</th>
                <th style={styles.th}>Хөнгөн осол</th>
                <th style={styles.th}>Үйлдэл</th>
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
                      ? <span style={{ color: '#10b981', fontWeight: '600' }}>✅ Тийм</span>
                      : <span style={{ color: '#ef4444', fontWeight: '600' }}>❌ Үгүй</span>
                    }
                  </td>
                  <td style={styles.td}>
                    <button
                      style={styles.assessBtn}
                      onClick={() => { setSelected(acc); resetForm(); }}
                    >
                      Үнэлгээ хийх
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>
              📋 Хохирлын үнэлгээ — {selected.accidentNumber}
            </h3>
            <p style={{ color: '#64748b', marginBottom: '20px', fontSize: '14px' }}>
              Жолооч: <b>{selected.reportedBy?.firstName} {selected.reportedBy?.lastName}</b> |
              Байршил: <b>{selected.location?.address || '-'}</b>
            </p>

            <form onSubmit={handleSubmit}>

              <div style={styles.section}>
                <h4 style={styles.sectionTitle}>🚗 Тээврийн хэрэгслийн хохирол</h4>
                <div style={styles.row}>
                  <div style={{ flex: 2 }}>
                    <label style={styles.label}>Тайлбар</label>
                    <input
                      style={styles.input}
                      value={form.vehicleDamage.description}
                      onChange={(e) => setForm({
                        ...form,
                        vehicleDamage: { ...form.vehicleDamage, description: e.target.value },
                      })}
                      placeholder="Бампер, хаалга гэмтсэн..."
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={styles.label}>Дүн (₮)</label>
                    <input
                      style={styles.input}
                      type="number"
                      value={form.vehicleDamage.amount}
                      onChange={(e) => setForm({
                        ...form,
                        vehicleDamage: { ...form.vehicleDamage, amount: e.target.value },
                      })}
                      placeholder="500000"
                    />
                  </div>
                </div>
              </div>

              <div style={styles.section}>
                <h4 style={styles.sectionTitle}>🏥 Эмнэлгийн зардал</h4>
                <div style={styles.row}>
                  <div style={{ flex: 2 }}>
                    <label style={styles.label}>Тайлбар</label>
                    <input
                      style={styles.input}
                      value={form.medicalExpenses.description}
                      onChange={(e) => setForm({
                        ...form,
                        medicalExpenses: { ...form.medicalExpenses, description: e.target.value },
                      })}
                      placeholder="Эмнэлгийн үзлэг..."
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={styles.label}>Дүн (₮)</label>
                    <input
                      style={styles.input}
                      type="number"
                      value={form.medicalExpenses.amount}
                      onChange={(e) => setForm({
                        ...form,
                        medicalExpenses: { ...form.medicalExpenses, amount: e.target.value },
                      })}
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>

              <div style={styles.section}>
                <h4 style={styles.sectionTitle}>📦 Бусад хохирол</h4>
                <div style={styles.row}>
                  <div style={{ flex: 2 }}>
                    <label style={styles.label}>Тайлбар</label>
                    <input
                      style={styles.input}
                      value={form.otherDamages.description}
                      onChange={(e) => setForm({
                        ...form,
                        otherDamages: { ...form.otherDamages, description: e.target.value },
                      })}
                      placeholder="Бусад хохирол..."
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={styles.label}>Дүн (₮)</label>
                    <input
                      style={styles.input}
                      type="number"
                      value={form.otherDamages.amount}
                      onChange={(e) => setForm({
                        ...form,
                        otherDamages: { ...form.otherDamages, amount: e.target.value },
                      })}
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>

              <div style={styles.totalBox}>
                <span style={styles.totalLabel}>Нийт хохирлын дүн:</span>
                <span style={styles.totalAmount}>{total.toLocaleString()}₮</span>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={styles.label}>Нэмэлт тэмдэглэл</label>
                <textarea
                  style={{ ...styles.input, height: '70px' }}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Нэмэлт тэмдэглэл..."
                />
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="submit" style={styles.submitBtn}>
                  ✅ Үнэлгээ баталгаажуулах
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
  title:       { color: '#1e293b', marginBottom: '24px' },
  msg:         { padding: '12px', borderRadius: '8px', marginBottom: '16px', backgroundColor: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0' },
  empty:       { textAlign: 'center', padding: '60px', color: '#94a3b8', backgroundColor: '#fff', borderRadius: '10px', border: '1px solid #e2e8f0' },
  table:       { backgroundColor: '#fff', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' },
  thead:       { backgroundColor: '#1a56a0' },
  th:          { padding: '14px 16px', textAlign: 'left', color: '#fff', fontSize: '13px', fontWeight: '600' },
  td:          { padding: '14px 16px', fontSize: '14px', color: '#374151', borderTop: '1px solid #f1f5f9' },
  assessBtn:   { backgroundColor: '#f59e0b', color: '#fff', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' },
  overlay:     { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal:       { backgroundColor: '#fff', borderRadius: '12px', padding: '32px', width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' },
  modalTitle:  { margin: '0 0 12px', color: '#1e293b' },
  section:     { backgroundColor: '#f8fafc', borderRadius: '8px', padding: '16px', marginBottom: '16px', border: '1px solid #e2e8f0' },
  sectionTitle:{ margin: '0 0 12px', color: '#374151', fontSize: '14px', fontWeight: '600' },
  row:         { display: 'flex', gap: '12px' },
  label:       { display: 'block', marginBottom: '6px', color: '#374151', fontSize: '13px', fontWeight: '500' },
  input:       { width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' },
  totalBox:    { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1a56a0', color: '#fff', padding: '16px 20px', borderRadius: '8px', marginBottom: '20px' },
  totalLabel:  { fontSize: '15px', fontWeight: '600' },
  totalAmount: { fontSize: '24px', fontWeight: '700' },
  submitBtn:   { flex: 1, padding: '12px', backgroundColor: '#1a56a0', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px', fontWeight: '600' },
  cancelBtn:   { flex: 1, padding: '12px', backgroundColor: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px' },
};

export default AssessorDashboard;