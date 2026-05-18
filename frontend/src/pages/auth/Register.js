import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerAPI } from '../../api/authAPI';

const ROLES = [
  { value: 'driver',    label: '🚗 Жолооч',              desc: 'Осол бүртгэх, нэхэмжлэл гаргах' },
  { value: 'police',    label: '👮 Цагдаа',              desc: 'Осол шалгах, баталгаажуулах' },
  { value: 'assessor',  label: '📋 Үнэлгээний газар',    desc: 'Хохирлын дүн тооцоолох' },
  { value: 'insurance', label: '🏦 Даатгалын ажилтан',   desc: 'Нэхэмжлэл шийдвэрлэх' },
];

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
    <div style={styles.page}>
      <div style={styles.left}>
        <div style={styles.leftContent}>
          <div style={styles.logo}>🚗</div>
          <h1 style={styles.heroTitle}>Шинэ бүртгэл</h1>
          <p style={styles.heroDesc}>
            Платформд бүртгүүлж ослын бүртгэл,
            шийдвэрлэлтийн процессд оролцоорой.
          </p>
        </div>
      </div>

      <div style={styles.right}>
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Бүртгүүлэх</h2>
          <p style={styles.cardSubtitle}>Мэдээллээ бүрэн оруулна уу</p>

          {error && (
            <div style={styles.errorBox}>⚠️ {error}</div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Нэр */}
            <div style={styles.row}>
              <div style={styles.field}>
                <label style={styles.label}>Овог</label>
                <input style={styles.input} name="lastName"
                  value={form.lastName} onChange={handleChange}
                  placeholder="Болд" required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Нэр</label>
                <input style={styles.input} name="firstName"
                  value={form.firstName} onChange={handleChange}
                  placeholder="Баатар" required />
              </div>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>И-мэйл</label>
              <input style={styles.input} type="email" name="email"
                value={form.email} onChange={handleChange}
                placeholder="email@example.com" required />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Утасны дугаар</label>
              <input style={styles.input} name="phone"
                value={form.phone} onChange={handleChange}
                placeholder="99001122" required />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Нууц үг</label>
              <input style={styles.input} type="password" name="password"
                value={form.password} onChange={handleChange}
                placeholder="Хамгийн багадаа 6 тэмдэгт" required />
            </div>

            {/* Үүрэг сонгох */}
            <div style={styles.field}>
              <label style={styles.label}>Үүрэг сонгох</label>
              <div style={styles.roleGrid}>
                {ROLES.map((r) => (
                  <div
                    key={r.value}
                    style={{
                      ...styles.roleCard,
                      ...(form.role === r.value ? styles.roleCardActive : {}),
                    }}
                    onClick={() => setForm({ ...form, role: r.value })}
                  >
                    <div style={styles.roleLabel}>{r.label}</div>
                    <div style={styles.roleDesc}>{r.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {form.role === 'driver' && (
              <div style={styles.field}>
                <label style={styles.label}>Регистрийн дугаар</label>
                <input style={styles.input} name="nationalId"
                  value={form.nationalId} onChange={handleChange}
                  placeholder="УА12345678" />
              </div>
            )}
            {form.role === 'police' && (
              <div style={styles.field}>
                <label style={styles.label}>Дэвтэрийн дугаар</label>
                <input style={styles.input} name="badgeNumber"
                  value={form.badgeNumber} onChange={handleChange}
                  placeholder="CP-2024-001" />
              </div>
            )}
            {form.role === 'insurance' && (
              <div style={styles.field}>
                <label style={styles.label}>Компанийн нэр</label>
                <input style={styles.input} name="companyName"
                  value={form.companyName} onChange={handleChange}
                  placeholder="Монгол Даатгал ХК" />
              </div>
            )}

            <button style={styles.btn} type="submit" disabled={loading}>
              {loading ? '⏳ Бүртгэж байна...' : 'Бүртгүүлэх →'}
            </button>
          </form>

          <p style={styles.loginText}>
            Бүртгэлтэй юу?{' '}
            <Link to="/login" style={styles.loginLink}>Нэвтрэх</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

const styles = {
  page:           { minHeight: '100vh', display: 'flex' },
  left:           { flex: 1, background: 'linear-gradient(135deg, #1a56a0 0%, #0f3460 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px' },
  leftContent:    { color: '#fff', maxWidth: '360px' },
  logo:           { fontSize: '64px', marginBottom: '24px' },
  heroTitle:      { fontSize: '36px', fontWeight: '800', marginBottom: '16px' },
  heroDesc:       { fontSize: '16px', color: '#93c5fd', lineHeight: 1.7 },
  right:          { width: '520px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc', padding: '40px', overflowY: 'auto' },
  card:           { width: '100%', backgroundColor: '#fff', borderRadius: '20px', padding: '40px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)' },
  cardTitle:      { fontSize: '26px', fontWeight: '700', color: '#1e293b', marginBottom: '6px' },
  cardSubtitle:   { color: '#64748b', fontSize: '14px', marginBottom: '28px' },
  errorBox:       { backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '10px', padding: '12px 16px', marginBottom: '20px', fontSize: '14px' },
  row:            { display: 'flex', gap: '12px' },
  field:          { marginBottom: '18px', flex: 1 },
  label:          { display: 'block', marginBottom: '7px', color: '#374151', fontSize: '13px', fontWeight: '600' },
  input:          { width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', outline: 'none', backgroundColor: '#f8fafc', boxSizing: 'border-box' },
  roleGrid:       { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' },
  roleCard:       { padding: '12px', border: '2px solid #e2e8f0', borderRadius: '10px', cursor: 'pointer', transition: 'all 0.2s', backgroundColor: '#f8fafc' },
  roleCardActive: { border: '2px solid #1a56a0', backgroundColor: '#eff6ff' },
  roleLabel:      { fontSize: '13px', fontWeight: '600', color: '#1e293b', marginBottom: '3px' },
  roleDesc:       { fontSize: '11px', color: '#64748b' },
  btn:            { width: '100%', padding: '14px', background: 'linear-gradient(135deg, #1a56a0, #0f3460)', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '700', marginTop: '8px', boxShadow: '0 4px 15px rgba(26,86,160,0.4)' },
  loginText:      { textAlign: 'center', marginTop: '20px', color: '#64748b', fontSize: '14px' },
  loginLink:      { color: '#1a56a0', fontWeight: '700' },
};

export default Register;