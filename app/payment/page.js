'use client';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Script from 'next/script';

const SERVICE_PRICES = {
  consultation: 500,
  assessment: 800,
  treatment_session: 1000,
  tele_consultation: 400,
  long_term_plan_10: 9000,
  written_protocol: 1500,
  home_visit: 1500,
  investigation: 600,
};

export default function Payment() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const patientId = searchParams.get('patient');
  const [loading, setLoading] = useState(false);
  const [selectedService, setSelectedService] = useState('consultation');
  const [insurance, setInsurance] = useState({ has: false, provider: '', policyNo: '', tpa: '' });

  useEffect(() => {
    if (!patientId) router.push('/register');
  }, [patientId, router]);

  const handlePayment = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: SERVICE_PRICES[selectedService],
          patientId,
          service: selectedService,
          insurance: insurance.has ? insurance : null,
        }),
      });

      const order = await response.json();
      if (!response.ok) throw new Error(order.error);

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: 'INR',
        name: 'Shubh Physiotherapy Healthcare Center',
        description: `${selectedService} - Patient: ${patientId.slice(0, 8)}`,
        order_id: order.id,
        handler: async function (response) {
          const verify = await fetch('/api/verify-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              patientId,
              service: selectedService,
              amount: SERVICE_PRICES[selectedService],
            }),
          });

          if (verify.ok) {
            await fetch('/api/notify-center', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                patientId,
                service: selectedService,
                paymentId: response.razorpay_payment_id,
                amount: SERVICE_PRICES[selectedService],
              }),
            });

            alert('✓ Payment Successful!');
            router.push(`/workflow/${patientId}`);
          } else {
            throw new Error('Payment verification failed');
          }
        },
        theme: { color: '#2563eb' },
        modal: { ondismiss: () => setLoading(false) },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      alert('Error: ' + err.message);
      setLoading(false);
    }
  };

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 py-12">
        <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-xl p-8">
          <h2 className="text-3xl font-bold text-center mb-8">Payment Clearance</h2>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold mb-2">Select Service *</label>
              <select
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="w-full p-3 border rounded-lg"
              >
                {Object.entries(SERVICE_PRICES).map(([key, price]) => (
                  <option key={key} value={key}>
                    {key.replace(/_/g, ' ').toUpperCase()} - ₹{price}
                  </option>
                ))}
              </select>
            </div>

            <div className="border-t pt-6">
              <label className="flex items-center gap-3 mb-4">
                <input
                  type="checkbox"
                  checked={insurance.has}
                  onChange={(e) => setInsurance({ ...insurance, has: e.target.checked })}
                  className="w-5 h-5"
                />
                <span className="font-semibold">I have health insurance</span>
              </label>

              {insurance.has && (
                <div className="space-y-3 bg-blue-50 p-4 rounded-lg">
                  <input
                    placeholder="Insurance Provider"
                    value={insurance.provider}
                    onChange={(e) => setInsurance({ ...insurance, provider: e.target.value })}
                    className="w-full p-2 border rounded"
                  />
                  <input
                    placeholder="Policy Number"
                    value={insurance.policyNo}
                    onChange={(e) => setInsurance({ ...insurance, policyNo: e.target.value })}
                    className="w-full p-2 border rounded"
                  />
                  <input
                    placeholder="TPA Name"
                    value={insurance.tpa}
                    onChange={(e) => setInsurance({ ...insurance, tpa: e.target.value })}
                    className="w-full p-2 border rounded"
                  />
                </div>
              )}
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-green-50 p-6 rounded-lg border-2 border-blue-200">
              <div className="flex justify-between items-center text-2xl font-bold text-blue-600">
                <span>Total:</span>
                <span>₹{SERVICE_PRICES[selectedService]}</span>
              </div>
            </div>

            <button
              onClick={handlePayment}
              disabled={loading}
              className="w-full bg-green-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-green-700 disabled:bg-gray-400"
            >
              {loading ? 'Processing...' : `Pay ₹{SERVICE_PRICES[selectedService]}`}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
