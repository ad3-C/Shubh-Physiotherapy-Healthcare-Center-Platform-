import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(request) {
  try {
    const { patientId, service, paymentId, amount } = await request.json();

    const { data: patient } = await supabaseAdmin
      .from('patients')
      .select('*')
      .eq('id', patientId)
      .single();

    const message = `🔔 NEW REGISTRATION

Patient: ${patient.full_name}
Mobile: +91 ${patient.mobile}
Service: ${service}
Amount: ₹${amount}
Payment ID: ${paymentId}

- Shubh Physiotherapy Healthcare Center`;

    await fetch(`https://graph.facebook.com/v18.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: process.env.CENTER_ADMIN_MOBILE,
        type: 'text',
        text: { body: message },
      }),
    });

    await supabaseAdmin.from('notifications').insert({
      patient_id: patientId,
      type: 'whatsapp',
      message,
      status: 'sent',
      sent_at: new Date().toISOString(),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
