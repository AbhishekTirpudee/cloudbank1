import React, { useState } from 'react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { PlusCircle, Wallet } from 'lucide-react';
import { toast } from 'sonner';

const Deposit: React.FC = () => {
  const { profile, refreshProfile } = useAuth();
  const [amount, setAmount] = useState('');
  const [mpin, setMpin] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    const depositAmount = parseFloat(amount);
    if (isNaN(depositAmount) || depositAmount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/transactions/deposit', { amount: depositAmount, mpin });
      toast.success(`Successfully deposited $${depositAmount}`);
      await refreshProfile();
      setAmount('');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Deposit failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <header>
        <h2 className="text-3xl font-bold text-[#141414]">Deposit Funds</h2>
        <p className="text-gray-500 mt-1">Add money to your CloudBank account instantly.</p>
      </header>

      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
        <form onSubmit={handleDeposit} className="space-y-6">
          <div className="flex items-center gap-4 p-6 bg-gray-50 rounded-2xl mb-8">
            <div className="w-12 h-12 bg-[#141414] rounded-xl flex items-center justify-center">
              <Wallet className="text-[#FF6321]" size={24} />
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-widest">Current Balance</p>
              <p className="text-2xl font-bold text-[#141414]">${profile?.balance?.toLocaleString() ?? 0}</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">
              Amount to Deposit (USD)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#FF6321] transition-all text-3xl font-bold"
              placeholder="0.00"
              required
              min="0.01"
              step="0.01"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">
              Enter MPIN to Confirm
            </label>
            <input
              type="password"
              value={mpin}
              onChange={(e) => setMpin(e.target.value)}
              className="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#FF6321] transition-all"
              placeholder="••••"
              maxLength={4}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#141414] text-white py-5 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#222] transition-all disabled:opacity-50 shadow-lg"
          >
            {loading ? 'Processing Deposit...' : 'Confirm Deposit'}
            {!loading && <PlusCircle size={24} />}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Deposit;
