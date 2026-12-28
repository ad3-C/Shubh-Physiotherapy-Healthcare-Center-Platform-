'use client';
import { useState, useEffect } from 'react';
import { supabaseClient } from '@/lib/supabase';
import { useRouter, useSearchParams } from 'next/navigation';

export default function Consent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const patientId = searchParams.get('patient');
  const [loading, setLoading] = useState(false);
  const [consent, setConsent] = useState({
    treatment_consent: false,
    research_consent: false,
    medicolegal_accepted: false,
    data_privacy_accepted: false,
    telemedicine_consent: false,
  });

  useEffect(() => {
    if (!patientId) router.push('/register');
  }, [patientId, router]);

  const medicolegalClause = `MEDICOLEGAL DECLARATION & INFORMED CONSENT

1. TREATMENT CONSENT: I consent to receive physiotherapy services from Shubh Physiotherapy Healthcare Center.

2. DATA PRIVACY: My data will be stored securely per DPDP Act 2023 & DISHA Guidelines.

3. TELEMEDICINE: I understand remote assessment limitations and consent if opted.

4. PAYMENT: I acknowledge fees and insurance reimbursement policies.

5. RESEARCH: I can opt-in/out for anonymized data use in research.

6. MEDICOLEGAL: Complete records maintained for 3 years as per regulations.

7. PRACTITIONERS: All are minimum BPT qualified and IAP registered.`;

  const handleConsent = async () => {
    if (!consent.treatment_consent || !consent.medicolegal_accepted || !consent.data_privacy_accepted) {
      alert('Mandatory consents required.');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabaseClient.from('consents').insert({
        patient_id: patientId,
        ...consent,
        ip_address: 'client_ip',
        user_agent: navigator.userAgent,
      });

      if (error) throw error;
      router.push(`/payment?patient=${patientId}`);
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 py-12">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-xl p-8">
        <h2 className="text-3xl font-bold text-center mb-2">Informed Consent</h2>
        <p className="text-center text-gray-600 mb-8">Please read carefully</p>

        <div className="bg-gray-50 border rounded-lg p-6 mb-6 max-h-96 overflow-y-auto">
          <pre className="text-sm whitespace-pre-wrap">{medicolegalClause}</pre>
        </div>

        <div className="space-y-4 mb-6">
          <label className="flex items-start gap-3 bg-red-50 border border-red-200 p-4 rounded-lg">
            <input
              type="checkbox"
              checked={consent.treatment_consent}
              onChange={(e) => setConsent({ ...consent, treatment_consent: e.target.checked })}
              className="mt-1 w-5 h-5"
            />
            <span className="text-sm"><strong>I agree to treatment consent. *</strong></span>
          </label>

          <label className="flex items-start gap-3 bg-red-50 border border-red-200 p-4 rounded-lg">
            <input
              type="checkbox"
              checked={consent.medicolegal_accepted}
              onChange={(e) => setConsent({ ...consent, medicolegal_accepted: e.target.checked })}
              className="mt-1 w-5 h-5"
            />
            <span className="text-sm"><strong>I accept medicolegal declaration. *</strong></span>
          </label>

          <label className="flex items-start gap-3 bg-red-50 border border-red-200 p-4 rounded-lg">
            <input
              type="checkbox"
              checked={consent.data_privacy_accepted}
              onChange={(e) => setConsent({ ...consent, data_privacy_accepted: e.target.checked })}
              className="mt-1 w-5 h-5"
            />
            <span className="text-sm"><strong>I accept data privacy terms. *</strong></span>
          </label>

          <label className="flex items-start gap-3 bg-blue-50 border border-blue-200 p-4 rounded-lg">
            <input
              type="checkbox"
              checked={consent.telemedicine_consent}
              onChange={(e) => setConsent({ ...consent, telemedicine_consent: e.target.checked })}
              className="mt-1 w-5 h-5"
            />
            <span className="text-sm">Telemedicine Consent (Optional)</span>
          </label>

          <label className="flex items-start gap-3 bg-green-50 border border-green-200 p-4 rounded-lg">
            <input
              type="checkbox"
              checked={consent.research_consent}
              onChange={(e) => setConsent({ ...consent, research_consent: e.target.checked })}
              className="mt-1 w-5 h-5"
            />
            <span className="text-sm">Research Consent (Optional)</span>
          </label>
        </div>

        <button
          onClick={handleConsent}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? 'Processing...' : 'Proceed to Payment →'}
        </button>
      </div>
    </div>
  );
}
