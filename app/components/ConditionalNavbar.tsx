'use client';

import { usePathname } from 'next/navigation';
import Navbar from './Navbar';

const ConditionalNavbar = () => {
  const pathname = usePathname();
  
  // Don't show the public navbar on dashboard pages
  // The dashboard has its own navigation (DashboardHeader)
  if (pathname?.startsWith('/dashboard')) {
    return null;
  }
  
  // Show the public navbar on all other pages with proper spacing
  return (
    <div>
      <Navbar />
      <div className="pt-24" />
    </div>
  );
};

export default ConditionalNavbar;
