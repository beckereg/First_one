import { useState, useEffect } from 'react';
import api from '../api/client';
import { fmt } from '../utils/format';
import { FileText, CheckCircle2, XCircle, Loader2 } from 'lucide-react';

export default function Contracts() {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchContracts = async () => {
    try {
      const res = await api.get('/contracts');
      setContracts(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContracts();
  }, []);

  const handleAction = async (id, action) => {
    setActionLoading(id);
    try {
      await api.put(`/contracts/${id}/${action}`);
      alert(`Contract ${action}d successfully`);
      fetchContracts();
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
        <h1 className="text-xl font-extrabold text-slate-900 mb-6 flex items-center gap-3">
          <FileText className="text-blue-600" />
          Installment Plans
        </h1>

        {contracts.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-slate-500 font-medium">No installment plans found.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {contracts.map(contract => (
              <div key={contract.id} className="border border-slate-100 rounded-2xl p-5 bg-slate-50/50">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">{contract.student_name} ({contract.admission_no})</h3>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">Invoice: {contract.invoice_no}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-lg uppercase tracking-wider
                      ${contract.status === 'active' ? 'bg-green-100 text-green-700' :
                        contract.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                          contract.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                            'bg-red-100 text-red-700'}`}>
                      {contract.status}
                    </span>
                    <p className="text-xs font-bold text-slate-900 mt-1">Total: {fmt(contract.total_amount)}</p>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  {contract.installments?.map((inst, i) => (
                    <div key={inst.id} className="flex items-center justify-between text-xs p-2 rounded-xl bg-white border border-slate-100">
                      <span className="font-bold text-slate-700">Installment {i + 1} - Due: {String(inst.due_date).substring(0, 10)}</span>
                      <div className="text-right">
                        <span className="font-extrabold text-slate-900 mr-3">{fmt(inst.amount_due)}</span>
                        <span className={`font-bold ${inst.status === 'paid' ? 'text-green-600' : 'text-amber-500'}`}>{inst.status}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {contract.status === 'pending' && (
                  <div className="flex gap-3 justify-end pt-2 border-t border-slate-200/60">
                    <button
                      disabled={actionLoading === contract.id}
                      onClick={() => handleAction(contract.id, 'reject')}
                      className="text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-xl transition-all"
                    >
                      Reject
                    </button>
                    <button
                      disabled={actionLoading === contract.id}
                      onClick={() => handleAction(contract.id, 'approve')}
                      className="text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-xl shadow-sm transition-all flex items-center gap-2"
                    >
                      {actionLoading === contract.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                      Approve
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
