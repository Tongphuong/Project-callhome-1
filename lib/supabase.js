import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = url && anonKey ? createClient(url, anonKey) : null;

export async function insertCheckin(status) {
  if (!supabase) return { error: new Error('Supabase not configured') };
  return supabase.from('checkins').insert({ status });
}

export async function fetchLatestCheckin() {
  if (!supabase) return { data: null };
  const { data, error } = await supabase
    .from('checkins')
    .select('*')
    .order('timestamp', { ascending: false })
    .limit(1);
  return { data: data?.[0] ?? null, error };
}

export async function trackEvent(type) {
  if (!supabase) return;
  await supabase.from('events').insert({ type });
}
