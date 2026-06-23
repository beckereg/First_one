import { useState, useEffect } from 'react';
import api from '../api/client'; // Your custom fetch-based API client

export default function PaymentApprovals() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [error, setError] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchPendingPayments();
  }, []);

  const fetchPendingPayments = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Using your custom API client
      const response = await api.get('/payments/pending');
      console.log('📥 Response:', response);
      
      // Your API client returns the data directly (not wrapped in .data)
      if (response && response.data) {
        setPayments(response.data);
      } else if (response && response.success) {
        setPayments(response.data || []);
      } else {
        setPayments([]);
      }
    } catch (error) {
      console.error('Error fetching payments:', error);
      setError(error.message || 'Failed to fetch pending payments');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    if (!window.confirm('Are you sure you want to approve this payment?')) return;
    
    try {
      setProcessingId(id);
      await api.post(`/payments/${id}/approve`);
      alert('✅ Payment approved successfully!');
      await fetchPendingPayments();
    } catch (error) {
      console.error('Approval error:', error);
      alert(error.message || 'Failed to approve payment');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id) => {
    const reason = window.prompt('Enter rejection reason:');
    if (reason === null) return;
    
    try {
      setProcessingId(id);
      await api.post(`/payments/${id}/reject`, { reason });
      alert('❌ Payment rejected');
      await fetchPendingPayments();
    } catch (error) {
      console.error('Rejection error:', error);
      alert(error.message || 'Failed to reject payment');
    } finally {
      setProcessingId(null);
    }
  };

  const getImageUrl = (proofUrl) => {
    if (!proofUrl) return null;
    if (proofUrl.startsWith('http')) return proofUrl;
    return `http://localhost:5002${proofUrl}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading pending payments...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600 font-bold">Error: {error}</p>
          <button 
            onClick={fetchPendingPayments}
            className="mt-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Pending Payment Approvals</h1>
        <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-semibold">
          {payments.length} pending
        </span>
      </div>

      {payments.length === 0 ? (
        <div className="bg-gray-50 rounded-lg p-12 text-center">
          <div className="text-6xl mb-4">✅</div>
          <p className="text-gray-500 text-lg">No pending payments to approve</p>
          <p className="text-gray-400 text-sm">All payments have been processed</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {payments.map((payment) => (
            <div 
              key={payment.id} 
              className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow"
            >
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-3 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-gray-900">{payment.student_name || 'Unknown Student'}</h3>
                    <p className="text-sm text-gray-600">Admission: {payment.admission_no || 'N/A'}</p>
                  </div>
                  <span className="bg-yellow-100 text-yellow-800 text-xs px-3 py-1 rounded-full font-semibold">
                    Pending
                  </span>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <p className="text-gray-500 text-xs uppercase font-semibold">Amount</p>
                    <p className="font-bold text-lg text-gray-900">
                      RWF {Number(payment.amount || 0).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs uppercase font-semibold">Method</p>
                    <p className="font-medium text-gray-700">{payment.payment_method || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs uppercase font-semibold">Date</p>
                    <p className="font-medium text-gray-700">{payment.payment_date || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs uppercase font-semibold">Class</p>
                    <p className="font-medium text-gray-700">{payment.class_name || 'N/A'}</p>
                  </div>
                </div>

                {payment.proof_url && (
                  <div className="mt-2">
                    <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Proof of Payment</p>
                    <div 
                      className="relative cursor-pointer rounded-lg overflow-hidden border border-gray-200"
                      onClick={() => setSelectedPayment(payment)}
                    >
                      <img 
                        src={getImageUrl(payment.proof_url)}
                        alt="Payment Proof"
                        className="w-full h-40 object-cover hover:opacity-90 transition-opacity"
                        onError={(e) => {
                          console.error('Image load error:', payment.proof_url);
                          e.target.onerror = null;
                          e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 200"%3E%3Crect width="400" height="200" fill="%23f3f4f6"/%3E%3Ctext x="200" y="100" font-family="Arial" font-size="16" fill="%239ca3af" text-anchor="middle"%3EImage Not Found%3C/text%3E%3C/svg%3E';
                        }}
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-10 transition-all flex items-center justify-center">
                        <span className="text-white bg-black bg-opacity-50 px-3 py-1 rounded-full text-xs opacity-0 hover:opacity-100 transition-opacity">
                          Click to view full image
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {payment.reference && (
                  <div className="text-sm">
                    <p className="text-gray-500 text-xs uppercase font-semibold">Reference</p>
                    <p className="text-gray-700">{payment.reference}</p>
                  </div>
                )}

                {payment.notes && (
                  <div className="text-sm">
                    <p className="text-gray-500 text-xs uppercase font-semibold">Notes</p>
                    <p className="text-gray-700">{payment.notes}</p>
                  </div>
                )}

                <div className="flex gap-3 mt-4 pt-3 border-t border-gray-200">
                  <button
                    onClick={() => handleApprove(payment.id)}
                    disabled={processingId === payment.id}
                    className="flex-1 bg-green-600 text-white py-2.5 rounded-lg text-sm font-bold hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {processingId === payment.id ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                        Processing...
                      </span>
                    ) : (
                      '✅ Approve'
                    )}
                  </button>
                  <button
                    onClick={() => handleReject(payment.id)}
                    disabled={processingId === payment.id}
                    className="flex-1 bg-red-600 text-white py-2.5 rounded-lg text-sm font-bold hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    ❌ Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedPayment && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedPayment(null)}
        >
          <div 
            className="bg-white rounded-xl max-w-2xl max-h-[90vh] overflow-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">Payment Proof</h3>
              <button 
                onClick={() => setSelectedPayment(null)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ✕
              </button>
            </div>
            <img 
              src={getImageUrl(selectedPayment.proof_url)}
              alt="Full Payment Proof"
              className="max-w-full h-auto rounded-lg"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"%3E%3Crect width="800" height="600" fill="%23f3f4f6"/%3E%3Ctext x="400" y="300" font-family="Arial" font-size="24" fill="%239ca3af" text-anchor="middle"%3EImage Not Found%3C/text%3E%3C/svg%3E';
              }}
            />
            <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Student:</span>
                <span className="ml-2 font-medium">{selectedPayment.student_name}</span>
              </div>
              <div>
                <span className="text-gray-500">Amount:</span>
                <span className="ml-2 font-medium">RWF {Number(selectedPayment.amount).toLocaleString()}</span>
              </div>
              <div>
                <span className="text-gray-500">Method:</span>
                <span className="ml-2 font-medium">{selectedPayment.payment_method}</span>
              </div>
              <div>
                <span className="text-gray-500">Date:</span>
                <span className="ml-2 font-medium">{selectedPayment.payment_date}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}