import { NextRequest, NextResponse } from 'next/server';
import { adminClient } from '@/lib/admin';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!adminClient) return NextResponse.json({ error: 'Supabase not configured' }, { status: 503 });
  const body = await req.json();
  const { data, error } = await adminClient
    .from('days')
    .update(body)
    .eq('id', params.id)
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}
