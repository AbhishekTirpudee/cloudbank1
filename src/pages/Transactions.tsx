import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import { format } from 'date-fns';
import { ArrowUpRight, ArrowDownLeft, Search, Filter } from 'lucide-react';

const Transactions: React.FC = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await api.get('/api/transactions');
        setTransactions(response.data);
      } catch (error) {
        console.error('Failed to fetch transactions', error);
      }
    };
    fetchTransactions();
  }, [user]);

  const filteredTransactions = transactions.filter(tx => 
    tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-3xl font-bold text-[#141414]">Transaction History</h2>
        <p className="text-gray-500 mt-1">A complete record of your financial activity.</p>
      </header>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#FF6321] transition-all shadow-sm"
          />
        </div>
        <button className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 rounded-2xl font-bold text-gray-600 hover:bg-gray-50 transition-all shadow-sm">
          <Filter size={20} />
          Filter
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-gray-400">Date & Time</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-gray-400">Description</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-gray-400">Type</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-gray-400 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-gray-400">
                    No transactions found.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-[#141414]">
                        {format(new Date(tx.timestamp), 'MMM dd, yyyy')}
                      </p>
                      <p className="text-xs text-gray-400">
                        {format(new Date(tx.timestamp), 'hh:mm a')}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-[#141414]">{tx.description}</p>
                      {tx.relatedUserName ? (
                        <p className="text-xs text-[#FF6321] font-bold mt-1">👤 {tx.relatedUserName}</p>
                      ) : tx.relatedUserId ? (
                        <p className="text-xs text-gray-400">Ref: {tx.relatedUserId.slice(0, 8)}...</p>
                      ) : null}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        tx.type === 'deposit' || tx.type === 'transfer_in' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {tx.type === 'deposit' || tx.type === 'transfer_in' ? <ArrowDownLeft size={12} /> : <ArrowUpRight size={12} />}
                        {tx.type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <p className={`font-bold text-lg ${
                        tx.type === 'deposit' || tx.type === 'transfer_in' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {tx.type === 'deposit' || tx.type === 'transfer_in' ? '+' : '-'}${tx.amount.toLocaleString()}
                      </p>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Transactions;
