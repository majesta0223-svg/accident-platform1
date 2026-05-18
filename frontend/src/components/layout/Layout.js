import React from 'react';
import Navbar from './Navbar';

const Layout = ({ children }) => {
  return (
    <div style={styles.wrapper}>
      <Navbar />
      <main style={styles.main}>
        <div style={styles.inner}>
          {children}
        </div>
      </main>
    </div>
  );
};

const styles = {
  wrapper: {
    minHeight:       '100vh',
    backgroundColor: '#f0f4f8',
  },
  main: {
    width:   '100%',
    padding: '32px 24px',
  },
  inner: {
    maxWidth: '900px',
    margin:   '0 auto',
  },
};

export default Layout;