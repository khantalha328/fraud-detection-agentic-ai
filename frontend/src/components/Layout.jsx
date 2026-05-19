import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ShieldCheck, Upload, Bell, Search, User, Menu, X, ShieldAlert } from 'lucide-react';

const Sidebar = ({ isOpen, toggle }) => {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: Search, label: 'Address Scan', path: '/scan' },
    { icon: Upload, label: 'Bulk Scan', path: '/bulk' },
    { icon: ShieldAlert, label: 'Report Details', path: '/reports' },
    { icon: ShieldCheck, label: 'Predict', path: '/predict' },
  ];



  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={toggle}
        />
      )}
      
      <aside className={`fixed inset-y-0 left-0 w-72 bg-dark-900 border-r border-white/5 z-50 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="p-8 flex items-center gap-3">
          <div className="p-2 bg-primary-600 rounded-lg">
            <ShieldAlert className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-black tracking-tighter text-white">FRAUD<span className="text-primary-500">GUARD</span></span>
        </div>

        <nav className="px-4 mt-8 space-y-2">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `flex items-center gap-4 px-4 py-4 rounded-xl transition-all duration-200 ${
                isActive 
                  ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/40' 
                  : 'text-dark-400 hover:text-white hover:bg-white/5'
              }`}
              onClick={() => window.innerWidth < 1024 && toggle()}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-semibold">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="absolute bottom-8 left-4 right-4 p-6 glass-card bg-primary-950/20">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-2 h-2 bg-legit rounded-full animate-pulse" />
            <span className="text-xs font-bold text-legit uppercase tracking-widest">Model Active</span>
          </div>
          <p className="text-xs text-dark-400 leading-relaxed">
            v2.4.0 Engine is running with 99.8% precision on real-time traffic.
          </p>
        </div>
      </aside>
    </>
  );
};

const Navbar = ({ toggleSidebar }) => {
  return (
    <nav className="h-20 border-b border-white/5 flex items-center justify-between px-4 lg:px-8 bg-dark-950/50 backdrop-blur-md sticky top-0 z-30">
      <button 
        className="lg:hidden p-2 text-dark-400 hover:text-white"
        onClick={toggleSidebar}
      >
        <Menu className="w-6 h-6" />
      </button>

      <div className="flex-1 max-w-xl mx-8 hidden md:block">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500 group-focus-within:text-primary-400 transition-colors" />
          <input 
            type="text" 
            placeholder="Search transactions, users or reports..." 
            className="input-field w-full pl-11 bg-white/5 border-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2 text-dark-400 hover:text-white transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-fraud rounded-full" />
        </button>
        <div className="h-8 w-px bg-white/5 mx-2" />
        <div className="flex items-center gap-3 cursor-pointer hover:bg-white/5 p-2 rounded-xl transition-all">
          <div className="w-10 h-10 bg-primary-900 rounded-lg flex items-center justify-center border border-primary-800">
            <User className="text-primary-400 w-5 h-5" />
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-sm font-bold text-white leading-tight">Admin Agent</p>
            <p className="text-[10px] font-bold text-dark-500 uppercase tracking-widest">Security Tier 1</p>
          </div>
        </div>
      </div>
    </nav>
  );
};

const Layout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  return (
    <div className="min-h-screen flex bg-dark-950 text-white">
      <Sidebar isOpen={isSidebarOpen} toggle={() => setIsSidebarOpen(!isSidebarOpen)} />
      
      <div className="flex-1 lg:ml-72 flex flex-col">
        <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />
        <main className="p-4 lg:p-8 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
