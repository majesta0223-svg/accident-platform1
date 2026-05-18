import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginAPI } from '../../api/authAPI';
import { useAuth } from '../../context/AuthContext';

const Login = () => {
  const [form,    setForm]    = useState({ email: '', password: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const { login }  = useAuth();
  const navigate   = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res  = await loginAPI(form);
      login(res.data.token, res.data.user);
      const role = res.data.user.role;
      if      (role === 'admin')     navigate('/admin');
      else if (role === 'police')    navigate('/police');
      else if (role === 'assessor')  navigate('/assessor');
      else if (role === 'insurance') navigate('/insurance');
      else                           navigate('/driver');
    } catch (err) {
      setError(err.response?.data?.message || 'И-мэйл эсвэл нууц үг буруу байна');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Зүүн тал — зураг */}
      <div style={styles.left}>
        <div style={styles.leftContent}>
          <div style={styles.logo}>🚗</div>
          <h1 style={styles.heroTitle}>Ослын Платформ</h1>
          <p style={styles.heroDesc}>
            Зам тээврийн хөнгөн ослыг цахимаар бүртгэж,
            шуурхай шийдвэрлэх систем
          </p>
          <div style={styles.features}>
            {['🚔 Цагдаагийн шуурхай хариу', '📋 Үнэлгээний газар', '🏦 Даатгалын шийдвэр', '📱 Хэрэглэхэд хялбар'].map((f) => (
              <div key={f} style={styles.featureItem}>{f}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Баруун тал — form */}
      <div style={styles.right}>
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <h2 style={styles.cardTitle}>Тавтай морил 👋</h2>
            <p style={styles.cardSubtitle}>Бүртгэлдээ нэвтэрнэ үү</p>
          </div>

          {error && (
            <div style={styles.errorBox}>
              <span>⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={styles.field}>
              <label style={styles.label}>И-мэйл хаяг</label>
              <div style={styles.inputWrapper}>
                <span style={styles.inputIcon}>✉️</span>
                <input
                  style={styles.input}
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="email@example.com"
                  required
                />
              </div>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Нууц үг</label>
              <div style={styles.inputWrapper}>
                <span style={styles.inputIcon}>🔒</span>
                <input
                  style={styles.input}
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <div style={styles.forgotRow}>
              <Link to="/forgot-password" style={styles.forgotLink}>
                Нууц үгээ мартсан уу?
              </Link>
            </div>

            <button style={{ ...styles.btn, opacity: loading ? 0.8 : 1 }} type="submit" disabled={loading}>
              {loading ? (
                <span>⏳ Нэвтрэж байна...</span>
              ) : (
                <span>Нэвтрэх →</span>
              )}
            </button>
          </form>

          <div style={styles.divider}>
            <span style={styles.dividerLine} />
            <span style={styles.dividerText}>эсвэл</span>
            <span style={styles.dividerLine} />
          </div>

          <p style={styles.registerText}>
            Бүртгэл байхгүй юу?{' '}
            <Link to="/register" style={styles.registerLink}>
              Бүртгүүлэх
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight:   '100vh',
    display:     'flex',
  },
  left: {
    flex:            1,
    background:      'linear-gradient(135deg, #1a56a0 0%, #0f3460 100%)',
    display:         'flex',
    alignItems:      'center',
    justifyContent:  'center',
    padding:         '60px',
  },
  leftContent: {
    color:     '#fff',
    maxWidth:  '400px',
  },
  logo: {
    fontSize:     '64px',
    marginBottom: '24px',
  },
  heroTitle: {
    fontSize:     '36px',
    fontWeight:   '800',
    marginBottom: '16px',
    lineHeight:   1.2,
  },
  heroDesc: {
    fontSize:     '16px',
    color:        '#93c5fd',
    marginBottom: '40px',
    lineHeight:   1.7,
  },
  features: {
    display:       'flex',
    flexDirection: 'column',
    gap:           '12px',
  },
  featureItem: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding:         '12px 20px',
    borderRadius:    '10px',
    fontSize:        '14px',
    backdropFilter:  'blur(10px)',
    border:          '1px solid rgba(255,255,255,0.2)',
  },
  right: {
    width:           '480px',
    display:         'flex',
    alignItems:      'center',
    justifyContent:  'center',
    backgroundColor: '#f8fafc',
    padding:         '40px',
  },
  card: {
    width:           '100%',
    backgroundColor: '#fff',
    borderRadius:    '20px',
    padding:         '40px',
    boxShadow:       '0 10px 40px rgba(0,0,0,0.08)',
  },
  cardHeader: {
    marginBottom: '32px',
  },
  cardTitle: {
    fontSize:     '28px',
    fontWeight:   '700',
    color:        '#1e293b',
    marginBottom: '8px',
  },
  cardSubtitle: {
    color:    '#64748b',
    fontSize: '15px',
  },
  errorBox: {
    backgroundColor: '#fef2f2',
    color:           '#dc2626',
    border:          '1px solid #fecaca',
    borderRadius:    '10px',
    padding:         '12px 16px',
    marginBottom:    '20px',
    fontSize:        '14px',
    display:         'flex',
    alignItems:      'center',
    gap:             '8px',
  },
  field: {
    marginBottom: '20px',
  },
  label: {
    display:      'block',
    marginBottom: '8px',
    color:        '#374151',
    fontSize:     '14px',
    fontWeight:   '600',
  },
  inputWrapper: {
    position: 'relative',
    display:  'flex',
    alignItems: 'center',
  },
  inputIcon: {
    position:  'absolute',
    left:      '14px',
    fontSize:  '16px',
    zIndex:    1,
  },
  input: {
    width:           '100%',
    padding:         '13px 16px 13px 44px',
    border:          '2px solid #e2e8f0',
    borderRadius:    '12px',
    fontSize:        '15px',
    outline:         'none',
    transition:      'border-color 0.2s',
    backgroundColor: '#f8fafc',
  },
  forgotRow: {
    display:        'flex',
    justifyContent: 'flex-end',
    marginBottom:   '24px',
    marginTop:      '-8px',
  },
  forgotLink: {
    color:    '#1a56a0',
    fontSize: '13px',
    fontWeight: '500',
  },
  btn: {
    width:           '100%',
    padding:         '14px',
    background:      'linear-gradient(135deg, #1a56a0, #0f3460)',
    color:           '#fff',
    border:          'none',
    borderRadius:    '12px',
    fontSize:        '16px',
    fontWeight:      '700',
    letterSpacing:   '0.5px',
    boxShadow:       '0 4px 15px rgba(26,86,160,0.4)',
    transition:      'transform 0.1s',
  },
  divider: {
    display:     'flex',
    alignItems:  'center',
    gap:         '12px',
    margin:      '24px 0',
  },
  dividerLine: {
    flex:            1,
    height:          '1px',
    backgroundColor: '#e2e8f0',
  },
  dividerText: {
    color:    '#94a3b8',
    fontSize: '13px',
  },
  registerText: {
    textAlign: 'center',
    color:     '#64748b',
    fontSize:  '14px',
  },
  registerLink: {
    color:      '#1a56a0',
    fontWeight: '700',
  },
};

export default Login;