import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://dentaokwdxoofefcqwgd.supabase.co';
const supabaseAnonKey = 'sb_publishable_shqID569ICMv01ISO4Jsqg_Q_Zibrtv';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
