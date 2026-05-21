import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import postgres from 'postgres';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL?.trim();
const supabaseKey = process.env.SUPABASE_KEY?.trim();

if (!supabaseUrl || !supabaseKey) {
  console.error('Supabase URL or Key is missing. Please check your .env file.');
}

const supabase = createClient(supabaseUrl, supabaseKey);

const connectionString = process.env.DATABASE_URL;
const sql = postgres(connectionString);

export { sql };
export default supabase;
