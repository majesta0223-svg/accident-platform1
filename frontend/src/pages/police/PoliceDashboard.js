import React, { useEffect, useState } from 'react';
import { getPoliceAccidentsAPI, createPoliceReviewAPI } from '../../api/policeAPI';
import Layout from '../../components/layout/Layout';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/helpers';

const PoliceDashboard = () => {
  const [accidents, setAccidents] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [selected,  setSelected]  = useState(null);
  const [msg,       setMsg]       = useState('');
  const [form, setForm] = useState({
    isMinorAccident: 'true',
    findings: '',
    violationCode: '',
    protocolNumber: '',
    faultPercentage: '',
  });

  const loadData = () => {
    setLoading(true);
    getPoliceAccidentsAPI()
      .then((res) => setAccidents(res.data.accidents))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, []);

  const pending  = accidents.filter(a => !a.policeReview).length;
  const reviewed = accidents.filter(a =>  a.policeReview).length;

  const handleReview = async (e) => {
    e.preventDefault();
    try {
      await createPoliceReviewAPI(selected._id, {
        ...form,
        isMinorAccident: form.isMinorAccident === 'true',
        faultPercentage: Number(form.faultPercentage || 0),
      });
      setMsg('✅ Шалгалт амжилттай бүртгэгдлээ');
      setSelected(null);
      loadData();
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Алдаа гарлаа'));
    }
  };

  return (
    <Layout>
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.title}>👮 Цагдаагийн хяналтын самбар</h1>
          <p style={styles.subtitle}>Ослын шалгалт, баталгаажуулалт</p>
        </div>
      </div>

      {msg && <div style={styles.msgBox}>{msg}</div>}

      {/* Статистик */}
      <div style={styles.statsRow}>
        {[
          { label: 'Нийт осол',       value: accidents.length, icon: '🚗', color: '#3b82f6' },
          { label: 'Шалгах шаардлагатай', value: pending,      icon: '⏳', color: '#f59e0b' },
          { label: 'Шалгасан',        value: reviewed,         icon: '✅', color: '#10b981' },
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
          <h2 style={styles.tableTitle}>📋 Ослын жагсаалт</h2>
        </div>

        {loading ? (
          <div style={styles.loading}>Ачааллаж байна...</div>
        ) : accidents.length === 0 ? (
          <div style={styles.empty}>Осол байхгүй байна</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.thead}>
                  <th style={styles.th}>Ослын №</th>
                  <th style={styles.th}>Жолооч</th>
                  <th style={styles.th}>Байршил</th>
                  <th style={styles.th}>Огноо</th>
                  <th style={styles.th}>Төлөв</th>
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
                    <td style={styles.td}><StatusBadge status={acc.status} /></td>
                    <td style={styles.td}>
                      {!acc.policeReview ? (
                        <button style={styles.reviewBtn} onClick={() => setSelected(acc)}>
                          🔍 Шалгах
                        </button>
                      ) : (
                        <span style={styles.doneText}>✅ Шалгасан</span>
                      )}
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
              <h3 style={styles.modalTitle}>👮 Шалгалт бүртгэх</h3>
              <div style={styles.modalAccNum}>{selected.accidentNumber}</div>
            </div>

            <div style={styles.accInfo}>
              <div style={styles.accInfoItem}>
                <span style={styles.accInfoLabel}>Жолооч</span>
                <span style={styles.accInfoValue}>
                  {selected.reportedBy?.lastName} {selected.reportedBy?.firstName}
                </span>
              </div>
              <div style={styles.accInfoItem}>
                <span style={styles.accInfoLabel}>Байршил</span>
                <span style={styles.accInfoValue}>{selected.location?.address || '-'}</span>
              </div>
              <div style={styles.accInfoItem}>
                <span style={styles.accInfoLabel}>Тайлбар</span>
                <span style={styles.accInfoValue}>{selected.description}</span>
              </div>
            </div>

            <form onSubmit={handleReview}>
              <div style={styles.field}>
                <label style={styles.label}>Хөнгөн осол эсэх?</label>
                <div style={styles.radioGroup}>
                  {[
                    { value: 'true',  label: '✅ Тийм — Хөнгөн осол' },
                    { value: 'false', label: '❌ Үгүй — Хүнд осол' },
                  ].map((opt) => (
                    <div
                      key={opt.value}
                      style={{
                        ...styles.radioCard,
                        ...(form.isMinorAccident === opt.value ? styles.radioCardActive : {}),
                      }}
                      onClick={() => setForm({ ...form, isMinorAccident: opt.value })}
                    >
                      {opt.label}
                    </div>
                  ))}
                </div>
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Шалгалтын дүгнэлт *</label>
                <textarea
                  style={{ ...styles.input, height: '90px' }}
                  required
                  value={form.findings}
                  onChange={(e) => setForm({ ...form, findings: e.target.value })}
                  placeholder="Шалгалтын дүгнэлтийг дэлгэрэнгүй бичнэ үү..."
                />
              </div>

              <div style={styles.row}>
                <div style={styles.field}>
                  <label style={styles.label}>Зөрчлийн код</label>
                  <input
                    style={styles.input}
                    value={form.violationCode}
                    onChange={(e) => setForm({ ...form, violationCode: e.target.value })}
                    placeholder="ЗХД-15"
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Протоколын №</label>
                  <input
                    style={styles.input}
                    value={form.protocolNumber}
                    onChange={(e) => setForm({ ...form, protocolNumber: e.target.value })}
                    placeholder="PRO-2024-001"
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Буруутай % </label>
                  <input
                    style={styles.input}
                    type="number"
                    min="0"
                    max="100"
                    value={form.faultPercentage}
                    onChange={(e) => setForm({ ...form, faultPercentage: e.target.value })}
                    placeholder="60"
                  />
                </div>
              </div>

              <div style={styles.modalActions}>
                <button type="submit" style={styles.confirmBtn}>
                  ✅ Баталгаажуулах
                </button>
                <button type="button" style={styles.cancelBtn} onClick={() => setSelected(null)}>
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
  pageHeader:    { marginBottom: '24px' },
  title:         { fontSize: '26px', fontWeight: '800', color: '#1e293b', marginBottom: '4px' },
  subtitle:      { color: '#64748b', fontSize: '14px' },
  msgBox:        { padding: '14px 18px', borderRadius: '12px', marginBottom: '20px', backgroundColor: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0', fontWeight: '600' },
  statsRow:      { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' },
  statCard:      { backgroundColor: '#fff', borderRadius: '14px', padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' },
  statIcon:      { fontSize: '28px' },
  statVal:       { fontSize: '28px', fontWeight: '800' },
  statLabel:     { fontSize: '13px', color: '#64748b', fontWeight: '500' },
  tableCard:     { backgroundColor: '#fff', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' },
  tableHeader:   { padding: '20px 24px', borderBottom: '1px solid #f1f5f9' },
  tableTitle:    { fontSize: '16px', fontWeight: '700', color: '#1e293b' },
  loading:       { textAlign: 'center', padding: '40px', color: '#64748b' },
  empty:         { textAlign: 'center', padding: '40px', color: '#94a3b8' },
  table:         { width: '100%', borderCollapse: 'collapse' },
  thead:         { backgroundColor: '#1a56a0' },
  th:            { padding: '14px 20px', textAlign: 'left', color: '#fff', fontSize: '13px', fontWeight: '600' },
  td:            { padding: '14px 20px', fontSize: '14px', color: '#374151', borderTop: '1px solid #f1f5f9' },
  accNum:        { fontWeight: '800', color: '#1a56a0', fontSize: '14px' },
  personName:    { fontWeight: '600', color: '#1e293b', fontSize: '14px' },
  personPhone:   { fontSize: '12px', color: '#94a3b8', marginTop: '2px' },
  reviewBtn:     { backgroundColor: '#1a56a0', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' },
  doneText:      { color: '#10b981', fontWeight: '600', fontSize: '13px' },
  overlay:       { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15,20,40,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' },
  modal:         { backgroundColor: '#fff', borderRadius: '20px', padding: '0', width: '100%', maxWidth: '560px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' },
  modalHeader:   { background: 'linear-gradient(135deg, #1a56a0, #0f3460)', padding: '24px 28px', borderRadius: '20px 20px 0 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle:    { color: '#fff', fontSize: '18px', fontWeight: '700', margin: 0 },
  modalAccNum:   { backgroundColor: 'rgba(255,255,255,0.2)', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: '700' },
  accInfo:       { backgroundColor: '#f8fafc', margin: '0', padding: '20px 28px', borderBottom: '1px solid #e2e8f0' },
  accInfoItem:   { display: 'flex', gap: '8px', marginBottom: '8px', fontSize: '14px' },
  accInfoLabel:  { color: '#94a3b8', fontWeight: '600', minWidth: '80px', fontSize: '13px' },
  accInfoValue:  { color: '#1e293b', flex: 1 },
  field:         { marginBottom: '18px', flex: 1, padding: '0 28px' },
  label:         { display: 'block', marginBottom: '8px', color: '#374151', fontSize: '13px', fontWeight: '600' },
  input:         { width: '100%', padding: '11px 14px', border: '2px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', outline: 'none', backgroundColor: '#f8fafc', boxSizing: 'border-box' },
  radioGroup:    { display: 'flex', gap: '12px' },
  radioCard:     { flex: 1, padding: '12px', border: '2px solid #e2e8f0', borderRadius: '10px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', textAlign: 'center', backgroundColor: '#f8fafc' },
  radioCardActive:{ border: '2px solid #1a56a0', backgroundColor: '#eff6ff', color: '#1a56a0' },
  row:           { display: 'flex', gap: '0' },
  modalActions:  { display: 'flex', gap: '12px', padding: '20px 28px 28px' },
  confirmBtn:    { flex: 1, padding: '13px', backgroundColor: '#1a56a0', color: '#fff', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: '15px', fontWeight: '700' },
  cancelBtn:     { flex: 1, padding: '13px', backgroundColor: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: '15px', fontWeight: '600' },
};

export default PoliceDashboard;