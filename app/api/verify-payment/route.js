import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { supabaseAdmin } from '@/lib/supabase';

const razorpay = new Razorpay({
  key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

export async function POST(request) {
  try {
    const { amount, patientId, service, insurance } = await request.json();

    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: 'INR',
      receipt: `receipt_${patientId.slice(0, 8)}`,
    });

    await supabaseAdmin.from('services').insert({
      patient_id: patientId,
      service_type: service,
      amount,
      razorpay_order_id: order.id,
      insurance_claim: insurance ? true : false,
      insurance_provider: insurance?.provider,
      insurance_policy_no: insurance?.policyNo,
      insurance_tpa: insurance?.tpa,
    });

    return NextResponse.json(order);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
