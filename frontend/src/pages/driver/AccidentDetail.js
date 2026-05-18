import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getAccidentByIdAPI } from '../../api/accidentAPI';
import { uploadMultipleEvidenceAPI } from '../../api/evidenceAPI';
import { submitClaimAPI } from '../../api/claimAPI';
import Layout from '../../components/layout/Layout';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate, formatCurrency } from '../../utils/helpers';

const AccidentDetail = () => {
  const { id }                      = useParams();
  const navigate                    = useNavigate();
  const [accident,  setAccident]    = useState(null);
  const [loading,   setLoading]     = useState(true);
  const [files,     setFiles]       = useState([]);
  const [uploading, setUploading]   = useState(false);
  const [claiming,  setClaiming]    = useState(false);
  const [msg,       setMsg]         = useState('');

  useEffect(() => {
    getAccidentByIdAPI(id)
      .then((res) => setAccident(res.data.accident))
      .catch(() => navigate('/driver'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleUpload = async () => {
    if (!files.length) return;
    setUploading(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append('files', f));
      await uploadMultipleEvidenceAPI(id, formData);
      setMsg('✅ Зураг амжилттай хуулагдлаа');
      setFiles([]);
      const res = await getAccidentByIdAPI(id);
      setAccident(res.data.accident);
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Алдаа гарлаа'));
    } finally {
      setUploading(false);
    }
  };

  const handleClaim = async () => {
    setClaiming(true);
    try {
      await submitClaimAPI(id, { notes: 'Нэхэмжлэл гаргасан' });
      setMsg('✅ Нэхэмжлэл амжилттай гаргагдлаа');
      const res = await getAccidentByIdAPI(id);
      setAccident(res.data.accident);
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Алдаа гарлаа'));
    } finally {
      setClaiming(false);
    }
  };

  if (loading) return <Layout><p style={{ textAlign: 'center', padding: '40px' }}>Ачааллаж байна...</p></Layout>;
  if (!accident) return null;

  return (
    <Layout>
      <button onClick={() => navigate('/driver')} style={styles.back}>← Буцах</button>

      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>{accident.accidentNumber}</h2>
          <p style={styles.date}>📅 {formatDate(accident.accidentDate)}</p>
        </div>
        <StatusBadge status={accident.status} />
      </div>

      {msg && <div style={styles.msg}>{msg}</div>}

      {/* Дэлгэрэнгүй */}
      <div style={styles.card}>
        <h3 style={styles.sectionTitle}>📋 Ослын мэдээлэл</h3>
        <p><b>Тайлбар:</b> {accident.description}</p>
        <p><b>Байршил:</b> {accident.location?.address || '-'}</p>
        <p><b>GPS:</b> {accident.location?.coordinates?.join(', ') || '-'}</p>
        <p><b>Цаг агаар:</b> {accident.weatherCondition || '-'}</p>
        <p><b>Замын байдал:</b> {accident.roadCondition || '-'}</p>
      </div>

      {/* Зураг upload */}
      {['pending', 'police_reviewing'].includes(accident.status) && (
        <div style={styles.card}>
          <h3 style={styles.sectionTitle}>📸 Зураг/Видео нэмэх</h3>
          <input type="file" multiple accept="image/*,video/*"
            onChange={(e) => setFiles(e.target.files)} style={{ marginBottom: '12px' }} />
          <button style={styles.uploadBtn} onClick={handleUpload} disabled={uploading || !files.length}>
            {uploading ? 'Хуулж байна...' : '📤 Хуулах'}
          </button>
        </div>
      )}

      {/* Хуулагдсан зургууд */}
      {accident.evidence?.length > 0 && (
        <div style={styles.card}>
          <h3 style={styles.sectionTitle}>🖼️ Хавсаргасан файлууд ({accident.evidence.length})</h3>
          <div style={styles.evidenceGrid}>
            {accident.evidence.map((ev) => (
              <div key={ev._id} style={styles.evidenceItem}>
                {ev.fileType === 'image' ? (
                  <img src={`http://localhost:5000${ev.fileUrl}`} alt={ev.fileName}
                    style={styles.evidenceImg} />
                ) : (
                  <div style={styles.fileIcon}>📄 {ev.fileName}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Цагдаагийн шалгалт */}
      {accident.policeReview && (
        <div style={styles.card}>
          <h3 style={styles.sectionTitle}>👮 Цагдаагийн шалгалт</h3>
          <p><b>Дүгнэлт:</b> {accident.policeReview.findings}</p>
          <p><b>Хөнгөн осол эсэх:</b> {accident.isMinorAccident ? '✅ Тийм' : '❌ Үгүй'}</p>
          {accident.policeReview.protocolNumber && (
            <p><b>Протоколын №:</b> {accident.policeReview.protocolNumber}</p>
          )}
        </div>
      )}

      {/* Даатгалын нэхэмжлэл */}
      {accident.insuranceClaim && (
        <div style={styles.card}>
          <h3 style={styles.sectionTitle}>🏦 Даатгалын нэхэмжлэл</h3>
          <p><b>Төлөв:</b> {accident.insuranceClaim.status}</p>
          {accident.insuranceClaim.approvedAmount > 0 && (
            <p><b>Зөвшөөрөгдсөн дүн:</b> {formatCurrency(accident.insuranceClaim.approvedAmount)}</p>
          )}
          {accident.insuranceClaim.rejectionReason && (
            <p><b>Татгалзсан шалтгаан:</b> {accident.insuranceClaim.rejectionReason}</p>
          )}
        </div>
      )}

      {/* Нэхэмжлэл гаргах товч */}
      {accident.status === 'police_reviewed' && !accident.insuranceClaim && (
        <button style={styles.claimBtn} onClick={handleClaim} disabled={claiming}>
          {claiming ? 'Гаргаж байна...' : '🏦 Даатгалд нэхэмжлэл гаргах'}
        </button>
      )}
    </Layout>
  );
};

const styles = {
  back:          { background: 'none', border: 'none', color: '#1a56a0', cursor: 'pointer', fontSize: '14px', marginBottom: '16px', padding: 0 },
  header:        { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' },
  title:         { margin: 0, color: '#1e293b', fontSize: '24px' },
  date:          { margin: '4px 0 0', color: '#64748b', fontSize: '14px' },
  msg:           { padding: '12px', borderRadius: '8px', marginBottom: '16px', backgroundColor: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0' },
  card:          { backgroundColor: '#fff', borderRadius: '10px', padding: '24px', marginBottom: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' },
  sectionTitle:  { margin: '0 0 16px', color: '#1e293b', fontSize: '16px', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' },
  uploadBtn:     { backgroundColor: '#1a56a0', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' },
  evidenceGrid:  { display: 'flex', gap: '12px', flexWrap: 'wrap' },
  evidenceItem:  { width: '120px', height: '120px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #e2e8f0' },
  evidenceImg:   { width: '100%', height: '100%', objectFit: 'cover' },
  fileIcon:      { width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc', fontSize: '12px', padding: '8px', textAlign: 'center' },
  claimBtn:      { width: '100%', padding: '14px', backgroundColor: '#059669', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '16px', cursor: 'pointer', fontWeight: '600' },
};

export default AccidentDetail;