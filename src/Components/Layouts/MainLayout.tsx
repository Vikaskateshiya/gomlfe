import { useState, useEffect, ReactNode } from 'react'
import LeftNav from '../LeftNav'
import TopHeader from '../TopHeader/TopHeader'

interface MainLayoutProps {
  children: ReactNode;
}

const MainLayout = ({ children }: MainLayoutProps) => {
  
  // Load nav state from localStorage on mount
  const [isNavExpanded, setIsNavExpanded] = useState<boolean>(() => {
    const savedState = localStorage.getItem("louna_nav_expanded");
    return savedState !== null ? savedState === "true" : true; // Default to expanded
  });

  const [isMobile, setIsMobile] = useState<boolean>(false);

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Save nav state to localStorage when it changes
  useEffect(() => {
    localStorage.setItem("louna_nav_expanded", isNavExpanded.toString());
  }, [isNavExpanded]);

  const handleToggleNav = (): void => {
    setIsNavExpanded(!isNavExpanded);
  };

  return (
    <div className="d-flex flex-column" style={{ minHeight: "100vh", backgroundColor: "var(--color-bg-primary)" }}>
      {/* Top Header */}
      <TopHeader onToggleNav={handleToggleNav} isNavExpanded={isNavExpanded} />
      
      <div className="d-flex flex-grow-1" style={{ marginTop: "64px" }}>
        {/* Left Navigation */}
        <LeftNav isExpanded={isNavExpanded} onToggle={handleToggleNav} />
        
        {/* Main Content */}
        <div
          className={`flex-grow-1 main-content ${isNavExpanded ? "nav-expanded" : "nav-collapsed"}`}
          style={{
            padding: isMobile ? "12px" : "20px",
            transition: "margin-left 0.3s ease, padding 0.3s ease",
            backgroundColor: "var(--color-bg-primary)",
            minHeight: "calc(100vh - 64px)",
            width: "100%",
            maxWidth: "100%",
            overflowX: "hidden"
          }}
        >
          {children}
        </div>
      </div>

      {/* Inactivity Warning Modal - handled by AuthInitializer */}
    </div>
  )
}

export default MainLayout
