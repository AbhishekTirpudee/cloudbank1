import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import { 
  TrendingUp, 
  TrendingDown, 
  ArrowUpRight, 
  ArrowDownLeft, 
  CreditCard,
  Eye,
  EyeOff,
  Lock
} from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'motion/react';
import { toast } from 'sonner';

const Dashboard: React.FC = () => {
  const { profile } = useAuth();
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);
  const [showBalance, setShowBalance] = useState(false);
  const [actualBalance, setActualBalance] = useState<number | null>(null);
  
  const [showMpinModal, setShowMpinModal] = useState(false);
  const [mpin, setMpin] = useState('');
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    const fetchRecentTransactions = async () => {
      try {
        const response = await api.get('/api/transactions');
        setRecentTransactions(response.data.slice(0, 5));
      } catch (error) {
        console.error('Failed to fetch transactions', error);
      }
    };
    fetchRecentTransactions();
  }, []);

  const handleToggleBalance = () => {
    if (showBalance) {
      setShowBalance(false);
      setActualBalance(null);
    } else {
      setShowMpinModal(true);
    }
  };

  const handleVerifyMpin = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifying(true);
    try {
      const response = await api.post('/api/accounts/balance', { mpin });
      setActualBalance(response.data.balance);
      setShowBalance(true);
      setShowMpinModal(false);
      setMpin('');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Invalid MPIN');
    } finally {
      setVerifying(false);
    }
  };

  if (!profile) return <div className="flex items-center justify-center h-64 text-gray-500 font-medium">Loading dashboard...</div>;

  return (
    <div className="space-y-8 relative">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-[#141414]">Welcome back, {profile.displayName}</h2>
          <p className="text-gray-500 mt-1">Here's what's happening with your account today.</p>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-100">
          <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Account Number</span>
          <span className="font-mono font-bold text-[#141414]">{profile.accountNumber}</span>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 space-y-6"
        >
          {/* Virtual Card & Balance Area */}
          <div className="bg-[#141414] text-white rounded-3xl p-8 relative overflow-hidden shadow-2xl flex flex-col md:flex-row gap-8 items-center justify-between">
            <div className="relative z-10 w-full">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <CreditCard className="text-[#FF6321]" size={24} />
                  <span className="text-sm font-medium text-gray-400 uppercase tracking-widest">Available Balance</span>
                </div>
                <button 
                  onClick={handleToggleBalance}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors flex items-center gap-2 text-sm text-gray-400"
                >
                  <Lock size={14} className="text-[#FF6321]" />
                  {showBalance ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              
              <div className="flex items-baseline gap-2 mb-8">
                <span className="text-5xl font-bold tracking-tighter">
                  {showBalance && actualBalance !== null ? `$${actualBalance.toLocaleString()}` : '••••••••'}
                </span>
                <span className="text-gray-400 font-medium">USD</span>
              </div>
            </div>

            {/* Virtual Card Graphic */}
            {profile.virtualCardNumber && (
              <div className="relative z-10 w-full max-w-[320px] aspect-[1.586/1] rounded-2xl p-6 bg-gradient-to-br from-gray-800 to-black border border-gray-700 shadow-xl overflow-hidden flex flex-col justify-between">
                <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
                <div className="relative z-10 flex justify-between items-center">
                  <span className="text-[#FF6321] font-black italic text-xl tracking-tighter">CloudBank</span>
                  <div className="w-10 h-8 rounded bg-gradient-to-r from-yellow-300 to-yellow-500 opacity-80"></div>
                </div>
                <div className="relative z-10 font-mono text-xl tracking-widest text-gray-100">
                  {profile.virtualCardNumber.match(/.{1,4}/g)?.join(' ')}
                </div>
                <div className="relative z-10 flex justify-between items-end">
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest mb-1">Cardholder Name</p>
                    <p className="font-bold text-sm tracking-widest uppercase">{profile.displayName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest mb-1">Valid Thru</p>
                    <p className="font-bold text-sm tracking-widest">{profile.virtualCardExpiry}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest mb-1">CVV</p>
                    <p className="font-bold text-sm tracking-widest">{profile.virtualCardCvv}</p>
                  </div>
                </div>
              </div>
            )}
            
            <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-[#FF6321] rounded-full blur-[120px] opacity-20 pointer-events-none"></div>
            <div className="absolute bottom-[-20%] left-[-10%] w-48 h-48 bg-blue-500 rounded-full blur-[100px] opacity-10 pointer-events-none"></div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 flex flex-col justify-between"
        >
          <div>
            <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center mb-6">
              <TrendingUp className="text-green-600" size={24} />
            </div>
            <h3 className="text-lg font-bold text-[#141414] mb-2">Savings Goal</h3>
            <p className="text-sm text-gray-500 mb-6">You're 85% of the way to your "New Car" goal.</p>
          </div>
          <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
            <div className="bg-[#FF6321] h-full w-[85%]"></div>
          </div>
        </motion.div>
      </div>

      <section>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-[#141414]">Recent Transactions</h3>
          <button className="text-sm font-bold text-[#FF6321] hover:underline">View All</button>
        </div>
        
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          {recentTransactions.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              No transactions yet.
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {recentTransactions.map((tx) => (
                <div key={tx.id} className="p-4 md:p-6 flex items-center justify-between hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                      tx.type === 'deposit' || tx.type === 'transfer_in' 
                        ? 'bg-green-50 text-green-600' 
                        : 'bg-red-50 text-red-600'
                    }`}>
                      {tx.type === 'deposit' || tx.type === 'transfer_in' ? <ArrowDownLeft size={24} /> : <ArrowUpRight size={24} />}
                    </div>
                    <div>
                      <p className="font-bold text-[#141414]">{tx.description}</p>
                      {tx.relatedUserName && (
                        <p className="text-xs text-[#FF6321] font-bold mt-1">👤 {tx.relatedUserName}</p>
                      )}
                      {!tx.relatedUserName && tx.relatedUserId && (
                        <p className="text-xs text-gray-400 mt-1">Ref: {tx.relatedUserId.slice(0,8)}</p>
                      )}
                      <p className="text-xs text-gray-400 mt-1">
                        {format(new Date(tx.timestamp), 'MMM dd, yyyy • hh:mm a')}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold text-lg ${
                      tx.type === 'deposit' || tx.type === 'transfer_in' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {tx.type === 'deposit' || tx.type === 'transfer_in' ? '+' : '-'}${tx.amount.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-400 uppercase tracking-widest">{tx.type.replace('_', ' ')}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* MPIN Modal */}
      {showMpinModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl"
          >
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lock className="text-[#141414]" size={24} />
              </div>
              <h3 className="text-xl font-bold text-[#141414]">Security Check</h3>
              <p className="text-sm text-gray-500 mt-2">Enter your 4-digit MPIN to view your balance.</p>
            </div>
            
            <form onSubmit={handleVerifyMpin}>
              <input
                type="password"
                value={mpin}
                onChange={(e) => setMpin(e.target.value)}
                maxLength={4}
                className="w-full text-center text-3xl tracking-[1em] font-bold py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#FF6321] mb-6"
                placeholder="••••"
                required
              />
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => { setShowMpinModal(false); setMpin(''); }}
                  className="flex-1 py-3 text-gray-500 font-bold hover:bg-gray-100 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={verifying || mpin.length !== 4}
                  className="flex-1 bg-[#141414] text-white py-3 rounded-xl font-bold hover:bg-[#222] transition-colors disabled:opacity-50"
                >
                  {verifying ? '...' : 'Verify'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
