import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerAPI } from '../../api/authAPI';

const Register = () => {
  const [form,    setForm]    = useState({
    firstName: '', lastName: '', email: '', phone: '',
    password: '', role: 'driver',
    nationalId: '', badgeNumber: '', companyName: '',
  });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await registerAPI(form);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Бүртгэхэд алдаа гарлаа');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>🚗 Ослын Платформ</h2>
        <h3 style={styles.subtitle}>Бүртгүүлэх</h3>

        {error && <div style={styles.error}>❌ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>Овог</label>
              <input style={styles.input} name="lastName"
                value={form.lastName} onChange={handleChange} required />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Нэр</label>
              <input style={styles.input} name="firstName"
                value={form.firstName} onChange={handleChange} required />
            </div>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>И-мэйл</label>
            <input style={styles.input} type="email" name="email"
              value={form.email} onChange={handleChange} required />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Утасны дугаар</label>
            <input style={styles.input} name="phone"
              value={form.phone} onChange={handleChange} required />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Нууц үг</label>
            <input style={styles.input} type="password" name="password"
              value={form.password} onChange={handleChange} required />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Үүрэг</label>
            <select style={styles.input} name="role"
              value={form.role} onChange={handleChange}>
              <option value="driver">Жолооч</option>
              <option value="police">Цагдаа</option>
              <option value="assessor">Үнэлгээний газар</option>
              <option value="insurance">Даатгалын ажилтан</option>
            </select>
          </div>

          {form.role === 'driver' && (
            <div style={styles.field}>
              <label style={styles.label}>Регистрийн дугаар</label>
              <input style={styles.input} name="nationalId"
                value={form.nationalId} onChange={handleChange} />
            </div>
          )}
          {form.role === 'police' && (
            <div style={styles.field}>
              <label style={styles.label}>Дэвтэрийн дугаар</label>
              <input style={styles.input} name="badgeNumber"
                value={form.badgeNumber} onChange={handleChange} />
            </div>
          )}
          {form.role === 'insurance' && (
            <div style={styles.field}>
              <label style={styles.label}>Компанийн нэр</label>
              <input style={styles.input} name="companyName"
                value={form.companyName} onChange={handleChange} />
            </div>
          )}

          <button style={styles.button} type="submit" disabled={loading}>
            {loading ? 'Бүртгэж байна...' : 'Бүртгүүлэх'}
          </button>
        </form>

        <p style={styles.link}>
          Бүртгэлтэй юу? <Link to="/login">Нэвтрэх</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f1f5f9' },
  card:      { backgroundColor: '#fff', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', width: '100%', maxWidth: '440px' },
  title:     { textAlign: 'center', color: '#1a56a0', marginBottom: '4px' },
  subtitle:  { textAlign: 'center', color: '#475569', marginBottom: '24px', fontWeight: 'normal' },
  error:     { backgroundColor: '#fee2e2', color: '#dc2626', padding: '10px', borderRadius: '6px', marginBottom: '16px', fontSize: '14px' },
  row:       { display: 'flex', gap: '12px' },
  field:     { marginBottom: '16px', flex: 1 },
  label:     { display: 'block', marginBottom: '6px', color: '#374151', fontSize: '14px', fontWeight: '500' },
  input:     { width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' },
  button:    { width: '100%', padding: '12px', backgroundColor: '#1a56a0', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '16px', cursor: 'pointer', marginTop: '8px' },
  link:      { textAlign: 'center', marginTop: '16px', fontSize: '14px', color: '#475569' },
};

export default Register;