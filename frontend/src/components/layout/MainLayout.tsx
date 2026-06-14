import React, { useState } from 'react';
import { Container } from 'react-bootstrap';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Footer } from './Footer';

interface MainLayoutProps {
  children?: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const [sidebarShow, setSidebarShow] = useState(false);

  const handleSidebarToggle = () => {
    setSidebarShow(!sidebarShow);
  };

  const handleSidebarClose = () => {
    setSidebarShow(false);
  };

  return (
    <div className="main-layout d-flex flex-column min-vh-100">
      {/* Header */}
      <Header onSidebarToggle={handleSidebarToggle} />
      
      {/* Sidebar */}
      <Sidebar show={sidebarShow} onHide={handleSidebarClose} />
      
      {/* Main Content */}
      <main className="flex-grow-1 bg-light">
        <Container fluid className="py-4">
          {children || <Outlet />}
        </Container>
      </main>
      
      {/* Footer */}
      <Footer />
      
      <style>{`
        .main-layout {
          min-height: 100vh;
        }
        
        main {
          padding-top: 76px; /* Account for fixed header */
        }
        
        @media (max-width: 768px) {
          main {
            padding-top: 66px; /* Smaller header on mobile */
          }
        }
      `}</style>
    </div>
  );
};