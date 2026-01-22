import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl) {
  throw new Error('SUPABASE_URL is required. Please set it in your .env file.');
}

if (!supabaseAnonKey) {
  throw new Error('SUPABASE_ANON_KEY is required. Please set it in your .env file.');
}

if (!supabaseServiceKey) {
  throw new Error('SUPABASE_SERVICE_KEY is required. Please set it in your .env file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
