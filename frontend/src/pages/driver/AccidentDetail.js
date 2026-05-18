import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getAccidentByIdAPI } from '../../api/accidentAPI';
import { uploadMultipleEvidenceAPI } from '../../api/evidenceAPI';
import { submitClaimAPI } from '../../api/claimAPI';
import Layout from '../../components/layout/Layout';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate, formatCurrency } from '../../utils/helpers';

const AccidentDetail = () => {
  const { id }                    = useParams();
  const navigate                  = useNavigate();
  const [accident,  setAccident]  = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [files,     setFiles]     = useState([]);
  const [uploading, setUploading] = useState(false);
  const [claiming,  setClaiming]  = useState(false);
  const [msg,       setMsg]       = useState({ text: '', type: '' });

  const loadAccident = () => {
    getAccidentByIdAPI(id)
      .then((res) => setAccident(res.data.accident))
      .catch(() => navigate('/driver'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadAccident(); }, [id]);

  const showMsg = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 4000);
  };

  const handleUpload = async () => {
    if (!files.length) return;
    setUploading(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append('files', f));
      await uploadMultipleEvidenceAPI(id, formData);
      showMsg('✅ Зураг амжилттай хуулагдлаа');
      setFiles([]);
      loadAccident();
    } catch (err) {
      showMsg('❌ ' + (err.response?.data?.message || 'Алдаа гарлаа'), 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleClaim = async () => {
    setClaiming(true);
    try {
      await submitClaimAPI(id, { notes: 'Нэхэмжлэл гаргасан' });
      showMsg('✅ Нэхэмжлэл амжилттай гаргагдлаа');
      loadAccident();
    } catch (err) {
      showMsg('❌ ' + (err.response?.data?.message || 'Алдаа гарлаа'), 'error');
    } finally {
      setClaiming(false);
    }
  };

  if (loading) return (
    <Layout>
      <div style={styles.loadingBox}>
        <div style={styles.spinner} />
        <p>Ачааллаж байна...</p>
      </div>
    </Layout>
  );

  if (!accident) return null;

  const steps = [
    { key: 'pending',         label: 'Бүртгэгдсэн',    icon: '📝' },
    { key: 'police_reviewed', label: 'Цагдаа шалгасан', icon: '👮' },
    { key: 'assessed',        label: 'Үнэлгээ дууссан', icon: '📋' },
    { key: 'claim_approved',  label: 'Нөхөн төлбөр',   icon: '✅' },
  ];

  const stepIndex = {
    pending:          0,
    police_reviewing: 0,
    police_reviewed:  1,
    assessing:        1,
    assessed:         2,
    claim_submitted:  2,
    claim_processing: 2,
    claim_approved:   3,
    claim_rejected:   3,
    closed:           3,
  }[accident.status] ?? 0;

  return (
    <Layout>
      {/* Header */}
      <div style={styles.header}>
        <button onClick={() => navigate('/driver')} style={styles.backBtn}>
          ← Буцах
        </button>
        <div style={styles.headerInfo}>
          <div>
            <h1 style={styles.title}>{accident.accidentNumber}</h1>
            <p style={styles.date}>📅 {formatDate(accident.accidentDate)}</p>
          </div>
          <StatusBadge status={accident.status} />
        </div>
      </div>

      {/* Мессеж */}
      {msg.text && (
        <div style={{
          ...styles.msgBox,
          backgroundColor: msg.type === 'error' ? '#fef2f2' : '#f0fdf4',
          color:           msg.type === 'error' ? '#dc2626'  : '#166534',
          border:          `1px solid ${msg.type === 'error' ? '#fecaca' : '#bbf7d0'}`,
        }}>
          {msg.text}
        </div>
      )}

      {/* Явц */}
      <div style={styles.progressCard}>
        <h3 style={styles.cardTitle}>📊 Ослын явц</h3>
        <div style={styles.steps}>
          {steps.map((step, i) => (
            <div key={step.key} style={styles.stepItem}>
              <div style={{
                ...styles.stepCircle,
                backgroundColor: i <= stepIndex ? '#1a56a0' : '#e2e8f0',
                color:           i <= stepIndex ? '#fff'     : '#94a3b8',
              }}>
                {i < stepIndex ? '✓' : step.icon}
              </div>
              <div style={{
                ...styles.stepLabel,
                color:      i <= stepIndex ? '#1a56a0' : '#94a3b8',
                fontWeight: i === stepIndex ? '700' : '500',
              }}>
                {step.label}
              </div>
              {i < steps.length - 1 && (
                <div style={{
                  ...styles.stepLine,
                  backgroundColor: i < stepIndex ? '#1a56a0' : '#e2e8f0',
                }} />
              )}
            </div>
          ))}
        </div>
      </div>

      <div style={styles.grid}>
        {/* Зүүн тал */}
        <div style={styles.leftCol}>

          {/* Ослын мэдээлэл */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>📋 Ослын мэдээлэл</h3>
            <div style={styles.infoGrid}>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Тайлбар</span>
                <span style={styles.infoValue}>{accident.description}</span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Байршил</span>
                <span style={styles.infoValue}>{accident.location?.address || '-'}</span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>GPS</span>
                <span style={styles.infoValue}>
                  {accident.location?.coordinates?.join(', ') || '-'}
                </span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Цаг агаар</span>
                <span style={styles.infoValue}>{accident.weatherCondition || '-'}</span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Замын байдал</span>
                <span style={styles.infoValue}>{accident.roadCondition || '-'}</span>
              </div>
            </div>
          </div>

          {/* Зураг upload */}
          {['pending', 'police_reviewing', 'police_reviewed'].includes(accident.status) && (
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>📸 Нотлох баримт нэмэх</h3>
              <div style={styles.uploadBox}>
                <input
                  type="file"
                  multiple
                  accept="image/*,video/*"
                  onChange={(e) => setFiles(e.target.files)}
                  style={styles.fileInput}
                  id="fileUpload"
                />
                <label htmlFor="fileUpload" style={styles.fileLabel}>
                  <span style={styles.fileLabelIcon}>📁</span>
                  <span style={styles.fileLabelText}>
                    {files.length > 0
                      ? `${files.length} файл сонгогдсон`
                      : 'Файл сонгох (зураг, видео)'}
                  </span>
                </label>
                <button
                  style={{
                    ...styles.uploadBtn,
                    opacity: (uploading || !files.length) ? 0.6 : 1,
                  }}
                  onClick={handleUpload}
                  disabled={uploading || !files.length}
                >
                  {uploading ? '⏳ Хуулж байна...' : '📤 Хуулах'}
                </button>
              </div>
            </div>
          )}

          {/* Хуулагдсан зургууд */}
          {accident.evidence?.length > 0 && (
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>
                🖼️ Хавсаргасан файлууд ({accident.evidence.length})
              </h3>
              <div style={styles.evidenceGrid}>
                {accident.evidence.map((ev) => (
                  <div key={ev._id} style={styles.evidenceItem}>
                    {ev.fileType === 'image' ? (
                      <img
                        src={`http://localhost:5000${ev.fileUrl}`}
                        alt={ev.fileName}
                        style={styles.evidenceImg}
                      />
                    ) : (
                      <div style={styles.fileIconBox}>
                        <span style={{ fontSize: '28px' }}>📄</span>
                        <span style={{ fontSize: '11px', color: '#64748b' }}>
                          {ev.fileName}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Баруун тал */}
        <div style={styles.rightCol}>

          {/* Цагдаагийн шалгалт */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>👮 Цагдаагийн шалгалт</h3>
            {accident.policeReview ? (
              <div>
                <div style={styles.reviewItem}>
                  <span style={styles.reviewLabel}>Хөнгөн осол</span>
                  <span style={{
                    ...styles.reviewBadge,
                    backgroundColor: accident.isMinorAccident ? '#dcfce7' : '#fee2e2',
                    color:           accident.isMinorAccident ? '#16a34a' : '#dc2626',
                  }}>
                    {accident.isMinorAccident ? '✅ Тийм' : '❌ Үгүй'}
                  </span>
                </div>
                <div style={styles.reviewItem}>
                  <span style={styles.reviewLabel}>Дүгнэлт</span>
                  <span style={styles.reviewValue}>
                    {accident.policeReview.findings}
                  </span>
                </div>
                {accident.policeReview.protocolNumber && (
                  <div style={styles.reviewItem}>
                    <span style={styles.reviewLabel}>Протокол №</span>
                    <span style={styles.reviewValue}>
                      {accident.policeReview.protocolNumber}
                    </span>
                  </div>
                )}
                {accident.policeReview.violationCode && (
                  <div style={styles.reviewItem}>
                    <span style={styles.reviewLabel}>Зөрчлийн код</span>
                    <span style={styles.reviewValue}>
                      {accident.policeReview.violationCode}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div style={styles.pendingBox}>
                <span style={styles.pendingIcon}>⏳</span>
                <span style={styles.pendingText}>Цагдаагийн шалгалт хүлээгдэж байна</span>
              </div>
            )}
          </div>

          {/* Үнэлгээ */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>📋 Хохирлын үнэлгээ</h3>
            {accident.damageAssessment ? (
              <div>
                {[
                  { label: '🚗 Тээврийн хэрэгсэл', value: accident.damageAssessment.vehicleDamage?.amount },
                  { label: '🏥 Эмнэлгийн зардал',  value: accident.damageAssessment.medicalExpenses?.amount },
                  { label: '📦 Бусад хохирол',      value: accident.damageAssessment.otherDamages?.amount },
                ].map((item) => (
                  <div key={item.label} style={styles.assessRow}>
                    <span style={styles.assessLabel}>{item.label}</span>
                    <span style={styles.assessValue}>{formatCurrency(item.value)}</span>
                  </div>
                ))}
                <div style={styles.assessTotal}>
                  <span>Нийт дүн</span>
                  <span style={styles.assessTotalValue}>
                    {formatCurrency(accident.damageAssessment.totalAmount)}
                  </span>
                </div>
              </div>
            ) : (
              <div style={styles.pendingBox}>
                <span style={styles.pendingIcon}>⏳</span>
                <span style={styles.pendingText}>Үнэлгээ хүлээгдэж байна</span>
              </div>
            )}
          </div>

          {/* Даатгалын нэхэмжлэл */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>🏦 Даатгалын нэхэмжлэл</h3>
            {accident.insuranceClaim ? (
              <div>
                <div style={styles.reviewItem}>
                  <span style={styles.reviewLabel}>Төлөв</span>
                  <span style={styles.reviewValue}>{accident.insuranceClaim.status}</span>
                </div>
                {accident.insuranceClaim.approvedAmount > 0 && (
                  <div style={styles.approvedBox}>
                    <div style={styles.approvedLabel}>Зөвшөөрөгдсөн дүн</div>
                    <div style={styles.approvedAmount}>
                      {formatCurrency(accident.insuranceClaim.approvedAmount)}
                    </div>
                  </div>
                )}
                {accident.insuranceClaim.rejectionReason && (
                  <div style={styles.rejectedBox}>
                    <div style={styles.rejectedLabel}>Татгалзсан шалтгаан</div>
                    <div style={styles.rejectedReason}>
                      {accident.insuranceClaim.rejectionReason}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div style={styles.pendingBox}>
                <span style={styles.pendingIcon}>⏳</span>
                <span style={styles.pendingText}>Нэхэмжлэл гараагүй байна</span>
              </div>
            )}
          </div>

          {/* Нэхэмжлэл гаргах товч */}
          {accident.status === 'assessed' && !accident.insuranceClaim && (
            <button
              style={styles.claimBtn}
              onClick={handleClaim}
              disabled={claiming}
            >
              {claiming ? '⏳ Гаргаж байна...' : '🏦 Даатгалд нэхэмжлэл гаргах'}
            </button>
          )}
        </div>
      </div>
    </Layout>
  );
};

const styles = {
  loadingBox:       { textAlign: 'center', padding: '80px', color: '#64748b' },
  spinner:          { width: '40px', height: '40px', border: '4px solid #e2e8f0', borderTop: '4px solid #1a56a0', borderRadius: '50%', margin: '0 auto 16px' },
  header:           { marginBottom: '24px' },
  backBtn:          { background: '#fff', border: '1px solid #e2e8f0', color: '#475569', padding: '10px 16px', borderRadius: '10px', fontSize: '14px', fontWeight: '600', marginBottom: '16px', cursor: 'pointer' },
  headerInfo:       { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  title:            { fontSize: '28px', fontWeight: '800', color: '#1e293b', marginBottom: '4px' },
  date:             { color: '#64748b', fontSize: '14px' },
  msgBox:           { padding: '14px 18px', borderRadius: '12px', marginBottom: '20px', fontSize: '14px', fontWeight: '600' },
  progressCard:     { backgroundColor: '#fff', borderRadius: '16px', padding: '24px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' },
  steps:            { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '16px', position: 'relative' },
  stepItem:         { display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', flex: 1 },
  stepCircle:       { width: '44px', height: '44px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: '700', marginBottom: '8px', zIndex: 1 },
  stepLabel:        { fontSize: '12px', textAlign: 'center' },
  stepLine:         { position: 'absolute', top: '22px', left: '50%', width: '100%', height: '2px', zIndex: 0 },
  grid:             { display: 'grid', gridTemplateColumns: '1fr 380px', gap: '20px' },
  leftCol:          { display: 'flex', flexDirection: 'column', gap: '16px' },
  rightCol:         { display: 'flex', flexDirection: 'column', gap: '16px' },
  card:             { backgroundColor: '#fff', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' },
  cardTitle:        { fontSize: '15px', fontWeight: '700', color: '#1e293b', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9' },
  infoGrid:         { display: 'flex', flexDirection: 'column', gap: '12px' },
  infoItem:         { display: 'flex', gap: '12px' },
  infoLabel:        { color: '#94a3b8', fontSize: '13px', fontWeight: '600', minWidth: '100px' },
  infoValue:        { color: '#1e293b', fontSize: '14px', flex: 1 },
  uploadBox:        { display: 'flex', flexDirection: 'column', gap: '12px' },
  fileInput:        { display: 'none' },
  fileLabel:        { display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 18px', border: '2px dashed #bfdbfe', borderRadius: '12px', backgroundColor: '#eff6ff', cursor: 'pointer' },
  fileLabelIcon:    { fontSize: '20px' },
  fileLabelText:    { fontSize: '14px', color: '#1a56a0', fontWeight: '500' },
  uploadBtn:        { padding: '12px', backgroundColor: '#1a56a0', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  evidenceGrid:     { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '10px' },
  evidenceItem:     { aspectRatio: '1', borderRadius: '10px', overflow: 'hidden', border: '1px solid #e2e8f0' },
  evidenceImg:      { width: '100%', height: '100%', objectFit: 'cover' },
  fileIconBox:      { width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc', gap: '4px', padding: '8px' },
  reviewItem:       { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px', gap: '8px' },
  reviewLabel:      { color: '#94a3b8', fontSize: '13px', fontWeight: '600', minWidth: '80px' },
  reviewBadge:      { padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '700' },
  reviewValue:      { color: '#1e293b', fontSize: '14px', flex: 1, textAlign: 'right' },
  assessRow:        { display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9' },
  assessLabel:      { color: '#475569', fontSize: '14px' },
  assessValue:      { color: '#1e293b', fontWeight: '600', fontSize: '14px' },
  assessTotal:      { display: 'flex', justifyContent: 'space-between', padding: '14px 16px', backgroundColor: '#f0f9ff', borderRadius: '10px', marginTop: '12px' },
  assessTotalValue: { color: '#1a56a0', fontWeight: '800', fontSize: '18px' },
  approvedBox:      { backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '16px', textAlign: 'center', marginTop: '8px' },
  approvedLabel:    { color: '#16a34a', fontSize: '13px', fontWeight: '600', marginBottom: '4px' },
  approvedAmount:   { color: '#15803d', fontSize: '24px', fontWeight: '800' },
  rejectedBox:      { backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', padding: '16px', marginTop: '8px' },
  rejectedLabel:    { color: '#dc2626', fontSize: '13px', fontWeight: '600', marginBottom: '4px' },
  rejectedReason:   { color: '#991b1b', fontSize: '14px' },
  pendingBox:       { display: 'flex', alignItems: 'center', gap: '10px', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '10px' },
  pendingIcon:      { fontSize: '20px' },
  pendingText:      { color: '#64748b', fontSize: '14px' },
  claimBtn:         { width: '100%', padding: '16px', background: 'linear-gradient(135deg, #059669, #047857)', color: '#fff', border: 'none', borderRadius: '14px', fontSize: '16px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 15px rgba(5,150,105,0.4)' },
};

export default AccidentDetail;