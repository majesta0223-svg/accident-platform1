import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

const ForgotPassword = () => {
  const [step,    setStep]    = useState(1); // 1=email, 2=шинэ нууц үг
  const [email,   setEmail]   = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [msg,     setMsg]     = useState('');
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  // Алхам 1 — И-мэйл шалгах
  const handleCheckEmail = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/check-email', { email });
      setStep(2);
      setMsg('И-мэйл олдлоо. Шинэ нууц үгээ оруулна уу.');
    } catch (err) {
      setError(err.response?.data?.message || 'И-мэйл олдсонгүй');
    } finally {
      setLoading(false);
    }
  };

  // Алхам 2 — Шинэ нууц үг тавих
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPass !== confirm) {
      return setError('Нууц үг таарахгүй байна');
    }
    if (newPass.length < 6) {
      return setError('Нууц үг хамгийн багадаа 6 тэмдэгт байна');
    }
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/reset-password', { email, newPassword: newPass });
      setMsg('✅ Нууц үг амжилттай сэргээгдлээ! Нэвтэрч орно уу.');
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || 'Алдаа гарлаа');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>🚗 Ослын Платформ</h2>
        <h3 style={styles.subtitle}>Нууц үг сэргээх</h3>

        {msg   && <div style={styles.success}>{msg}</div>}
        {error && <div style={styles.error}>{error}</div>}

        {/* Алхам 1 — И-мэйл */}
        {step === 1 && (
          <form onSubmit={handleCheckEmail}>
            <div style={styles.field}>
              <label style={styles.label}>Бүртгэлтэй и-мэйл</label>
              <input
                style={styles.input}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                required
              />
            </div>
            <button style={styles.button} type="submit" disabled={loading}>
              {loading ? 'Шалгаж байна...' : 'Үргэлжлүүлэх →'}
            </button>
          </form>
        )}

        {/* Алхам 2 — Шинэ нууц үг */}
        {step === 2 && (
          <form onSubmit={handleResetPassword}>
            <div style={styles.field}>
              <label style={styles.label}>Шинэ нууц үг</label>
              <input
                style={styles.input}
                type="password"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="Хамгийн багадаа 6 тэмдэгт"
                required
              />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Нууц үг давтах</label>
              <input
                style={styles.input}
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Дахин оруулна уу"
                required
              />
            </div>
            <button style={styles.button} type="submit" disabled={loading}>
              {loading ? 'Хадгалж байна...' : '✅ Нууц үг солих'}
            </button>
          </form>
        )}

        {/* Алхам 3 — Дууслаа */}
        {step === 3 && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
            <p style={{ color: '#166534', marginBottom: '24px' }}>
              Нууц үг амжилттай сэргээгдлээ!
            </p>
            <Link to="/login" style={styles.button}>
              Нэвтрэх хуудас руу →
            </Link>
          </div>
        )}

        {step !== 3 && (
          <p style={styles.link}>
            <Link to="/login">← Нэвтрэх хуудас руу буцах</Link>
          </p>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f1f5f9' },
  card:      { backgroundColor: '#fff', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px' },
  title:     { textAlign: 'center', color: '#1a56a0', marginBottom: '4px' },
  subtitle:  { textAlign: 'center', color: '#475569', marginBottom: '24px', fontWeight: 'normal' },
  success:   { backgroundColor: '#dcfce7', color: '#166534', padding: '10px', borderRadius: '6px', marginBottom: '16px', fontSize: '14px' },
  error:     { backgroundColor: '#fee2e2', color: '#dc2626', padding: '10px', borderRadius: '6px', marginBottom: '16px', fontSize: '14px' },
  field:     { marginBottom: '16px' },
  label:     { display: 'block', marginBottom: '6px', color: '#374151', fontSize: '14px', fontWeight: '500' },
  input:     { width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' },
  button:    { width: '100%', padding: '12px', backgroundColor: '#1a56a0', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '16px', cursor: 'pointer', textDecoration: 'none', display: 'block', textAlign: 'center' },
  link:      { textAlign: 'center', marginTop: '16px', fontSize: '14px', color: '#475569' },
};

export default ForgotPassword;