import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createAccidentAPI } from '../../api/accidentAPI';
import Layout from '../../components/layout/Layout';

const NewAccident = () => {
  const [form,    setForm]    = useState({
    description: '', longitude: '', latitude: '',
    address: '', weatherCondition: 'clear', roadCondition: 'dry',
  });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // GPS байршил автоматаар авах
  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setForm((prev) => ({
          ...prev,
          latitude:  String(pos.coords.latitude),
          longitude: String(pos.coords.longitude),
        }));
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.longitude || !form.latitude)
      return setError('GPS байршил оруулна уу');
    setLoading(true);
    setError('');
    try {
      await createAccidentAPI(form);
      navigate('/driver');
    } catch (err) {
      setError(err.response?.data?.message || 'Алдаа гарлаа');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div style={styles.container}>
        <h2 style={styles.title}>🚨 Осол бүртгэх</h2>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Ослын тайлбар *</label>
            <textarea
              style={{ ...styles.input, height: '100px', resize: 'vertical' }}
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Яг юу болсныг дэлгэрэнгүй бичнэ үү..."
              required
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Хаяг</label>
            <input style={styles.input} name="address"
              value={form.address} onChange={handleChange}
              placeholder="Гудамж, дүүрэг, хот" />
          </div>

          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>Уртраг (Longitude)</label>
              <input style={styles.input} name="longitude" type="number" step="any"
                value={form.longitude} onChange={handleChange} placeholder="106.9057" required />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Өргөрөг (Latitude)</label>
              <input style={styles.input} name="latitude" type="number" step="any"
                value={form.latitude} onChange={handleChange} placeholder="47.8864" required />
            </div>
          </div>

          <button type="button" style={styles.gpsBtn} onClick={getLocation}>
            📍 GPS байршил автоматаар авах
          </button>

          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>Цаг агаар</label>
              <select style={styles.input} name="weatherCondition"
                value={form.weatherCondition} onChange={handleChange}>
                <option value="clear">Цэлмэг</option>
                <option value="rainy">Бороотой</option>
                <option value="foggy">Манантай</option>
                <option value="snowy">Цастай</option>
                <option value="icy">Мөстэй</option>
                <option value="other">Бусад</option>
              </select>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Замын байдал</label>
              <select style={styles.input} name="roadCondition"
                value={form.roadCondition} onChange={handleChange}>
                <option value="dry">Хуурай</option>
                <option value="wet">Нойтон</option>
                <option value="icy">Мөстэй</option>
                <option value="unpaved">Хайрган</option>
                <option value="other">Бусад</option>
              </select>
            </div>
          </div>

          <button style={styles.submitBtn} type="submit" disabled={loading}>
            {loading ? 'Бүртгэж байна...' : '✅ Осол бүртгэх'}
          </button>
        </form>
      </div>
    </Layout>
  );
};

const styles = {
  container: { maxWidth: '640px', margin: '0 auto' },
  title:     { color: '#1e293b', marginBottom: '24px' },
  error:     { backgroundColor: '#fee2e2', color: '#dc2626', padding: '12px', borderRadius: '8px', marginBottom: '16px' },
  form:      { backgroundColor: '#fff', padding: '32px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  row:       { display: 'flex', gap: '16px' },
  field:     { marginBottom: '20px', flex: 1 },
  label:     { display: 'block', marginBottom: '6px', color: '#374151', fontSize: '14px', fontWeight: '500' },
  input:     { width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' },
  gpsBtn:    { width: '100%', padding: '10px', backgroundColor: '#f0f9ff', color: '#0369a1', border: '1px solid #bae6fd', borderRadius: '8px', cursor: 'pointer', marginBottom: '20px', fontSize: '14px' },
  submitBtn: { width: '100%', padding: '14px', backgroundColor: '#1a56a0', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer', fontWeight: '600' },
};

export default NewAccident;