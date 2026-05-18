import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getRoleLabel } from '../../utils/helpers';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const getHomeLink = () => {
    if (!user) return '/login';
    if (user.role === 'admin')     return '/admin';
    if (user.role === 'police')    return '/police';
    if (user.role === 'insurance') return '/insurance';
    return '/driver';
  };

  return (
    <nav style={styles.nav}>
      <Link to={getHomeLink()} style={styles.brand}>
        🚗 Ослын Платформ
      </Link>

      {user && (
        <div style={styles.right}>
          <span style={styles.userInfo}>
            {user.firstName} {user.lastName}
            <span style={styles.role}> [{getRoleLabel(user.role)}]</span>
          </span>
          <button style={styles.logoutBtn} onClick={logout}>
            Гарах
          </button>
        </div>
      )}
    </nav>
  );
};

const styles = {
  nav: {
    backgroundColor: '#1a56a0',
    padding:         '0 24px',
    height:          '60px',
    display:         'flex',
    alignItems:      'center',
    justifyContent:  'space-between',
    boxShadow:       '0 2px 8px rgba(0,0,0,0.15)',
  },
  brand: {
    color:          '#fff',
    textDecoration: 'none',
    fontSize:       '18px',
    fontWeight:     'bold',
  },
  right: {
    display:    'flex',
    alignItems: 'center',
    gap:        '16px',
  },
  userInfo: {
    color:    '#cbd5e1',
    fontSize: '14px',
  },
  role: {
    color:    '#93c5fd',
    fontSize: '12px',
  },
  logoutBtn: {
    backgroundColor: 'transparent',
    border:          '1px solid #cbd5e1',
    color:           '#fff',
    padding:         '6px 14px',
    borderRadius:    '6px',
    cursor:          'pointer',
    fontSize:        '14px',
  },
};

export default Navbar;