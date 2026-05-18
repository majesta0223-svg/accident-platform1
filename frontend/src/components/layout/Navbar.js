import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getRoleLabel } from '../../utils/helpers';

const NAV_LINKS = {
  driver:    [{ to: '/driver',    label: '🏠 Нүүр' }],
  police:    [{ to: '/police',    label: '🏠 Нүүр' }],
  assessor:  [{ to: '/assessor',  label: '🏠 Нүүр' }],
  insurance: [{ to: '/insurance', label: '🏠 Нүүр' }],
  admin:     [{ to: '/admin',     label: '🏠 Нүүр' }],
};

const ROLE_COLORS = {
  driver:    '#10b981',
  police:    '#3b82f6',
  assessor:  '#f59e0b',
  insurance: '#8b5cf6',
  admin:     '#ef4444',
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const location         = useLocation();
  const [open, setOpen]  = useState(false);

  if (!user) return null;

  const links     = NAV_LINKS[user.role] || [];
  const roleColor = ROLE_COLORS[user.role] || '#1a56a0';
  const initials  = `${user.lastName?.[0] || ''}${user.firstName?.[0] || ''}`.toUpperCase();
  const fullName  = `${user.lastName || ''} ${user.firstName || ''}`.trim();

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>

        {/* Logo */}
        <Link to="/" style={styles.brand}>
          <span style={styles.brandIcon}>🚗</span>
          <span style={styles.brandText}>Ослын Платформ</span>
        </Link>

        {/* Nav links */}
        <div style={styles.links}>
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              style={{
                ...styles.link,
                ...(location.pathname.startsWith(l.to) ? styles.linkActive : {}),
              }}
            >
              {l.label}
            </Link>
          ))}
        </div>

        {/* User section */}
        <div style={styles.userSection}>

          {/* Үүргийн badge */}
          <span style={{
            ...styles.roleBadge,
            backgroundColor: roleColor + '20',
            color:           roleColor,
            border:          `1px solid ${roleColor}40`,
          }}>
            {getRoleLabel(user.role)}
          </span>

          {/* Avatar + нэр */}
          <div
            style={styles.avatarBtn}
            onClick={() => setOpen(!open)}
          >
            <div style={{
              ...styles.avatar,
              backgroundColor: roleColor,
            }}>
              {initials || '?'}
            </div>
            <span style={styles.name}>{fullName || 'Хэрэглэгч'}</span>
            <span style={styles.chevron}>{open ? '▲' : '▼'}</span>
          </div>

          {/* Dropdown */}
          {open && (
            <>
              {/* Overlay */}
              <div
                style={styles.overlayBg}
                onClick={() => setOpen(false)}
              />
              <div style={styles.dropdown}>
                <div style={styles.dropdownTop}>
                  <div style={{
                    ...styles.avatarLg,
                    backgroundColor: roleColor,
                  }}>
                    {initials || '?'}
                  </div>
                  <div>
                    <div style={styles.dropdownName}>{fullName}</div>
                    <div style={styles.dropdownEmail}>{user.email}</div>
                    <div style={{
                      ...styles.dropdownRole,
                      backgroundColor: roleColor + '20',
                      color:           roleColor,
                    }}>
                      {getRoleLabel(user.role)}
                    </div>
                  </div>
                </div>
                <div style={styles.dropdownDivider} />
                <button style={styles.logoutBtn} onClick={logout}>
                  🚪 Системээс гарах
                </button>
              </div>
            </>
          )}
        </div>

      </div>
    </nav>
  );
};

const styles = {
  nav: {
    backgroundColor: '#fff',
    borderBottom:    '1px solid #e2e8f0',
    boxShadow:       '0 1px 8px rgba(0,0,0,0.06)',
    position:        'sticky',
    top:             0,
    zIndex:          100,
  },
  inner: {
    maxWidth:       '1400px',
    margin:         '0 auto',
    padding:        '0 32px',
    height:         '64px',
    display:        'flex',
    alignItems:     'center',
    justifyContent: 'space-between',
    gap:            '16px',
  },
  brand: {
    display:    'flex',
    alignItems: 'center',
    gap:        '10px',
    flexShrink: 0,
  },
  brandIcon: { fontSize: '26px' },
  brandText: {
    fontSize:   '17px',
    fontWeight: '800',
    color:      '#1a56a0',
  },
  links: {
    display:    'flex',
    alignItems: 'center',
    gap:        '4px',
    flex:       1,
    marginLeft: '24px',
  },
  link: {
    padding:      '7px 14px',
    borderRadius: '8px',
    fontSize:     '14px',
    fontWeight:   '500',
    color:        '#475569',
  },
  linkActive: {
    backgroundColor: '#eff6ff',
    color:           '#1a56a0',
    fontWeight:      '700',
  },
  userSection: {
    display:    'flex',
    alignItems: 'center',
    gap:        '10px',
    position:   'relative',
    flexShrink: 0,
  },
  roleBadge: {
    padding:      '4px 12px',
    borderRadius: '20px',
    fontSize:     '12px',
    fontWeight:   '700',
    whiteSpace:   'nowrap',
  },
  avatarBtn: {
    display:         'flex',
    alignItems:      'center',
    gap:             '8px',
    cursor:          'pointer',
    padding:         '6px 12px',
    borderRadius:    '10px',
    border:          '1px solid #e2e8f0',
    backgroundColor: '#f8fafc',
  },
  avatar: {
    width:           '32px',
    height:          '32px',
    borderRadius:    '50%',
    display:         'flex',
    alignItems:      'center',
    justifyContent:  'center',
    color:           '#fff',
    fontWeight:      '800',
    fontSize:        '13px',
    flexShrink:      0,
  },
  name: {
    fontSize:   '14px',
    fontWeight: '600',
    color:      '#1e293b',
    maxWidth:   '120px',
    overflow:   'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  chevron: {
    fontSize: '10px',
    color:    '#94a3b8',
  },
  overlayBg: {
    position:        'fixed',
    top:             0,
    left:            0,
    right:           0,
    bottom:          0,
    zIndex:          99,
  },
  dropdown: {
    position:        'absolute',
    top:             'calc(100% + 8px)',
    right:           0,
    backgroundColor: '#fff',
    borderRadius:    '14px',
    boxShadow:       '0 8px 30px rgba(0,0,0,0.12)',
    border:          '1px solid #e2e8f0',
    minWidth:        '260px',
    overflow:        'hidden',
    zIndex:          200,
  },
  dropdownTop: {
    display:         'flex',
    alignItems:      'center',
    gap:             '14px',
    padding:         '18px 20px',
    backgroundColor: '#f8fafc',
  },
  avatarLg: {
    width:           '48px',
    height:          '48px',
    borderRadius:    '50%',
    display:         'flex',
    alignItems:      'center',
    justifyContent:  'center',
    color:           '#fff',
    fontWeight:      '800',
    fontSize:        '17px',
    flexShrink:      0,
  },
  dropdownName: {
    fontWeight:  '700',
    fontSize:    '15px',
    color:       '#1e293b',
    marginBottom: '2px',
  },
  dropdownEmail: {
    fontSize:    '12px',
    color:       '#64748b',
    marginBottom: '6px',
  },
  dropdownRole: {
    display:      'inline-block',
    padding:      '2px 10px',
    borderRadius: '20px',
    fontSize:     '11px',
    fontWeight:   '700',
  },
  dropdownDivider: {
    height:          '1px',
    backgroundColor: '#e2e8f0',
  },
  logoutBtn: {
    width:           '100%',
    padding:         '14px 20px',
    backgroundColor: 'transparent',
    border:          'none',
    textAlign:       'left',
    fontSize:        '14px',
    fontWeight:      '600',
    color:           '#ef4444',
    cursor:          'pointer',
  },
};

export default Navbar;