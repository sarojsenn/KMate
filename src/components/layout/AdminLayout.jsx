import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Users, Calendar, Bell, Building, 
  BookOpen, MessageSquare, Settings, Menu, X, BarChart 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ADMIN_LINKS = [
  { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { name: 'Users', path: '/admin/users', icon: Users },
  { name: 'Timetables', path: '/admin/timetables', icon: Calendar },
  { name: 'Notices', path: '/admin/notices', icon: Bell },
  { name: 'Companies', path: '/admin/companies', icon: Building },
  { name: 'DSA Notes', path: '/admin/dsa', icon: BookOpen },
  { name: 'Community', path: '/admin/community', icon: MessageSquare },
  { name: 'Analytics', path: '/admin/analytics', icon: BarChart },
  { name: 'Settings', path: '/admin/settings', icon: Settings },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] bg-gray-50 dark:bg-[#0a0a0a]">
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-14 z-40 h-[calc(100vh-3.5rem)] w-64 border-r border-gray-200 dark:border-white/10 bg-white dark:bg-[#111] overflow-y-auto transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 px-3">Admin Panel</h2>
          <nav className="space-y-1">
            {ADMIN_LINKS.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive 
                      ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' 
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <Icon size={18} />
                  {link.name}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 overflow-x-hidden">
        {/* Mobile Header for Sidebar Toggle */}
        <div className="lg:hidden p-4 border-b border-gray-200 dark:border-white/10 bg-white dark:bg-[#111] flex items-center">
          <button 
            onClick={() => setSidebarOpen(true)}
            className="p-2 -ml-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-white/5"
          >
            <Menu size={20} />
          </button>
          <span className="font-semibold ml-2">Admin Menu</span>
        </div>
        
        <div className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
