import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  ArrowRightLeft, 
  PlusCircle, 
  MinusCircle, 
  History, 
  LogOut, 
  Wallet,
  Menu,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Transactions', path: '/transactions', icon: History },
    { name: 'Transfer', path: '/transfer', icon: ArrowRightLeft },
    { name: 'Deposit', path: '/deposit', icon: PlusCircle },
    { name: 'Withdraw', path: '/withdraw', icon: MinusCircle },
  ];

  if (!user) return <>{children}</>;

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col md:flex-row font-sans">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-[#141414] text-white p-6 sticky top-0 h-screen">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 bg-[#FF6321] rounded-lg flex items-center justify-center">
            <Wallet className="text-white" size={24} />
          </div>
          <h1 className="text-xl font-bold tracking-tight">CloudBank</h1>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                location.pathname === item.path
                  ? 'bg-[#FF6321] text-white'
                  : 'text-gray-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.name}</span>
            </Link>
          ))}
        </nav>

        <div className="mt-auto pt-6 border-t border-white/10">
          <div className="mb-6 px-4">
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Account</p>
            <p className="text-sm font-medium truncate">{profile?.displayName || user.email}</p>
            <p className="text-xs text-gray-500 font-mono mt-1">{profile?.accountNumber}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 px-4 py-3 w-full text-left text-gray-400 hover:bg-white/10 hover:text-white rounded-lg transition-colors"
          >
            <LogOut size={20} />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden bg-[#141414] text-white p-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <Wallet className="text-[#FF6321]" size={24} />
          <h1 className="text-lg font-bold">CloudBank</h1>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden fixed inset-0 z-40 bg-[#141414] pt-20 p-6"
          >
            <nav className="space-y-4">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-4 px-4 py-4 rounded-xl text-lg ${
                    location.pathname === item.path
                      ? 'bg-[#FF6321] text-white'
                      : 'text-gray-400'
                  }`}
                >
                  <item.icon size={24} />
                  <span>{item.name}</span>
                </Link>
              ))}
              <button
                onClick={handleSignOut}
                className="flex items-center gap-4 px-4 py-4 w-full text-left text-gray-400"
              >
                <LogOut size={24} />
                <span>Sign Out</span>
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 p-4 md:p-10 overflow-y-auto">
        <div className="max-w-5xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
