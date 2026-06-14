import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Navbar from '../components/layout/Navbar';
import PageTransition from '../components/layout/PageTransition';
import FloatingBlobs from '../components/effects/FloatingBlobs';

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="relative flex min-h-screen bg-bg-deep">
      <FloatingBlobs className="fixed opacity-40" />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="relative flex flex-1 flex-col">
        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        <main className="relative flex-1 p-4 lg:p-8">
          <PageTransition>
            <Outlet context={{ searchQuery }} />
          </PageTransition>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
