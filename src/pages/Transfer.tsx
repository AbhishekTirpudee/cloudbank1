import React, { useState } from 'react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { ArrowRightLeft, Search, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

const Transfer: React.FC = () => {
  const { profile, refreshProfile } = useAuth();
  const [accountNumber, setAccountNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [mpin, setMpin] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    const transferAmount = parseFloat(amount);
    if (isNaN(transferAmount) || transferAmount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (transferAmount > profile.balance) {
      toast.error('Insufficient funds');
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/transactions/transfer', 
        { accountNumber, amount: transferAmount, description, mpin }
      );

      toast.success('Transfer successful!');
      await refreshProfile();
      setAccountNumber('');
      setAmount('');
      setDescription('');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <header>
        <h2 className="text-3xl font-bold text-[#141414]">Transfer Money</h2>
        <p className="text-gray-500 mt-1">Send funds instantly to any CloudBank account.</p>
      </header>

      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
        <form onSubmit={handleTransfer} className="space-y-6">
          <div className="p-4 bg-blue-50 rounded-2xl flex gap-3 items-start">
            <AlertCircle className="text-blue-600 shrink-0" size={20} />
            <p className="text-sm text-blue-800">
              Ensure the account number is correct. Transfers are instant and irreversible.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">
              Recipient Account Number
            </label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#FF6321] transition-all"
                placeholder="CB-0000000000"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">
              Amount (USD)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#FF6321] transition-all text-2xl font-bold"
              placeholder="0.00"
              required
              min="0.01"
              step="0.01"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">
              Description (Optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#FF6321] transition-all"
              placeholder="Rent, Dinner, etc."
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
              maxLength={4}
              className="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#FF6321] transition-all"
              placeholder="••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#141414] text-white py-5 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#222] transition-all disabled:opacity-50 shadow-lg"
          >
            {loading ? 'Processing Transfer...' : 'Confirm Transfer'}
            {!loading && <ArrowRightLeft size={24} />}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Transfer;
