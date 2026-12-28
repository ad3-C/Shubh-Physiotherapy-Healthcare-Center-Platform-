import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(request) {
  try {
    const { mobile, otp } = await request.json();

    const { data, error } = await supabaseAdmin
      .from('otp_verifications')
      .select('*')
      .eq('mobile', `+91${mobile}`)
      .eq('otp', otp)
      .gte('expires_at', new Date().toISOString())
      .single();

    if (error || !data) {
      return NextResponse.json({ error: 'Invalid OTP' }, { status: 400 });
    }

    await supabaseAdmin.from('otp_verifications').delete().eq('mobile', `+91${mobile}`);

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
