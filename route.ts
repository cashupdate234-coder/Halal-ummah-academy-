import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { checkCredentials } from '@/lib/admin-auth';

export async function POST(request: Request) {
  const { id, email, password } = (await request.json()) as { id?: string; email?: string; password?: string };
  if (!checkCredentials(String(email ?? ''), String(password ?? ''))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.SUPABASE_SERVICE_ROLE_KEY as string
  );
  const { error } = await admin.from('merchant_submissions').delete().eq('id', id);
  if (error) return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
