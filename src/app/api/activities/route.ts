import { NextRequest, NextResponse } from 'next/server';
import { adminClient } from '@/lib/admin';

export async function POST(req: NextRequest) {
  if (!adminClient) return NextResponse.json({ error: 'Supabase not configured' }, { status: 503 });
  const body = await req.json();
  const { day_id, time_label, description, type, position } = body;
  const { data, error } = await adminClient
    .from('activities')
    .insert({ day_id, time_label, description, type, position: position ?? 99 })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}
