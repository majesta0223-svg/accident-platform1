import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { createAccidentAPI } from '../../api/accidentAPI';
import { uploadMultipleEvidenceAPI } from '../../api/evidenceAPI';
import Layout from '../../components/layout/Layout';

const NewAccident = () => {
  const [form, setForm] = useState({
    description: '', longitude: '', latitude: '',
    address: '', weatherCondition: 'clear', roadCondition: 'dry',
  });
  const [files,      setFiles]      = useState([]);
  const [previews,   setPreviews]   = useState([]);
  const [error,      setError]      = useState('');
  const [loading,    setLoading]    = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [mapLoaded,  setMapLoaded]  = useState(false);
  const mapRef    = useRef(null);
  const markerRef = useRef(null);
  const leafletRef = useRef(null);
  const navigate  = useNavigate();

  // Leaflet map ачаалах
  useEffect(() => {
    if (mapLoaded) return;

    // Leaflet CSS
    const link = document.createElement('link');
    link.rel  = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);

    // Leaflet JS
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => {
      setMapLoaded(true);
    };
    document.head.appendChild(script);
  }, []);

  // Map үүсгэх
  useEffect(() => {
    if (!mapLoaded || !window.L || mapRef.current._leaflet_id) return;

    const L   = window.L;
    leafletRef.current = L;

    const map = L.map(mapRef.current).setView([47.8864, 106.9057], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap'
    }).addTo(map);

    // Газрын зургийг дарахад marker тавих
    map.on('click', (e) => {
      const { lat, lng } = e.latlng;

      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      } else {
        markerRef.current = L.marker([lat, lng], {
          icon: L.divIcon({
            className: '',
            html: '<div style="background:#1a56a0;width:20px;height:20px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.4)"></div>',
            iconSize:   [20, 20],
            iconAnchor: [10, 10],
          })
        }).addTo(map);
      }

      setForm(prev => ({
        ...prev,
        latitude:  String(lat.toFixed(6)),
        longitude: String(lng.toFixed(6)),
      }));
    });

  }, [mapLoaded]);

  // GPS авах
  const getLocation = () => {
    setGpsLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setForm(prev => ({
            ...prev,
            latitude:  String(lat.toFixed(6)),
            longitude: String(lng.toFixed(6)),
          }));

          // Map дээр шилжих
          if (leafletRef.current && mapRef.current._leaflet_id) {
            const L   = leafletRef.current;
            const map = mapRef.current._leaflet;

            // map instance авах
            const maps = Object.values(window.L?.Map?._instances || {});
            if (maps.length > 0) {
              maps[0].setView([lat, lng], 15);
              if (markerRef.current) {
                markerRef.current.setLatLng([lat, lng]);
              } else {
                markerRef.current = L.marker([lat, lng], {
                  icon: L.divIcon({
                    className: '',
                    html: '<div style="background:#1a56a0;width:20px;height:20px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.4)"></div>',
                    iconSize:   [20, 20],
                    iconAnchor: [10, 10],
                  })
                }).addTo(maps[0]);
              }
            }
          }
          setGpsLoading(false);
        },
        () => setGpsLoading(false)
      );
    }
  };

  // Файл сонгох
  const handleFiles = (e) => {
    const selected = Array.from(e.target.files);
    setFiles(selected);
    const urls = selected.map(f => URL.createObjectURL(f));
    setPreviews(urls);
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.longitude || !form.latitude)
      return setError('Газрын зургаас байршил сонгоно уу');
    setLoading(true);
    setError('');
    try {
      const res = await createAccidentAPI(form);
      const accidentId = res.data.accident._id;

      // Зураг хуулах
      if (files.length > 0) {
        const formData = new FormData();
        files.forEach(f => formData.append('files', f));
        await uploadMultipleEvidenceAPI(accidentId, formData);
      }

      navigate('/driver');
    } catch (err) {
      setError(err.response?.data?.message || 'Алдаа гарлаа');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div style={styles.header}>
        <button onClick={() => navigate('/driver')} style={styles.backBtn}>
          ← Буцах
        </button>
        <div>
          <h1 style={styles.title}>🚨 Осол бүртгэх</h1>
          <p style={styles.subtitle}>Ослын мэдээллийг аль болох нарийн оруулна уу</p>
        </div>
      </div>

      <div style={styles.formWrapper}>
        {error && <div style={styles.errorBox}>⚠️ {error}</div>}

        <form onSubmit={handleSubmit}>

          {/* Тайлбар */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>📝 Ослын тайлбар</h3>
            <div style={styles.field}>
              <label style={styles.label}>Яг юу болсныг дэлгэрэнгүй бичнэ үү *</label>
              <textarea
                style={{ ...styles.input, height: '120px', resize: 'vertical' }}
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Жишээ нь: Сүхбаатарын талбайн ойролцоо гэрлэн дохионы хажуугаар явахдаа урдаас ирсэн машинтай мөргөлдлөө..."
                required
              />
            </div>
          </div>

          {/* Байршил — Map */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>📍 Байршил сонгох</h3>
            <p style={styles.mapHint}>
              💡 Газрын зураг дээр дарж байршлаа тэмдэглэнэ үү
            </p>

            {/* Leaflet Map */}
            <div
              ref={mapRef}
              style={styles.mapContainer}
            />

            {/* GPS товч */}
            <button
              type="button"
              style={styles.gpsBtn}
              onClick={getLocation}
              disabled={gpsLoading}
            >
              {gpsLoading
                ? '⏳ Байршил авч байна...'
                : '📍 Миний байршлыг автоматаар авах'}
            </button>

            {/* Координат харуулах */}
            {form.latitude && form.longitude && (
              <div style={styles.coordBox}>
                <span style={styles.coordIcon}>✅</span>
                <span style={styles.coordText}>
                  Байршил сонгогдлоо: {Number(form.latitude).toFixed(4)}, {Number(form.longitude).toFixed(4)}
                </span>
              </div>
            )}

            {/* Хаяг */}
            <div style={{ ...styles.field, marginTop: '16px' }}>
              <label style={styles.label}>Хаяг (нэмэлт тайлбар)</label>
              <input
                style={styles.input}
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Гудамж, дүүрэг, хот"
              />
            </div>
          </div>

          {/* Нөхцөл */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>🌤️ Ослын үеийн нөхцөл</h3>
            <div style={styles.row}>
              <div style={{ flex: 1 }}>
                <label style={styles.label}>Цаг агаар</label>
                <select style={styles.input} name="weatherCondition"
                  value={form.weatherCondition} onChange={handleChange}>
                  <option value="clear">☀️ Цэлмэг</option>
                  <option value="rainy">🌧️ Бороотой</option>
                  <option value="foggy">🌫️ Манантай</option>
                  <option value="snowy">❄️ Цастай</option>
                  <option value="icy">🧊 Мөстэй</option>
                  <option value="other">🌡️ Бусад</option>
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label style={styles.label}>Замын байдал</label>
                <select style={styles.input} name="roadCondition"
                  value={form.roadCondition} onChange={handleChange}>
                  <option value="dry">🟢 Хуурай</option>
                  <option value="wet">💧 Нойтон</option>
                  <option value="icy">🧊 Мөстэй</option>
                  <option value="unpaved">🟤 Хайрган</option>
                  <option value="other">⚫ Бусад</option>
                </select>
              </div>
            </div>
          </div>

          {/* Зураг/Видео upload */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>📸 Ослын зураг/Видео</h3>
            <p style={styles.mapHint}>
              💡 Ослын газрын болон тээврийн хэрэгслийн зургийг оруулна уу
            </p>

            <input
              type="file"
              id="photoUpload"
              multiple
              accept="image/*,video/*"
              onChange={handleFiles}
              style={{ display: 'none' }}
            />
            <label htmlFor="photoUpload" style={styles.uploadLabel}>
              <span style={styles.uploadIcon}>📁</span>
              <div>
                <div style={styles.uploadTitle}>Зураг/Видео сонгох</div>
                <div style={styles.uploadSubtitle}>
                  {files.length > 0
                    ? `${files.length} файл сонгогдсон`
                    : 'JPG, PNG, MP4 — дарж сонгоно уу'}
                </div>
              </div>
            </label>

            {/* Preview */}
            {previews.length > 0 && (
              <div style={styles.previewGrid}>
                {previews.map((url, i) => (
                  <div key={i} style={styles.previewItem}>
                    {files[i]?.type?.startsWith('image/') ? (
                      <img src={url} alt={`preview-${i}`} style={styles.previewImg} />
                    ) : (
                      <div style={styles.videoPreview}>
                        <span style={{ fontSize: '28px' }}>🎥</span>
                        <span style={styles.videoName}>{files[i]?.name}</span>
                      </div>
                    )}
                    <button
                      type="button"
                      style={styles.removeBtn}
                      onClick={() => {
                        const nf = files.filter((_, fi) => fi !== i);
                        const np = previews.filter((_, pi) => pi !== i);
                        setFiles(nf);
                        setPreviews(np);
                      }}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button style={styles.submitBtn} type="submit" disabled={loading}>
            {loading ? '⏳ Бүртгэж байна...' : '✅ Осол бүртгэх'}
          </button>

        </form>
      </div>
    </Layout>
  );
};

const styles = {
  header:        { display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '24px' },
  backBtn:       { background: '#fff', border: '1px solid #e2e8f0', color: '#475569', padding: '10px 16px', borderRadius: '10px', fontSize: '14px', fontWeight: '600', whiteSpace: 'nowrap', marginTop: '4px', cursor: 'pointer' },
  title:         { fontSize: '26px', fontWeight: '800', color: '#1e293b', marginBottom: '4px' },
  subtitle:      { color: '#64748b', fontSize: '14px' },
  formWrapper:   { maxWidth: '760px' },
  errorBox:      { backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '12px', padding: '14px 18px', marginBottom: '20px', fontSize: '14px' },
  card:          { backgroundColor: '#fff', borderRadius: '16px', padding: '24px', marginBottom: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' },
  cardTitle:     { fontSize: '16px', fontWeight: '700', color: '#1e293b', marginBottom: '6px', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9' },
  mapHint:       { fontSize: '13px', color: '#64748b', marginBottom: '14px', marginTop: '4px' },
  mapContainer:  { width: '100%', height: '320px', borderRadius: '12px', overflow: 'hidden', border: '2px solid #e2e8f0', marginBottom: '14px' },
  gpsBtn:        { width: '100%', padding: '12px', backgroundColor: '#eff6ff', color: '#1a56a0', border: '2px solid #bfdbfe', borderRadius: '10px', fontSize: '14px', fontWeight: '600', marginBottom: '12px', cursor: 'pointer' },
  coordBox:      { display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '10px 14px', fontSize: '13px' },
  coordIcon:     { fontSize: '16px' },
  coordText:     { color: '#166534', fontWeight: '500' },
  row:           { display: 'flex', gap: '16px' },
  field:         { marginBottom: '16px' },
  label:         { display: 'block', marginBottom: '8px', color: '#374151', fontSize: '13px', fontWeight: '600' },
  input:         { width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', outline: 'none', backgroundColor: '#f8fafc', boxSizing: 'border-box' },
  uploadLabel:   { display: 'flex', alignItems: 'center', gap: '16px', padding: '20px', border: '2px dashed #bfdbfe', borderRadius: '12px', backgroundColor: '#eff6ff', cursor: 'pointer', marginBottom: '16px' },
  uploadIcon:    { fontSize: '32px' },
  uploadTitle:   { fontSize: '15px', fontWeight: '700', color: '#1a56a0', marginBottom: '4px' },
  uploadSubtitle:{ fontSize: '13px', color: '#64748b' },
  previewGrid:   { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '12px' },
  previewItem:   { position: 'relative', aspectRatio: '1', borderRadius: '10px', overflow: 'hidden', border: '2px solid #e2e8f0' },
  previewImg:    { width: '100%', height: '100%', objectFit: 'cover' },
  videoPreview:  { width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f1f5f9', gap: '4px' },
  videoName:     { fontSize: '10px', color: '#64748b', textAlign: 'center', padding: '0 8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' },
  removeBtn:     { position: 'absolute', top: '4px', right: '4px', backgroundColor: 'rgba(0,0,0,0.6)', color: '#fff', border: 'none', borderRadius: '50%', width: '22px', height: '22px', fontSize: '11px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  submitBtn:     { width: '100%', padding: '16px', background: 'linear-gradient(135deg, #1a56a0, #0f3460)', color: '#fff', border: 'none', borderRadius: '14px', fontSize: '16px', fontWeight: '700', boxShadow: '0 4px 15px rgba(26,86,160,0.4)', cursor: 'pointer' },
};

export default NewAccident;