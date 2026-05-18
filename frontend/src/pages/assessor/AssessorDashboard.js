import React, { useEffect, useState } from 'react';
import { getAssessmentsAPI, createAssessmentAPI } from '../../api/assessmentAPI';
import Layout from '../../components/layout/Layout';
import { formatDate } from '../../utils/helpers';

const AssessorDashboard = () => {
  const [accidents, setAccidents] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [selected,  setSelected]  = useState(null);
  const [msg,       setMsg]       = useState('');
  const [form, setForm] = useState({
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
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.title}>📋 Үнэлгээний самбар</h1>
          <p style={styles.subtitle}>Цагдаа шалгасан ослуудын хохирлын дүнг тооцоолно</p>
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
          { label: 'Үнэлгээ хүлээгдэж байна', value: accidents.length, icon: '⏳', color: '#f59e0b' },
        ].map((s) => (
          <div key={s.label} style={styles.statCard}>
            <span style={styles.statIcon}>{s.icon}</span>
            <span style={{ ...styles.statVal, color: s.color }}>{s.value}</span>
            <span style={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Хүснэгт */}
      <div style={styles.tableCard}>
        <div style={styles.tableHeader}>
          <h2 style={styles.tableTitle}>🚗 Үнэлгээ хийх ослуудын жагсаалт</h2>
        </div>

        {loading ? (
          <div style={styles.loading}>Ачааллаж байна...</div>
        ) : accidents.length === 0 ? (
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>✅</div>
            <p>Үнэлгээ хүлээж буй осол байхгүй байна</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={styles.table}>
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
                  <tr key={acc._id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8fafc' }}>
                    <td style={styles.td}>
                      <span style={styles.accNum}>{acc.accidentNumber}</span>
                    </td>
                    <td style={styles.td}>
                      <div style={styles.personName}>
                        {acc.reportedBy?.lastName} {acc.reportedBy?.firstName}
                      </div>
                      <div style={styles.personPhone}>{acc.reportedBy?.phone}</div>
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
                      <button
                        style={styles.assessBtn}
                        onClick={() => { setSelected(acc); resetForm(); }}
                      >
                        📋 Үнэлгээ хийх
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {selected && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>📋 Хохирлын үнэлгээ</h3>
              <span style={styles.modalAccNum}>{selected.accidentNumber}</span>
            </div>

            <div style={styles.accInfo}>
              <div style={styles.accInfoRow}>
                <span style={styles.accInfoLabel}>Жолооч</span>
                <span style={styles.accInfoValue}>
                  {selected.reportedBy?.lastName} {selected.reportedBy?.firstName}
                </span>
              </div>
              <div style={styles.accInfoRow}>
                <span style={styles.accInfoLabel}>Байршил</span>
                <span style={styles.accInfoValue}>{selected.location?.address || '-'}</span>
              </div>
            </div>

            <div style={styles.modalBody}>
              <form onSubmit={handleSubmit}>

                {[
                  {
                    key:         'vehicleDamage',
                    title:       '🚗 Тээврийн хэрэгслийн хохирол',
                    placeholder: 'Бампер, хаалга гэмтсэн...',
                  },
                  {
                    key:         'medicalExpenses',
                    title:       '🏥 Эмнэлгийн зардал',
                    placeholder: 'Эмнэлгийн үзлэг, эмчилгээ...',
                  },
                  {
                    key:         'otherDamages',
                    title:       '📦 Бусад хохирол',
                    placeholder: 'Бусад нэмэлт хохирол...',
                  },
                ].map((item) => (
                  <div key={item.key} style={styles.damageSection}>
                    <h4 style={styles.damageSectionTitle}>{item.title}</h4>
                    <div style={styles.damageRow}>
                      <div style={{ flex: 2 }}>
                        <label style={styles.label}>Тайлбар</label>
                        <input
                          style={styles.input}
                          value={form[item.key].description}
                          onChange={(e) => setForm({
                            ...form,
                            [item.key]: { ...form[item.key], description: e.target.value },
                          })}
                          placeholder={item.placeholder}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={styles.label}>Дүн (₮)</label>
                        <input
                          style={styles.input}
                          type="number"
                          value={form[item.key].amount}
                          onChange={(e) => setForm({
                            ...form,
                            [item.key]: { ...form[item.key], amount: e.target.value },
                          })}
                          placeholder="0"
                        />
                      </div>
                    </div>
                  </div>
                ))}

                {/* Нийт дүн */}
                <div style={styles.totalBox}>
                  <span style={styles.totalLabel}>Нийт хохирлын дүн</span>
                  <span style={styles.totalAmount}>{total.toLocaleString()}₮</span>
                </div>

                {/* Тэмдэглэл */}
                <div style={styles.field}>
                  <label style={styles.label}>Нэмэлт тэмдэглэл</label>
                  <textarea
                    style={{ ...styles.input, height: '70px' }}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Нэмэлт тэмдэглэл..."
                  />
                </div>

                <div style={styles.modalActions}>
                  <button type="submit" style={styles.confirmBtn}>
                    ✅ Үнэлгээ баталгаажуулах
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
  pageHeader:       { marginBottom: '24px' },
  title:            { fontSize: '26px', fontWeight: '800', color: '#1e293b', marginBottom: '4px' },
  subtitle:         { color: '#64748b', fontSize: '14px' },
  msgBox:           { padding: '14px 18px', borderRadius: '12px', marginBottom: '20px', fontSize: '14px', fontWeight: '600' },
  statsRow:         { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' },
  statCard:         { backgroundColor: '#fff', borderRadius: '14px', padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' },
  statIcon:         { fontSize: '28px' },
  statVal:          { fontSize: '28px', fontWeight: '800' },
  statLabel:        { fontSize: '13px', color: '#64748b', fontWeight: '500' },
  tableCard:        { backgroundColor: '#fff', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' },
  tableHeader:      { padding: '20px 24px', borderBottom: '1px solid #f1f5f9' },
  tableTitle:       { fontSize: '16px', fontWeight: '700', color: '#1e293b' },
  loading:          { textAlign: 'center', padding: '40px', color: '#64748b' },
  empty:            { textAlign: 'center', padding: '60px', color: '#94a3b8' },
  emptyIcon:        { fontSize: '48px', marginBottom: '12px' },
  table:            { width: '100%', borderCollapse: 'collapse' },
  thead:            { backgroundColor: '#1a56a0' },
  th:               { padding: '14px 20px', textAlign: 'left', color: '#fff', fontSize: '13px', fontWeight: '600' },
  td:               { padding: '14px 20px', fontSize: '14px', color: '#374151', borderTop: '1px solid #f1f5f9' },
  accNum:           { fontWeight: '800', color: '#1a56a0', fontSize: '14px' },
  personName:       { fontWeight: '600', color: '#1e293b', fontSize: '14px' },
  personPhone:      { fontSize: '12px', color: '#94a3b8', marginTop: '2px' },
  yes:              { color: '#10b981', fontWeight: '700', fontSize: '13px' },
  no:               { color: '#ef4444', fontWeight: '700', fontSize: '13px' },
  assessBtn:        { backgroundColor: '#f59e0b', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '700' },
  overlay:          { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15,20,40,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' },
  modal:            { backgroundColor: '#fff', borderRadius: '20px', width: '100%', maxWidth: '620px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' },
  modalHeader:      { background: 'linear-gradient(135deg, #f59e0b, #d97706)', padding: '24px 28px', borderRadius: '20px 20px 0 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle:       { color: '#fff', fontSize: '18px', fontWeight: '700', margin: 0 },
  modalAccNum:      { backgroundColor: 'rgba(255,255,255,0.2)', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: '700' },
  accInfo:          { backgroundColor: '#fffbeb', padding: '16px 28px', borderBottom: '1px solid #fde68a' },
  accInfoRow:       { display: 'flex', gap: '8px', marginBottom: '6px', fontSize: '14px' },
  accInfoLabel:     { color: '#92400e', fontWeight: '600', minWidth: '70px', fontSize: '13px' },
  accInfoValue:     { color: '#1e293b' },
  modalBody:        { padding: '24px 28px' },
  damageSection:    { backgroundColor: '#f8fafc', borderRadius: '12px', padding: '16px', marginBottom: '14px', border: '1px solid #e2e8f0' },
  damageSectionTitle: { fontSize: '14px', fontWeight: '700', color: '#374151', marginBottom: '12px' },
  damageRow:        { display: 'flex', gap: '12px' },
  field:            { marginBottom: '16px' },
  label:            { display: 'block', marginBottom: '7px', color: '#374151', fontSize: '13px', fontWeight: '600' },
  input:            { width: '100%', padding: '11px 14px', border: '2px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', outline: 'none', backgroundColor: '#fff', boxSizing: 'border-box' },
  totalBox:         { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, #1a56a0, #0f3460)', color: '#fff', padding: '18px 22px', borderRadius: '12px', marginBottom: '18px' },
  totalLabel:       { fontSize: '15px', fontWeight: '600' },
  totalAmount:      { fontSize: '26px', fontWeight: '800' },
  modalActions:     { display: 'flex', gap: '12px' },
  confirmBtn:       { flex: 1, padding: '13px', backgroundColor: '#1a56a0', color: '#fff', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: '15px', fontWeight: '700' },
  cancelBtn:        { flex: 1, padding: '13px', backgroundColor: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: '15px', fontWeight: '600' },
};

export default AssessorDashboard;