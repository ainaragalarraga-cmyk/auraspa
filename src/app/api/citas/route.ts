import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Server-side in-memory cache for appointments in mock mode
let serverMockCitas: any[] = [
  { id: 'apt-1', user_id: 'client-default', spa_id: 'spa-1', service_id: 'srv-1', employee_id: 'emp-1', date: '2026-06-09', time: '10:00', status: 'approved', created_at: '2026-06-01T12:00:00Z' },
  { id: 'apt-2', user_id: 'client-default', spa_id: 'spa-2', service_id: 'srv-4', employee_id: 'emp-3', date: '2026-06-12', time: '15:00', status: 'pending', created_at: '2026-06-02T14:30:00Z' },
];

export async function GET(request: Request) {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('citas_aura')
        .select('*')
        .order('date', { ascending: true });
        
      if (!error && data) {
        return NextResponse.json({ success: true, data });
      }
    }
    
    // Mock Mode Fallback
    return NextResponse.json({ success: true, data: serverMockCitas });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { user_id, spa_id, service_id, employee_id, date, time, price_paid, payment_method } = body;

    if (!user_id || !spa_id || !service_id || !employee_id || !date || !time) {
      return NextResponse.json({ success: false, error: 'Missing required parameters' }, { status: 400 });
    }

    const newCita = {
      id: `apt-${Math.random().toString(36).substring(7)}`,
      user_id,
      spa_id,
      service_id,
      employee_id,
      date,
      time,
      status: 'pending',
      price_paid: price_paid !== undefined ? Number(price_paid) : 0.00,
      payment_method: payment_method || 'local',
      created_at: new Date().toISOString()
    };

    if (supabase) {
      const { data, error } = await supabase
        .from('citas_aura')
        .insert([newCita])
        .select();
        
      if (!error && data && data.length > 0) {
        console.log('Successfully saved to Supabase (citas_aura):', data[0]);
        return NextResponse.json({ success: true, data: data[0] });
      } else {
        console.error('Supabase save error, falling back to mock mode:', error);
      }
    }

    // Mock Mode Server Cache
    serverMockCitas.push(newCita);
    console.log('Saved to Server Mock Cache (citas_aura):', newCita);
    return NextResponse.json({ success: true, data: newCita });

  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
