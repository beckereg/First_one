// import { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import {
//   GraduationCap, CreditCard, Clock, CheckCircle2,
//   AlertTriangle, Phone, LogOut, Printer, ChevronDown,
//   ChevronUp, BookOpen, Loader2, RefreshCw, User, Settings,
//   CreditCard as CardIcon, Upload, ArrowRight, X, Smartphone, Landmark, ArrowLeft, Calendar, Plus
// } from 'lucide-react';
// import api from '../../api/client';
// import { useAuth } from '../../context/AuthContext';
// import { fmt, amountInWords } from '../../utils/format';

// function ProgressRing({ pct, size = 72, stroke = 7 }) {
//   const radius = (size / 2) - stroke;
//   const circum = 2 * Math.PI * radius;
//   const offset = circum - (pct / 100) * circum;
//   return (
//     <svg width={size} height={size} className="transform -rotate-90">
//       <circle cx={size / 2} cy={size / 2} r={radius} stroke="currentColor" strokeWidth={stroke} fill="transparent" className="text-gray-100" />
//       <circle cx={size / 2} cy={size / 2} r={radius} stroke="currentColor" strokeWidth={stroke} fill="transparent"
//         strokeDasharray={circum} strokeDashoffset={offset} strokeLinecap="round" className="text-green-600 transition-all duration-1000" />
//     </svg>
//   );
// }

// function PaymentCard({ p, idx }) {
//   const [open, setOpen] = useState(false);
//   return (
//     <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden transition-all shadow-sm">
//       <div className="p-3.5 flex items-center justify-between cursor-pointer" onClick={() => setOpen(!open)}>
//         <div className="flex items-center gap-3">
//           <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${p.receipt_no ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
//             {p.receipt_no ? <CheckCircle2 className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
//           </div>
//           <div>
//             <p className="text-xs font-extrabold text-gray-900 leading-tight">
//               {p.receipt_no ? `Receipt #${p.receipt_no}` : 'Pending Approval'}
//             </p>
//             <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{p.payment_date}</p>
//           </div>
//         </div>
//         <div className="text-right flex items-center gap-3">
//           <div>
//             <p className="text-xs font-extrabold text-gray-900 leading-tight">{fmt(p.amount)}</p>
//             <p className={`text-[10px] font-bold uppercase tracking-wider ${p.receipt_no ? 'text-green-600' : 'text-amber-600'}`}>{p.payment_method}</p>
//           </div>
//           {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
//         </div>
//       </div>
//       {open && (
//         <div className="px-3.5 pb-3.5 pt-1 border-t border-gray-50 bg-gray-50/30">
//           <div className="grid grid-cols-2 gap-y-3 gap-x-4 py-2">
//             <div><p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Time</p><p className="text-[11px] font-bold text-gray-700">{p.payment_time}</p></div>
//             <div><p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Collector</p><p className="text-[11px] font-bold text-gray-700">{p.cashier_name || 'System (Parent Portal)'}</p></div>
//             <div className="col-span-2"><p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Amount in Words</p><p className="text-[10px] italic font-medium text-gray-600 leading-tight">{amountInWords(p.amount)}</p></div>
//           </div>
//           {p.receipt_no && (
//             <button className="w-full mt-2 bg-white border border-gray-200 text-gray-700 font-bold py-2 rounded-xl text-[10px] flex items-center justify-center gap-2 hover:bg-gray-50 transition-all">
//               <Printer className="w-3.5 h-3.5" /> Re-print Receipt
//             </button>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }

// export default function ParentPortal() {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();
//   const [students, setStudents] = useState([]);
//   const [selected, setSelected] = useState(null);
//   const [studentData, setStudentData] = useState(null);
//   const [activeTab, setActiveTab] = useState('today'); // 'today', 'history', 'profile', 'settings'
//   const [loading, setLoading] = useState(true);
//   const [cardLoading, setCardLoading] = useState(false);
//   const [refreshing, setRefreshing] = useState(false);
//   const [payModal, setPayModal] = useState(false);
//   const [payMethod, setPayMethod] = useState(''); // 'MoMo' or 'Bank'
//   const [payAmount, setPayAmount] = useState('');
//   const [proofFile, setProofFile] = useState(null);
//   const [submitting, setSubmitting] = useState(false);

//   // Installment Plan State
//   const [instModal, setInstModal] = useState(false);
//   const [instCount, setInstCount] = useState(2);
//   const [instDates, setInstDates] = useState(['', '']);

//   // Load all students (a parent might have multiple children)
//   const loadStudents = async () => {
//     try {
//       const res = await api.get('/students?my_children=true');
//       setStudents(res.data || []);
//       // Auto-select first child
//       if ((res.data || []).length > 0 && !selected) {
//         setSelected(res.data[0]);
//       }
//     } catch { }
//     finally { setLoading(false); }
//   };

//   useEffect(() => { loadStudents(); }, []);

//   useEffect(() => {
//     if (!selected) { setStudentData(null); return; }
//     setCardLoading(true);
//     api.get(`/students/${selected.id}`)
//       .then(r => setStudentData(r.data))
//       .finally(() => setCardLoading(false));
//   }, [selected?.id]);

//   const refresh = async () => {
//     setRefreshing(true);
//     if (selected) {
//       try {
//         const r = await api.get(`/students/${selected.id}`);
//         setStudentData(r.data);
//       } catch { }
//     }
//     setRefreshing(false);
//   };

//   const handlePay = async (e) => {
//     e.preventDefault();
//     if (!payAmount || Number(payAmount) <= 0) return alert('Enter a valid amount');
//     if (payMethod === 'Bank' && !proofFile) return alert('Please upload proof of payment for bank transfers');

//     setSubmitting(true);
//     try {
//       const formData = new FormData();
//       formData.append('student_id', selected.id);
//       formData.append('amount', payAmount);
//       formData.append('payment_method', payMethod);
//       if (proofFile) formData.append('proof', proofFile);

//       await api.post('/payments/parent-submit', formData, {
//         headers: { 'Content-Type': 'multipart/form-data' }
//       });

//       alert(payMethod === 'Bank' ? 'Payment submitted! It will appear after bursar approval.' : 'Payment successful!');
//       setPayModal(false);
//       setPayAmount('');
//       setPayMethod('');
//       setProofFile(null);
//       refresh();
//     } catch (err) {
//       alert(err.response?.data?.message || err.message);
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleInstRequest = async (e) => {
//     e.preventDefault();
//     if (!studentData?.invoice) return;
    
//     const bal = Number(studentData.summary.balance);
//     const amountPerInst = Math.floor(bal / instCount);
    
//     const installments = Array.from({ length: instCount }).map((_, i) => ({
//       amount: i === instCount - 1 ? bal - (amountPerInst * (instCount - 1)) : amountPerInst,
//       due_date: instDates[i]
//     }));

//     if (installments.some(inst => !inst.due_date)) {
//       return alert('Please select all due dates');
//     }

//     setSubmitting(true);
//     try {
//       await api.post('/contracts/request', {
//         invoice_id: studentData.invoice.id,
//         installments
//       });
//       alert('Installment plan requested successfully! It will be active once approved by the school.');
//       setInstModal(false);
//       refresh();
//     } catch (err) {
//       alert(err.response?.data?.message || err.message);
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const s = studentData?.student;
//   const sum = studentData?.summary;
//   const fs = studentData?.feeStructure;
//   const pmts = studentData?.payments || [];
//   const fee = Number(sum?.fee || 0);
//   const paid = Number(sum?.paid || 0);
//   const bal = Number(sum?.balance || 0);
//   const pct = fee ? Math.round((paid / fee) * 100) : 0;
//   const status = !fee ? null : paid >= fee ? 'cleared' : paid > 0 ? 'partial' : 'unpaid';
//   const totalFs = fs ? Number(fs.tuition || 0) + Number(fs.activity || 0) + Number(fs.transport || 0) : 0;

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 pb-20">
//       <header className="bg-white border-b border-gray-100 sticky top-0 z-20 shadow-sm">
//         <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
//           <div className="flex items-center gap-2.5">
//             <div className="w-8 h-8 rounded-xl bg-green-700 flex items-center justify-center">
//               <BookOpen className="w-4 h-4 text-white" />
//             </div>
//             <div>
//               <p className="text-xs font-extrabold text-gray-900 leading-tight">{user?.school_name || 'Smart Bursar'}</p>
//               <p className="text-[10px] text-gray-400">Parent Portal</p>
//             </div>
//           </div>
//           <div className="flex items-center gap-2">
//             <button onClick={refresh} disabled={refreshing} className="p-1.5 text-gray-400 hover:text-green-700">
//               <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
//             </button>
//             <button onClick={() => setActiveTab('settings')} className={`p-1.5 hover:text-green-700 ${activeTab === 'settings' ? 'text-green-700' : 'text-gray-400'}`}>
//               <Settings className="w-4 h-4" />
//             </button>
//             <button onClick={() => { logout(); navigate('/login'); }}
//               className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-red-600 px-2 py-1.5 rounded-lg hover:bg-red-50 transition-colors">
//               <LogOut className="w-3.5 h-3.5" /> Sign out
//             </button>
//           </div>
//         </div>
//       </header>

//       <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
//         {students.length > 1 && (
//           <div>
//             <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Select Child</p>
//             <div className="flex gap-2 overflow-x-auto pb-1">
//               {students.map(st => (
//                 <button key={st.id} onClick={() => setSelected(st)}
//                   className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold border whitespace-nowrap transition-all text-left
//                     ${selected?.id === st.id ? 'bg-green-700 text-white border-green-700 shadow-sm' : 'bg-white text-gray-600 border-gray-200 hover:border-green-400'}`}>
//                   <GraduationCap className="w-4 h-4 shrink-0" />
//                   <div>
//                     <div>{st.full_name.split(' ')[0]} <span className="opacity-75 font-normal">· {st.class}</span></div>
//                     {st.school_name && <div className={`text-[10px] mt-0.5 leading-none font-medium ${selected?.id === st.id ? 'text-green-200' : 'text-gray-400'}`}>{st.school_name}</div>}
//                   </div>
//                 </button>
//               ))}
//             </div>
//           </div>
//         )}

//         {loading || cardLoading ? (
//           <div className="flex items-center justify-center py-20">
//             <div className="text-center">
//               <Loader2 className="w-8 h-8 text-green-600 animate-spin mx-auto" />
//               <p className="text-xs text-gray-400 mt-2">Loading your child's account…</p>
//             </div>
//           </div>
//         ) : !selected || !studentData ? (
//           <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
//             <User className="w-8 h-8 text-gray-300 mx-auto mb-2" />
//             <p className="text-sm text-gray-500">No student records linked to this account.</p>
//             <p className="text-xs text-gray-400 mt-1">Contact the bursar's office.</p>
//           </div>
//         ) : (
//           <>
//             {activeTab === 'today' && (
//               <>
//             <div className="bg-gradient-to-br from-green-800 to-green-700 rounded-3xl p-5 text-white shadow-xl relative overflow-hidden">
//               <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
//               <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
//               <div className="relative">
//                 <p className="text-[10px] text-green-300 uppercase tracking-widest font-bold">Student Profile</p>
//                 <div className="flex items-start gap-4 mt-3">
//                   <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-xl font-extrabold shrink-0">
//                     {s?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
//                   </div>
//                   <div className="flex-1 min-w-0">
//                     <p className="text-base font-extrabold leading-tight">{s?.full_name}</p>
//                     <p className="text-xs text-green-300 mt-0.5">{s?.admission_no}</p>
//                     <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-[11px] text-green-200">
//                       <span className="flex items-center gap-1"><GraduationCap className="w-3 h-3" /> Class {s?.class} {s?.stream}</span>
//                       <span className="flex items-center gap-1"><User className="w-3 h-3" /> {s?.guardian_name}</span>
//                       <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {s?.guardian_tel}</span>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {sum ? (
//               <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5">
//                 <div className="flex items-start justify-between gap-4">
//                   <div className="flex-1">
//                     <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Term Fee Status</p>
//                     <div className="mt-3 space-y-2">
//                       {[
//                         { label: 'Total Fee', value: fmt(fee), color: 'text-gray-900' },
//                         { label: 'Paid', value: fmt(paid), color: 'text-emerald-700' },
//                         { label: 'Balance', value: fmt(bal), color: bal > 0 ? 'text-red-600' : 'text-emerald-600' },
//                       ].map(r => (
//                         <div key={r.label} className="flex justify-between items-center">
//                           <span className="text-xs text-gray-500">{r.label}</span>
//                           <span className={`text-sm font-extrabold ${r.color}`}>{r.value}</span>
//                         </div>
//                       ))}
//                     </div>
//                     <div className="mt-3">
//                       <div className="w-full bg-gray-100 rounded-full h-2.5">
//                         <div className={`h-2.5 rounded-full transition-all duration-700 ${pct === 100 ? 'bg-emerald-500' : pct > 50 ? 'bg-green-500' : 'bg-amber-400'}`}
//                           style={{ width: `${pct}%` }} />
//                       </div>
//                       <p className="text-[10px] text-gray-400 mt-1">{pct}% of term fee paid</p>
//                     </div>
//                   </div>
//                   <div className="relative shrink-0">
//                     <ProgressRing pct={pct} size={80} stroke={8} />
//                     <div className="absolute inset-0 flex flex-col items-center justify-center">
//                       <span className="text-base font-extrabold text-gray-900">{pct}%</span>
//                     </div>
//                   </div>
//                 </div>

//                 <div className={`mt-4 flex items-center gap-2 rounded-2xl p-3
//                   ${status === 'cleared' ? 'bg-emerald-50 border border-emerald-200'
//                     : status === 'partial' ? 'bg-blue-50 border border-blue-200'
//                       : 'bg-red-50 border border-red-200'}`}>
//                   {status === 'cleared'
//                     ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
//                     : <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />}
//                   <div>
//                     {status === 'cleared'
//                       ? <p className="text-xs font-bold text-emerald-800">Fully paid — thank you! ✓</p>
//                       : status === 'partial'
//                         ? <p className="text-xs font-bold text-blue-800">Partial payment — {fmt(bal)} remaining</p>
//                         : <p className="text-xs font-bold text-red-800">No payment recorded yet this term</p>}
//                     {bal > 0 && (
//                       <div className="flex items-center gap-2 mt-2.5">
//                         {/* Show Pay Now only if no active/pending contract — use installment Pay buttons instead */}
//                         {(!studentData?.contracts || studentData.contracts.length === 0 ||
//                           studentData.contracts[0]?.status === 'rejected' ||
//                           studentData.contracts[0]?.status === 'completed') && (
//                           <button onClick={() => { setPayAmount(bal); setPayModal(true); }}
//                             className="bg-slate-900 text-white px-5 py-2 rounded-xl text-[11px] font-extrabold shadow-lg shadow-slate-200 flex items-center gap-2 hover:bg-slate-800 transition-all">
//                             <CardIcon className="w-3.5 h-3.5" /> Pay Now
//                           </button>
//                         )}
//                         {studentData?.contracts && studentData.contracts.length === 0 && (
//                           <button onClick={() => { setInstModal(true); setInstCount(2); setInstDates(['', '']); }}
//                             className="bg-white border border-gray-200 text-gray-700 px-3 py-2 rounded-xl text-[11px] font-extrabold flex items-center gap-2 hover:bg-gray-50 transition-all">
//                             <Calendar className="w-3.5 h-3.5" /> Installments
//                           </button>
//                         )}
//                         {studentData?.contracts?.[0]?.status === 'pending' && (
//                           <p className="text-[10px] text-amber-700 font-bold flex items-center gap-1">
//                             <Clock className="w-3 h-3" /> Installment plan awaiting school approval
//                           </p>
//                         )}
//                         {studentData?.contracts?.[0]?.status === 'active' && (
//                           <p className="text-[10px] text-green-700 font-bold flex items-center gap-1">
//                             <CheckCircle2 className="w-3 h-3" /> Use Pay buttons below per installment
//                           </p>
//                         )}
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               </div>
//             ) : (
//               <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-center">
//                 <p className="text-xs font-bold text-amber-800">No invoice generated yet for this term.</p>
//                 <p className="text-xs text-amber-600 mt-0.5">Please visit or call the school bursar.</p>
//               </div>
//             )}

//             {fs && (
//               <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
//                 <div className="px-5 py-3 border-b border-gray-100">
//                   <p className="text-xs font-bold text-gray-900">Fee Breakdown — Class {s?.class}</p>
//                 </div>
//                 <div className="p-5 space-y-2">
//                   {[
//                     { label: 'Tuition Fee', value: fs.tuition, icon: '📚' },
//                     { label: 'Activity Fee', value: fs.activity, icon: '⚽' },
//                     ...(fs.transport > 0 ? [{ label: 'Transport', value: fs.transport, icon: '🚌' }] : []),
//                   ].map(item => (
//                     <div key={item.label} className="flex items-center justify-between py-2 border-b border-dashed border-gray-100 last:border-0">
//                       <span className="text-sm text-gray-600 flex items-center gap-2"><span>{item.icon}</span>{item.label}</span>
//                       <span className="text-sm font-bold text-gray-900">{fmt(item.value)}</span>
//                     </div>
//                   ))}
//                   <div className="flex items-center justify-between pt-2">
//                     <span className="text-sm font-extrabold text-gray-900">Total Per Term</span>
//                     <span className="text-sm font-extrabold text-green-700">{fmt(totalFs)}</span>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {studentData?.contracts && studentData.contracts.length > 0 && (() => {
//               const contract = studentData.contracts[0];
//               const isActive = contract.status === 'active';
//               return (
//                 <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
//                   <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
//                     <p className="text-xs font-bold text-gray-900">Installment Plan</p>
//                     <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
//                       contract.status === 'active' ? 'bg-green-100 text-green-700'
//                       : contract.status === 'pending' ? 'bg-amber-100 text-amber-700'
//                       : contract.status === 'completed' ? 'bg-blue-100 text-blue-700'
//                       : 'bg-gray-100 text-gray-700'}`}>
//                       {contract.status.toUpperCase()}
//                     </span>
//                   </div>

//                   {contract.status === 'pending' && (
//                     <div className="mx-5 mt-4 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 flex items-center gap-2">
//                       <Clock className="w-4 h-4 text-amber-500 shrink-0" />
//                       <p className="text-[11px] text-amber-700 font-bold">Awaiting school approval. You'll be able to pay once approved.</p>
//                     </div>
//                   )}

//                   <div className="p-5 space-y-3">
//                     {contract.installments.map((inst, idx) => {
//                       const remaining = Number(inst.amount_due) - Number(inst.paid_amount || 0);
//                       const isPaid = inst.status === 'paid';
//                       const isOverdue = inst.status === 'overdue';
//                       return (
//                         <div key={inst.id} className={`rounded-xl border p-3 ${
//                           isPaid ? 'bg-emerald-50/50 border-emerald-100'
//                           : isOverdue ? 'bg-red-50/50 border-red-100'
//                           : 'bg-gray-50/50 border-gray-100'}`}>
//                           <div className="flex items-center justify-between">
//                             <div>
//                               <p className="text-xs font-bold text-gray-900">Installment {idx + 1}</p>
//                               <p className="text-[10px] font-bold text-gray-500 flex items-center gap-1 mt-0.5">
//                                 <Calendar className="w-3 h-3" /> Due: {String(inst.due_date).substring(0, 10)}
//                               </p>
//                             </div>
//                             <div className="text-right">
//                               <p className="text-xs font-extrabold text-gray-900">{fmt(inst.amount_due)}</p>
//                               {Number(inst.paid_amount) > 0 && !isPaid && (
//                                 <p className="text-[10px] text-blue-600 font-bold">Paid: {fmt(inst.paid_amount)} · Left: {fmt(remaining)}</p>
//                               )}
//                               <p className={`text-[10px] font-bold uppercase tracking-wider ${
//                                 isPaid ? 'text-green-600' : isOverdue ? 'text-red-600' : 'text-amber-500'}`}>
//                                 {isPaid ? '✓ Paid' : inst.status}
//                               </p>
//                             </div>
//                           </div>

//                           {/* Pay button — only show when contract is active and installment not fully paid */}
//                           {isActive && !isPaid && (
//                             <button
//                               onClick={() => { setPayAmount(remaining); setPayModal(true); }}
//                               className={`w-full mt-3 py-2 rounded-xl text-[11px] font-extrabold flex items-center justify-center gap-2 transition-all ${
//                                 isOverdue
//                                   ? 'bg-red-600 text-white hover:bg-red-700 shadow-sm shadow-red-200'
//                                   : 'bg-slate-900 text-white hover:bg-slate-700 shadow-sm shadow-slate-200'}`}>
//                               <CardIcon className="w-3.5 h-3.5" />
//                               {isOverdue ? 'Pay Overdue Installment' : 'Pay Installment'} — {fmt(remaining)}
//                             </button>
//                           )}
//                         </div>
//                       );
//                     })}
//                   </div>
//                 </div>
//               );
//             })()}

//             <div>
//               <div className="flex items-center justify-between mb-3">
//                 <p className="text-xs font-bold text-gray-900">Payment History</p>
//                 <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-bold">{pmts.length} payments</span>
//               </div>
//               {pmts.length === 0 ? (
//                 <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-6 text-center">
//                   <CreditCard className="w-6 h-6 text-gray-300 mx-auto mb-2" />
//                   <p className="text-xs text-gray-400 font-semibold">No payments recorded this term</p>
//                 </div>
//               ) : (
//                 <div className="space-y-2">
//                   {pmts.map((p, i) => <PaymentCard key={p.receipt_no} p={p} idx={i} />)}
//                 </div>
//               )}
//             </div>

//             <div className="bg-green-800 rounded-3xl p-5 text-white">
//               <p className="text-xs font-bold mb-1">Need Help?</p>
//               <p className="text-[10px] text-green-300 mb-3">Contact the bursar's office for any fee queries.</p>
//               <div className="space-y-2 text-xs">
//                 {user?.school_tel && (
//                   <a href={`tel:${user.school_tel}`} className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2.5 hover:bg-white/20 transition-colors">
//                     <Phone className="w-4 h-4 text-green-300 shrink-0" /> {user.school_tel}
//                   </a>
//                 )}
//                 <div className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2.5 text-green-200">
//                   <Clock className="w-4 h-4 text-green-300 shrink-0" /> Mon–Fri, 7:30am – 4:30pm
//                 </div>
//               </div>
//             </div>
//             </>
//             )}

//             {activeTab === 'history' && (
//               <div className="space-y-4">
//                 <h2 className="text-lg font-extrabold text-gray-900">Payment History</h2>
//                 {pmts.length === 0 ? (
//                   <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-6 text-center">
//                     <CreditCard className="w-6 h-6 text-gray-300 mx-auto mb-2" />
//                     <p className="text-xs text-gray-400 font-semibold">No payments recorded this term</p>
//                   </div>
//                 ) : (
//                   <div className="space-y-2">
//                     {pmts.map((p, i) => <PaymentCard key={p.receipt_no || p.id} p={p} idx={i} />)}
//                   </div>
//                 )}
//               </div>
//             )}

//             {activeTab === 'profile' && (
//               <div className="space-y-4">
//                 <h2 className="text-lg font-extrabold text-gray-900">My Profile</h2>
//                 <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 text-center">
//                   <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                     <User className="w-8 h-8 text-green-700" />
//                   </div>
//                   <h3 className="text-xl font-bold text-gray-900">{user?.name}</h3>
//                   <p className="text-sm text-gray-500">{user?.email}</p>
//                   <div className="mt-6 flex justify-center gap-4">
//                     <div className="bg-gray-50 rounded-2xl px-4 py-3 min-w-[120px]">
//                       <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wide">Children Enrolled</p>
//                       <p className="text-2xl font-extrabold text-gray-900 mt-1">{students.length}</p>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {activeTab === 'settings' && (
//               <div className="space-y-4">
//                 <div className="flex items-center gap-3">
//                   <button onClick={() => setActiveTab('today')} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
//                     <ArrowLeft className="w-5 h-5 text-gray-600" />
//                   </button>
//                   <h2 className="text-lg font-extrabold text-gray-900">Settings</h2>
//                 </div>
//                 <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
//                   <p className="text-xs font-bold text-gray-600 mb-4 uppercase tracking-wider">Preferences</p>
//                   <label className="flex items-center gap-3 bg-gray-50 border border-gray-100 rounded-2xl p-4 cursor-pointer">
//                     <input type="checkbox" defaultChecked className="w-5 h-5 accent-green-600" />
//                     <div>
//                       <p className="text-sm font-bold text-gray-900">Email Receipts</p>
//                       <p className="text-xs text-gray-500">Receive payment receipts via email</p>
//                     </div>
//                   </label>
//                   <button className="w-full mt-6 bg-gray-100 text-gray-700 font-bold py-3 rounded-2xl text-sm hover:bg-gray-200 transition-all">
//                     Change Password
//                   </button>
//                 </div>
//               </div>
//             )}
//           </>
//         )}
//       </div>

//       <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-20 shadow-lg lg:hidden">
//         <div className="max-w-lg mx-auto flex">
//           <button onClick={() => setActiveTab('today')} className={`flex-1 flex flex-col items-center py-2.5 gap-0.5 ${activeTab === 'today' ? 'text-green-700' : 'text-gray-400'}`}>
//             <BookOpen className="w-5 h-5" />
//             <span className="text-[10px] font-bold">Today</span>
//           </button>
//           <button onClick={() => setActiveTab('history')} className={`flex-1 flex flex-col items-center py-2.5 gap-0.5 ${activeTab === 'history' ? 'text-green-700' : 'text-gray-400'}`}>
//             <Clock className="w-5 h-5" />
//             <span className="text-[10px] font-bold">History</span>
//           </button>
//           <button onClick={() => setActiveTab('profile')} className={`flex-1 flex flex-col items-center py-2.5 gap-0.5 ${activeTab === 'profile' ? 'text-green-700' : 'text-gray-400'}`}>
//             <User className="w-5 h-5" />
//             <span className="text-[10px] font-bold">Profile</span>
//           </button>
//         </div>
//       </footer>

//       {payModal && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
//           <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200 shadow-2xl">
//             <div className="p-6">
//               <div className="flex items-center justify-between mb-6">
//                 <h3 className="text-xl font-extrabold text-slate-900">Make Payment</h3>
//                 <button onClick={() => setPayModal(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-all"><X className="w-5 h-5" /></button>
//               </div>
//               <form onSubmit={handlePay} className="space-y-4">
//                 <div>
//                   <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Amount to Pay (RWF)</label>
//                   <input type="number" required value={payAmount} onChange={e => setPayAmount(e.target.value)} max={bal} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-green-500/20" placeholder="Enter amount..." />
//                   <p className="text-[10px] text-slate-400 mt-1.5 ml-1">Remaining Balance: <span className="text-slate-900 font-bold">{fmt(bal)}</span></p>
//                 </div>
//                 <div>
//                   <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Payment Method</label>
//                   <div className="grid grid-cols-2 gap-3">
//                     <button type="button" onClick={() => setPayMethod('MoMo')} className={`flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all ${payMethod === 'MoMo' ? 'border-amber-500 bg-amber-50' : 'border-slate-100 bg-slate-50'}`}>
//                       <Smartphone className={`w-5 h-5 ${payMethod === 'MoMo' ? 'text-amber-600' : 'text-slate-400'}`} />
//                       <span className={`text-[10px] font-bold ${payMethod === 'MoMo' ? 'text-amber-700' : 'text-slate-500'}`}>Mobile Money</span>
//                     </button>
//                     <button type="button" onClick={() => setPayMethod('Bank')} className={`flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all ${payMethod === 'Bank' ? 'border-blue-500 bg-blue-50' : 'border-slate-100 bg-slate-50'}`}>
//                       <Landmark className={`w-5 h-5 ${payMethod === 'Bank' ? 'text-blue-600' : 'text-slate-400'}`} />
//                       <span className={`text-[10px] font-bold ${payMethod === 'Bank' ? 'text-blue-700' : 'text-slate-500'}`}>Bank Transfer</span>
//                     </button>
//                   </div>
//                 </div>
//                 {payMethod === 'MoMo' && (
//                   <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 animate-in slide-in-from-top-2 duration-200">
//                     <p className="text-[11px] text-amber-700 font-medium">A push notification will be sent to confirm the transaction.</p>
//                   </div>
//                 )}
//                 {payMethod === 'Bank' && (
//                   <div className="space-y-3 animate-in slide-in-from-top-2 duration-200">
//                     <div className="bg-blue-50 border border-blue-100 rounded-2xl p-3">
//                       <p className="text-[10px] text-blue-700 font-bold uppercase tracking-wider mb-1">Bank Details</p>
//                       <p className="text-[11px] text-blue-900 font-bold">Kenza Int. - BK: 000987-6543-21</p>
//                     </div>
//                     <div>
//                       <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Upload Proof (Photo/PDF)</label>
//                       <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-slate-200 rounded-2xl hover:bg-slate-50 transition-all cursor-pointer">
//                         {proofFile ? (
//                           <div className="flex items-center gap-2 text-green-600 text-xs font-bold">
//                             <CheckCircle2 className="w-4 h-4" /> {proofFile.name}
//                           </div>
//                         ) : (
//                           <>
//                             <Upload className="w-6 h-6 text-slate-300 mb-1" />
//                             <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Select File</span>
//                           </>
//                         )}
//                         <input type="file" className="hidden" accept="image/*,application/pdf" onChange={e => setProofFile(e.target.files[0])} />
//                       </label>
//                     </div>
//                   </div>
//                 )}
//                 <button type="submit" disabled={submitting || !payMethod || (payMethod === 'Bank' && !proofFile)} className="w-full bg-slate-900 text-white font-extrabold py-4 rounded-3xl mt-2 transition-all hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-slate-200 flex items-center justify-center gap-2">
//                   {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Pay Now <ArrowRight className="w-4 h-4" /></>}
//                 </button>
//               </form>
//             </div>
//           </div>
//         </div>
//       )}

//       {instModal && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
//           <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200 shadow-2xl">
//             <div className="p-6">
//               <div className="flex items-center justify-between mb-6">
//                 <h3 className="text-xl font-extrabold text-slate-900">Request Installment</h3>
//                 <button onClick={() => setInstModal(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-all"><X className="w-5 h-5" /></button>
//               </div>
//               <form onSubmit={handleInstRequest} className="space-y-4">
//                 <div>
//                   <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Number of Payments</label>
//                   <select value={instCount} onChange={(e) => {
//                     const cnt = Number(e.target.value);
//                     setInstCount(cnt);
//                     setInstDates(Array(cnt).fill(''));
//                   }} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-green-500/20">
//                     <option value={2}>2 Installments</option>
//                     <option value={3}>3 Installments</option>
//                     <option value={4}>4 Installments</option>
//                   </select>
//                   <p className="text-[10px] text-slate-400 mt-1.5 ml-1">Total to split: <span className="text-slate-900 font-bold">{fmt(bal)}</span></p>
//                 </div>
                
//                 <div className="space-y-3">
//                   <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Select Due Dates</label>
//                   {Array.from({ length: instCount }).map((_, i) => (
//                     <div key={i} className="flex items-center gap-3">
//                       <span className="text-xs font-bold text-slate-600 w-20">Inst. {i + 1}</span>
//                       <input type="date" required value={instDates[i]} onChange={e => {
//                         const newDates = [...instDates];
//                         newDates[i] = e.target.value;
//                         setInstDates(newDates);
//                       }} className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-green-500/20" />
//                     </div>
//                   ))}
//                 </div>

//                 <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 mt-2">
//                   <p className="text-[11px] text-amber-700 font-medium">Your request will be sent to the school bursar for approval.</p>
//                 </div>

//                 <button type="submit" disabled={submitting} className="w-full bg-slate-900 text-white font-extrabold py-4 rounded-3xl mt-2 transition-all hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-slate-200 flex items-center justify-center gap-2">
//                   {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Submit Request <ArrowRight className="w-4 h-4" /></>}
//                 </button>
//               </form>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }



import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap, CreditCard, Clock, CheckCircle2,
  AlertTriangle, Phone, LogOut, Printer, ChevronDown,
  ChevronUp, BookOpen, Loader2, RefreshCw, User, Settings,
  CreditCard as CardIcon, Upload, ArrowRight, X, Smartphone, Landmark, ArrowLeft, Calendar, Plus,
  Eye, EyeOff
} from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { fmt, amountInWords } from '../../utils/format';

function ProgressRing({ pct, size = 72, stroke = 7 }) {
  const radius = (size / 2) - stroke;
  const circum = 2 * Math.PI * radius;
  const offset = circum - (pct / 100) * circum;
  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={radius} stroke="currentColor" strokeWidth={stroke} fill="transparent" className="text-gray-100" />
      <circle cx={size / 2} cy={size / 2} r={radius} stroke="currentColor" strokeWidth={stroke} fill="transparent"
        strokeDasharray={circum} strokeDashoffset={offset} strokeLinecap="round" className="text-green-600 transition-all duration-1000" />
    </svg>
  );
}

function PaymentCard({ p, idx }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden transition-all shadow-sm">
      <div className="p-3.5 flex items-center justify-between cursor-pointer" onClick={() => setOpen(!open)}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${p.receipt_no ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
            {p.receipt_no ? <CheckCircle2 className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
          </div>
          <div>
            <p className="text-xs font-extrabold text-gray-900 leading-tight">
              {p.receipt_no ? `Receipt #${p.receipt_no}` : 'Pending Approval'}
            </p>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{p.payment_date}</p>
          </div>
        </div>
        <div className="text-right flex items-center gap-3">
          <div>
            <p className="text-xs font-extrabold text-gray-900 leading-tight">{fmt(p.amount)}</p>
            <p className={`text-[10px] font-bold uppercase tracking-wider ${p.receipt_no ? 'text-green-600' : 'text-amber-600'}`}>{p.payment_method}</p>
          </div>
          {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </div>
      {open && (
        <div className="px-3.5 pb-3.5 pt-1 border-t border-gray-50 bg-gray-50/30">
          <div className="grid grid-cols-2 gap-y-3 gap-x-4 py-2">
            <div><p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Time</p><p className="text-[11px] font-bold text-gray-700">{p.payment_time}</p></div>
            <div><p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Collector</p><p className="text-[11px] font-bold text-gray-700">{p.cashier_name || 'System (Parent Portal)'}</p></div>
            <div className="col-span-2"><p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Amount in Words</p><p className="text-[10px] italic font-medium text-gray-600 leading-tight">{amountInWords(p.amount)}</p></div>
          </div>
          {p.receipt_no && (
            <button className="w-full mt-2 bg-white border border-gray-200 text-gray-700 font-bold py-2 rounded-xl text-[10px] flex items-center justify-center gap-2 hover:bg-gray-50 transition-all">
              <Printer className="w-3.5 h-3.5" /> Re-print Receipt
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function ParentPortal() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [selected, setSelected] = useState(null);
  const [studentData, setStudentData] = useState(null);
  const [activeTab, setActiveTab] = useState('today');
  const [loading, setLoading] = useState(true);
  const [cardLoading, setCardLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [payModal, setPayModal] = useState(false);
  const [payMethod, setPayMethod] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [proofFile, setProofFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Installment Plan State
  const [instModal, setInstModal] = useState(false);
  const [instCount, setInstCount] = useState(2);
  const [instDates, setInstDates] = useState(['', '']);

  // Change Password State
  const [changePwModal, setChangePwModal] = useState(false);
  const [pwData, setPwData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [pwSubmitting, setPwSubmitting] = useState(false);
  
  // Password visibility state
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Load all students (a parent might have multiple children)
  const loadStudents = async () => {
    try {
      const res = await api.get('/students?my_children=true');
      setStudents(res.data || []);
      // Auto-select first child
      if ((res.data || []).length > 0 && !selected) {
        setSelected(res.data[0]);
      }
    } catch { }
    finally { setLoading(false); }
  };

  useEffect(() => { loadStudents(); }, []);

  useEffect(() => {
    if (!selected) { setStudentData(null); return; }
    setCardLoading(true);
    api.get(`/students/${selected.id}`)
      .then(r => setStudentData(r.data))
      .finally(() => setCardLoading(false));
  }, [selected?.id]);

  const refresh = async () => {
    setRefreshing(true);
    if (selected) {
      try {
        const r = await api.get(`/students/${selected.id}`);
        setStudentData(r.data);
      } catch { }
    }
    setRefreshing(false);
  };

  const handlePay = async (e) => {
    e.preventDefault();
    if (!payAmount || Number(payAmount) <= 0) return alert('Enter a valid amount');
    if (payMethod === 'Bank' && !proofFile) return alert('Please upload proof of payment for bank transfers');

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('student_id', selected.id);
      formData.append('amount', payAmount);
      formData.append('payment_method', payMethod);
      if (proofFile) formData.append('proof', proofFile);

      await api.post('/payments/parent-submit', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      alert(payMethod === 'Bank' ? 'Payment submitted! It will appear after bursar approval.' : 'Payment successful!');
      setPayModal(false);
      setPayAmount('');
      setPayMethod('');
      setProofFile(null);
      refresh();
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleInstRequest = async (e) => {
    e.preventDefault();
    if (!studentData?.invoice) return;
    
    const bal = Number(studentData.summary.balance);
    const amountPerInst = Math.floor(bal / instCount);
    
    const installments = Array.from({ length: instCount }).map((_, i) => ({
      amount: i === instCount - 1 ? bal - (amountPerInst * (instCount - 1)) : amountPerInst,
      due_date: instDates[i]
    }));

    if (installments.some(inst => !inst.due_date)) {
      return alert('Please select all due dates');
    }

    setSubmitting(true);
    try {
      await api.post('/contracts/request', {
        invoice_id: studentData.invoice.id,
        installments
      });
      alert('Installment plan requested successfully! It will be active once approved by the school.');
      setInstModal(false);
      refresh();
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Change Password Handler
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');

    // Validate
    if (!pwData.current_password || !pwData.new_password || !pwData.confirm_password) {
      setPwError('All fields are required');
      return;
    }

    if (pwData.new_password.length < 8) {
      setPwError('New password must be at least 8 characters');
      return;
    }

    if (pwData.new_password !== pwData.confirm_password) {
      setPwError('Passwords do not match');
      return;
    }

    setPwSubmitting(true);
    try {
      await api.put('/users/change-password', {
        current_password: pwData.current_password,
        new_password: pwData.new_password
      });
      
      setPwSuccess('Password changed successfully!');
      setPwData({ current_password: '', new_password: '', confirm_password: '' });
      
      setTimeout(() => {
        setChangePwModal(false);
        setPwSuccess('');
      }, 2000);
    } catch (err) {
      setPwError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setPwSubmitting(false);
    }
  };

  const s = studentData?.student;
  const sum = studentData?.summary;
  const fs = studentData?.feeStructure;
  const pmts = studentData?.payments || [];
  const fee = Number(sum?.fee || 0);
  const paid = Number(sum?.paid || 0);
  const bal = Number(sum?.balance || 0);
  const pct = fee ? Math.round((paid / fee) * 100) : 0;
  const status = !fee ? null : paid >= fee ? 'cleared' : paid > 0 ? 'partial' : 'unpaid';
  const totalFs = fs ? Number(fs.tuition || 0) + Number(fs.activity || 0) + Number(fs.transport || 0) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 pb-20">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-20 shadow-sm">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-green-700 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-gray-900 leading-tight">{user?.school_name || 'Smart Bursar'}</p>
              <p className="text-[10px] text-gray-400">Parent Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={refresh} disabled={refreshing} className="p-1.5 text-gray-400 hover:text-green-700">
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button onClick={() => setActiveTab('settings')} className={`p-1.5 hover:text-green-700 ${activeTab === 'settings' ? 'text-green-700' : 'text-gray-400'}`}>
              <Settings className="w-4 h-4" />
            </button>
            <button onClick={() => { logout(); navigate('/login'); }}
              className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-red-600 px-2 py-1.5 rounded-lg hover:bg-red-50 transition-colors">
              <LogOut className="w-3.5 h-3.5" /> Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {students.length > 1 && (
          <div>
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Select Child</p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {students.map(st => (
                <button key={st.id} onClick={() => setSelected(st)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold border whitespace-nowrap transition-all text-left
                    ${selected?.id === st.id ? 'bg-green-700 text-white border-green-700 shadow-sm' : 'bg-white text-gray-600 border-gray-200 hover:border-green-400'}`}>
                  <GraduationCap className="w-4 h-4 shrink-0" />
                  <div>
                    <div>{st.full_name.split(' ')[0]} <span className="opacity-75 font-normal">· {st.class}</span></div>
                    {st.school_name && <div className={`text-[10px] mt-0.5 leading-none font-medium ${selected?.id === st.id ? 'text-green-200' : 'text-gray-400'}`}>{st.school_name}</div>}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {loading || cardLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <Loader2 className="w-8 h-8 text-green-600 animate-spin mx-auto" />
              <p className="text-xs text-gray-400 mt-2">Loading your child's account…</p>
            </div>
          </div>
        ) : !selected || !studentData ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
            <User className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm text-gray-500">No student records linked to this account.</p>
            <p className="text-xs text-gray-400 mt-1">Contact the bursar's office.</p>
          </div>
        ) : (
          <>
            {activeTab === 'today' && (
              <>
                <div className="bg-gradient-to-br from-green-800 to-green-700 rounded-3xl p-5 text-white shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
                  <div className="relative">
                    <p className="text-[10px] text-green-300 uppercase tracking-widest font-bold">Student Profile</p>
                    <div className="flex items-start gap-4 mt-3">
                      <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-xl font-extrabold shrink-0">
                        {s?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-base font-extrabold leading-tight">{s?.full_name}</p>
                        <p className="text-xs text-green-300 mt-0.5">{s?.admission_no}</p>
                        <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-[11px] text-green-200">
                          <span className="flex items-center gap-1"><GraduationCap className="w-3 h-3" /> Class {s?.class} {s?.stream}</span>
                          <span className="flex items-center gap-1"><User className="w-3 h-3" /> {s?.guardian_name}</span>
                          <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {s?.guardian_tel}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {sum ? (
                  <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Term Fee Status</p>
                        <div className="mt-3 space-y-2">
                          {[
                            { label: 'Total Fee', value: fmt(fee), color: 'text-gray-900' },
                            { label: 'Paid', value: fmt(paid), color: 'text-emerald-700' },
                            { label: 'Balance', value: fmt(bal), color: bal > 0 ? 'text-red-600' : 'text-emerald-600' },
                          ].map(r => (
                            <div key={r.label} className="flex justify-between items-center">
                              <span className="text-xs text-gray-500">{r.label}</span>
                              <span className={`text-sm font-extrabold ${r.color}`}>{r.value}</span>
                            </div>
                          ))}
                        </div>
                        <div className="mt-3">
                          <div className="w-full bg-gray-100 rounded-full h-2.5">
                            <div className={`h-2.5 rounded-full transition-all duration-700 ${pct === 100 ? 'bg-emerald-500' : pct > 50 ? 'bg-green-500' : 'bg-amber-400'}`}
                              style={{ width: `${pct}%` }} />
                          </div>
                          <p className="text-[10px] text-gray-400 mt-1">{pct}% of term fee paid</p>
                        </div>
                      </div>
                      <div className="relative shrink-0">
                        <ProgressRing pct={pct} size={80} stroke={8} />
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-base font-extrabold text-gray-900">{pct}%</span>
                        </div>
                      </div>
                    </div>

                    <div className={`mt-4 flex items-center gap-2 rounded-2xl p-3
                      ${status === 'cleared' ? 'bg-emerald-50 border border-emerald-200'
                        : status === 'partial' ? 'bg-blue-50 border border-blue-200'
                          : 'bg-red-50 border border-red-200'}`}>
                      {status === 'cleared'
                        ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        : <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />}
                      <div>
                        {status === 'cleared'
                          ? <p className="text-xs font-bold text-emerald-800">Fully paid — thank you! ✓</p>
                          : status === 'partial'
                            ? <p className="text-xs font-bold text-blue-800">Partial payment — {fmt(bal)} remaining</p>
                            : <p className="text-xs font-bold text-red-800">No payment recorded yet this term</p>}
                        {bal > 0 && (
                          <div className="flex items-center gap-2 mt-2.5">
                            {(!studentData?.contracts || studentData.contracts.length === 0 ||
                              studentData.contracts[0]?.status === 'rejected' ||
                              studentData.contracts[0]?.status === 'completed') && (
                              <button onClick={() => { setPayAmount(bal); setPayModal(true); }}
                                className="bg-slate-900 text-white px-5 py-2 rounded-xl text-[11px] font-extrabold shadow-lg shadow-slate-200 flex items-center gap-2 hover:bg-slate-800 transition-all">
                                <CardIcon className="w-3.5 h-3.5" /> Pay Now
                              </button>
                            )}
                            {studentData?.contracts && studentData.contracts.length === 0 && (
                              <button onClick={() => { setInstModal(true); setInstCount(2); setInstDates(['', '']); }}
                                className="bg-white border border-gray-200 text-gray-700 px-3 py-2 rounded-xl text-[11px] font-extrabold flex items-center gap-2 hover:bg-gray-50 transition-all">
                                <Calendar className="w-3.5 h-3.5" /> Installments
                              </button>
                            )}
                            {studentData?.contracts?.[0]?.status === 'pending' && (
                              <p className="text-[10px] text-amber-700 font-bold flex items-center gap-1">
                                <Clock className="w-3 h-3" /> Installment plan awaiting school approval
                              </p>
                            )}
                            {studentData?.contracts?.[0]?.status === 'active' && (
                              <p className="text-[10px] text-green-700 font-bold flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" /> Use Pay buttons below per installment
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-center">
                    <p className="text-xs font-bold text-amber-800">No invoice generated yet for this term.</p>
                    <p className="text-xs text-amber-600 mt-0.5">Please visit or call the school bursar.</p>
                  </div>
                )}

                {fs && (
                  <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-5 py-3 border-b border-gray-100">
                      <p className="text-xs font-bold text-gray-900">Fee Breakdown — Class {s?.class}</p>
                    </div>
                    <div className="p-5 space-y-2">
                      {[
                        { label: 'Tuition Fee', value: fs.tuition, icon: '📚' },
                        { label: 'Activity Fee', value: fs.activity, icon: '⚽' },
                        ...(fs.transport > 0 ? [{ label: 'Transport', value: fs.transport, icon: '🚌' }] : []),
                      ].map(item => (
                        <div key={item.label} className="flex items-center justify-between py-2 border-b border-dashed border-gray-100 last:border-0">
                          <span className="text-sm text-gray-600 flex items-center gap-2"><span>{item.icon}</span>{item.label}</span>
                          <span className="text-sm font-bold text-gray-900">{fmt(item.value)}</span>
                        </div>
                      ))}
                      <div className="flex items-center justify-between pt-2">
                        <span className="text-sm font-extrabold text-gray-900">Total Per Term</span>
                        <span className="text-sm font-extrabold text-green-700">{fmt(totalFs)}</span>
                      </div>
                    </div>
                  </div>
                )}

                {studentData?.contracts && studentData.contracts.length > 0 && (() => {
                  const contract = studentData.contracts[0];
                  const isActive = contract.status === 'active';
                  return (
                    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                      <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
                        <p className="text-xs font-bold text-gray-900">Installment Plan</p>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          contract.status === 'active' ? 'bg-green-100 text-green-700'
                          : contract.status === 'pending' ? 'bg-amber-100 text-amber-700'
                          : contract.status === 'completed' ? 'bg-blue-100 text-blue-700'
                          : 'bg-gray-100 text-gray-700'}`}>
                          {contract.status.toUpperCase()}
                        </span>
                      </div>

                      {contract.status === 'pending' && (
                        <div className="mx-5 mt-4 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 flex items-center gap-2">
                          <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                          <p className="text-[11px] text-amber-700 font-bold">Awaiting school approval. You'll be able to pay once approved.</p>
                        </div>
                      )}

                      <div className="p-5 space-y-3">
                        {contract.installments.map((inst, idx) => {
                          const remaining = Number(inst.amount_due) - Number(inst.paid_amount || 0);
                          const isPaid = inst.status === 'paid';
                          const isOverdue = inst.status === 'overdue';
                          return (
                            <div key={inst.id} className={`rounded-xl border p-3 ${
                              isPaid ? 'bg-emerald-50/50 border-emerald-100'
                              : isOverdue ? 'bg-red-50/50 border-red-100'
                              : 'bg-gray-50/50 border-gray-100'}`}>
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="text-xs font-bold text-gray-900">Installment {idx + 1}</p>
                                  <p className="text-[10px] font-bold text-gray-500 flex items-center gap-1 mt-0.5">
                                    <Calendar className="w-3 h-3" /> Due: {String(inst.due_date).substring(0, 10)}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="text-xs font-extrabold text-gray-900">{fmt(inst.amount_due)}</p>
                                  {Number(inst.paid_amount) > 0 && !isPaid && (
                                    <p className="text-[10px] text-blue-600 font-bold">Paid: {fmt(inst.paid_amount)} · Left: {fmt(remaining)}</p>
                                  )}
                                  <p className={`text-[10px] font-bold uppercase tracking-wider ${
                                    isPaid ? 'text-green-600' : isOverdue ? 'text-red-600' : 'text-amber-500'}`}>
                                    {isPaid ? '✓ Paid' : inst.status}
                                  </p>
                                </div>
                              </div>

                              {isActive && !isPaid && (
                                <button
                                  onClick={() => { setPayAmount(remaining); setPayModal(true); }}
                                  className={`w-full mt-3 py-2 rounded-xl text-[11px] font-extrabold flex items-center justify-center gap-2 transition-all ${
                                    isOverdue
                                      ? 'bg-red-600 text-white hover:bg-red-700 shadow-sm shadow-red-200'
                                      : 'bg-slate-900 text-white hover:bg-slate-700 shadow-sm shadow-slate-200'}`}>
                                  <CardIcon className="w-3.5 h-3.5" />
                                  {isOverdue ? 'Pay Overdue Installment' : 'Pay Installment'} — {fmt(remaining)}
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-bold text-gray-900">Payment History</p>
                    <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-bold">{pmts.length} payments</span>
                  </div>
                  {pmts.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-6 text-center">
                      <CreditCard className="w-6 h-6 text-gray-300 mx-auto mb-2" />
                      <p className="text-xs text-gray-400 font-semibold">No payments recorded this term</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {pmts.map((p, i) => <PaymentCard key={p.receipt_no} p={p} idx={i} />)}
                    </div>
                  )}
                </div>

                <div className="bg-green-800 rounded-3xl p-5 text-white">
                  <p className="text-xs font-bold mb-1">Need Help?</p>
                  <p className="text-[10px] text-green-300 mb-3">Contact the bursar's office for any fee queries.</p>
                  <div className="space-y-2 text-xs">
                    {user?.school_tel && (
                      <a href={`tel:${user.school_tel}`} className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2.5 hover:bg-white/20 transition-colors">
                        <Phone className="w-4 h-4 text-green-300 shrink-0" /> {user.school_tel}
                      </a>
                    )}
                    <div className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2.5 text-green-200">
                      <Clock className="w-4 h-4 text-green-300 shrink-0" /> Mon–Fri, 7:30am – 4:30pm
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'history' && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-gray-900">Payment History</h2>
                {pmts.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-6 text-center">
                    <CreditCard className="w-6 h-6 text-gray-300 mx-auto mb-2" />
                    <p className="text-xs text-gray-400 font-semibold">No payments recorded this term</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {pmts.map((p, i) => <PaymentCard key={p.receipt_no || p.id} p={p} idx={i} />)}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'profile' && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-gray-900">My Profile</h2>
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 text-center">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <User className="w-8 h-8 text-green-700" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">{user?.name}</h3>
                  <p className="text-sm text-gray-500">{user?.email}</p>
                  <div className="mt-6 flex justify-center gap-4">
                    <div className="bg-gray-50 rounded-2xl px-4 py-3 min-w-[120px]">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wide">Children Enrolled</p>
                      <p className="text-2xl font-extrabold text-gray-900 mt-1">{students.length}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <button onClick={() => setActiveTab('today')} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                    <ArrowLeft className="w-5 h-5 text-gray-600" />
                  </button>
                  <h2 className="text-lg font-extrabold text-gray-900">Settings</h2>
                </div>
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
                  <p className="text-xs font-bold text-gray-600 mb-4 uppercase tracking-wider">Preferences</p>
                  <label className="flex items-center gap-3 bg-gray-50 border border-gray-100 rounded-2xl p-4 cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-5 h-5 accent-green-600" />
                    <div>
                      <p className="text-sm font-bold text-gray-900">Email Receipts</p>
                      <p className="text-xs text-gray-500">Receive payment receipts via email</p>
                    </div>
                  </label>
                  
                  {/* Change Password Button */}
                  <button 
                    onClick={() => setChangePwModal(true)} 
                    className="w-full mt-6 bg-gray-100 text-gray-700 font-bold py-3 rounded-2xl text-sm hover:bg-gray-200 transition-all"
                  >
                    Change Password
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-20 shadow-lg lg:hidden">
        <div className="max-w-lg mx-auto flex">
          <button onClick={() => setActiveTab('today')} className={`flex-1 flex flex-col items-center py-2.5 gap-0.5 ${activeTab === 'today' ? 'text-green-700' : 'text-gray-400'}`}>
            <BookOpen className="w-5 h-5" />
            <span className="text-[10px] font-bold">Today</span>
          </button>
          <button onClick={() => setActiveTab('history')} className={`flex-1 flex flex-col items-center py-2.5 gap-0.5 ${activeTab === 'history' ? 'text-green-700' : 'text-gray-400'}`}>
            <Clock className="w-5 h-5" />
            <span className="text-[10px] font-bold">History</span>
          </button>
          <button onClick={() => setActiveTab('profile')} className={`flex-1 flex flex-col items-center py-2.5 gap-0.5 ${activeTab === 'profile' ? 'text-green-700' : 'text-gray-400'}`}>
            <User className="w-5 h-5" />
            <span className="text-[10px] font-bold">Profile</span>
          </button>
        </div>
      </footer>

      {/* Pay Modal */}
      {payModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200 shadow-2xl">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-extrabold text-slate-900">Make Payment</h3>
                <button onClick={() => setPayModal(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-all"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handlePay} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Amount to Pay (RWF)</label>
                  <input type="number" required value={payAmount} onChange={e => setPayAmount(e.target.value)} max={bal} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-green-500/20" placeholder="Enter amount..." />
                  <p className="text-[10px] text-slate-400 mt-1.5 ml-1">Remaining Balance: <span className="text-slate-900 font-bold">{fmt(bal)}</span></p>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Payment Method</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button type="button" onClick={() => setPayMethod('MoMo')} className={`flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all ${payMethod === 'MoMo' ? 'border-amber-500 bg-amber-50' : 'border-slate-100 bg-slate-50'}`}>
                      <Smartphone className={`w-5 h-5 ${payMethod === 'MoMo' ? 'text-amber-600' : 'text-slate-400'}`} />
                      <span className={`text-[10px] font-bold ${payMethod === 'MoMo' ? 'text-amber-700' : 'text-slate-500'}`}>Mobile Money</span>
                    </button>
                    <button type="button" onClick={() => setPayMethod('Bank')} className={`flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all ${payMethod === 'Bank' ? 'border-blue-500 bg-blue-50' : 'border-slate-100 bg-slate-50'}`}>
                      <Landmark className={`w-5 h-5 ${payMethod === 'Bank' ? 'text-blue-600' : 'text-slate-400'}`} />
                      <span className={`text-[10px] font-bold ${payMethod === 'Bank' ? 'text-blue-700' : 'text-slate-500'}`}>Bank Transfer</span>
                    </button>
                  </div>
                </div>
                {payMethod === 'MoMo' && (
                  <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 animate-in slide-in-from-top-2 duration-200">
                    <p className="text-[11px] text-amber-700 font-medium">A push notification will be sent to confirm the transaction.</p>
                  </div>
                )}
                {payMethod === 'Bank' && (
                  <div className="space-y-3 animate-in slide-in-from-top-2 duration-200">
                    <div className="bg-blue-50 border border-blue-100 rounded-2xl p-3">
                      <p className="text-[10px] text-blue-700 font-bold uppercase tracking-wider mb-1">Bank Details</p>
                      <p className="text-[11px] text-blue-900 font-bold">Kenza Int. - BK: 000987-6543-21</p>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Upload Proof (Photo/PDF)</label>
                      <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-slate-200 rounded-2xl hover:bg-slate-50 transition-all cursor-pointer">
                        {proofFile ? (
                          <div className="flex items-center gap-2 text-green-600 text-xs font-bold">
                            <CheckCircle2 className="w-4 h-4" /> {proofFile.name}
                          </div>
                        ) : (
                          <>
                            <Upload className="w-6 h-6 text-slate-300 mb-1" />
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Select File</span>
                          </>
                        )}
                        <input type="file" className="hidden" accept="image/*,application/pdf" onChange={e => setProofFile(e.target.files[0])} />
                      </label>
                    </div>
                  </div>
                )}
                <button type="submit" disabled={submitting || !payMethod || (payMethod === 'Bank' && !proofFile)} className="w-full bg-slate-900 text-white font-extrabold py-4 rounded-3xl mt-2 transition-all hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-slate-200 flex items-center justify-center gap-2">
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Pay Now <ArrowRight className="w-4 h-4" /></>}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Installment Modal */}
      {instModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200 shadow-2xl">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-extrabold text-slate-900">Request Installment</h3>
                <button onClick={() => setInstModal(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-all"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleInstRequest} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Number of Payments</label>
                  <select value={instCount} onChange={(e) => {
                    const cnt = Number(e.target.value);
                    setInstCount(cnt);
                    setInstDates(Array(cnt).fill(''));
                  }} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-green-500/20">
                    <option value={2}>2 Installments</option>
                    <option value={3}>3 Installments</option>
                    <option value={4}>4 Installments</option>
                  </select>
                  <p className="text-[10px] text-slate-400 mt-1.5 ml-1">Total to split: <span className="text-slate-900 font-bold">{fmt(bal)}</span></p>
                </div>
                
                <div className="space-y-3">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Select Due Dates</label>
                  {Array.from({ length: instCount }).map((_, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-xs font-bold text-slate-600 w-20">Inst. {i + 1}</span>
                      <input type="date" required value={instDates[i]} onChange={e => {
                        const newDates = [...instDates];
                        newDates[i] = e.target.value;
                        setInstDates(newDates);
                      }} className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-green-500/20" />
                    </div>
                  ))}
                </div>

                <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 mt-2">
                  <p className="text-[11px] text-amber-700 font-medium">Your request will be sent to the school bursar for approval.</p>
                </div>

                <button type="submit" disabled={submitting} className="w-full bg-slate-900 text-white font-extrabold py-4 rounded-3xl mt-2 transition-all hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-slate-200 flex items-center justify-center gap-2">
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Submit Request <ArrowRight className="w-4 h-4" /></>}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Change Password Modal with Visibility Toggle */}
      {changePwModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200 shadow-2xl">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900">Change Password</h3>
                  <p className="text-xs text-gray-400 mt-1">Enter your current and new password</p>
                </div>
                <button 
                  onClick={() => {
                    setChangePwModal(false);
                    setPwError('');
                    setPwSuccess('');
                    setPwData({ current_password: '', new_password: '', confirm_password: '' });
                    setShowCurrentPassword(false);
                    setShowNewPassword(false);
                    setShowConfirmPassword(false);
                  }} 
                  className="p-2 hover:bg-slate-100 rounded-xl transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-4">
                {pwError && (
                  <div className="bg-red-50 border border-red-200 rounded-2xl p-3 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                    <p className="text-xs text-red-700">{pwError}</p>
                  </div>
                )}
                {pwSuccess && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <p className="text-xs text-emerald-700">{pwSuccess}</p>
                  </div>
                )}

                {/* Current Password with visibility toggle */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? 'text' : 'password'}
                      required
                      value={pwData.current_password}
                      onChange={(e) => setPwData({ ...pwData, current_password: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-green-500/20 pr-12"
                      placeholder="Enter current password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* New Password with visibility toggle */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      required
                      value={pwData.new_password}
                      onChange={(e) => setPwData({ ...pwData, new_password: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-green-500/20 pr-12"
                      placeholder="Enter new password (min 8 chars)"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {/* Password strength indicator */}
                  {pwData.new_password.length > 0 && (
                    <div className="mt-1.5">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all ${
                              pwData.new_password.length < 8 ? 'bg-red-400 w-1/3' :
                              pwData.new_password.length < 10 ? 'bg-yellow-400 w-2/3' :
                              'bg-green-500 w-full'
                            }`}
                          />
                        </div>
                        <span className={`text-[9px] font-bold ${
                          pwData.new_password.length < 8 ? 'text-red-500' :
                          pwData.new_password.length < 10 ? 'text-yellow-500' :
                          'text-green-500'
                        }`}>
                          {pwData.new_password.length < 8 ? 'Weak' :
                           pwData.new_password.length < 10 ? 'Medium' :
                           'Strong'}
                        </span>
                      </div>
                      <p className="text-[9px] text-gray-400 mt-0.5">
                        {pwData.new_password.length}/8+ characters
                      </p>
                    </div>
                  )}
                </div>

                {/* Confirm Password with visibility toggle */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={pwData.confirm_password}
                      onChange={(e) => setPwData({ ...pwData, confirm_password: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-green-500/20 pr-12"
                      placeholder="Confirm new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {/* Show password match indicator */}
                  {pwData.confirm_password.length > 0 && pwData.new_password.length > 0 && (
                    <div className="mt-1.5 flex items-center gap-2">
                      {pwData.new_password === pwData.confirm_password ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                          <span className="text-[9px] text-green-600 font-medium">Passwords match</span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                          <span className="text-[9px] text-red-500 font-medium">Passwords do not match</span>
                        </>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex gap-3 mt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setChangePwModal(false);
                      setPwError('');
                      setPwSuccess('');
                      setPwData({ current_password: '', new_password: '', confirm_password: '' });
                      setShowCurrentPassword(false);
                      setShowNewPassword(false);
                      setShowConfirmPassword(false);
                    }}
                    className="flex-1 bg-gray-100 text-gray-700 font-bold py-3 rounded-2xl text-sm hover:bg-gray-200 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={pwSubmitting}
                    className="flex-1 bg-green-700 text-white font-extrabold py-3 rounded-2xl text-sm hover:bg-green-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {pwSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Update Password'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}