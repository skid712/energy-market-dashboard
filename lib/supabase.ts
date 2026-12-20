import { createClient } from "@supabase/supabase-js";

// Supabase 접속 정보는 환경변수에서 읽습니다. 코드에 직접 적지 않습니다.
// - 로컬: .env.local
// - Vercel: Project Settings > Environment Variables
// Publishable key는 브라우저에 노출돼도 되는 공개용 키입니다. 실제 보안은 RLS가 맡습니다.
export function createSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY; // 예전 방식의 anon key도 받습니다.

  if (!url || !key) return null;

  return createClient(url, key, {
    auth: { persistSession: false }, // 아직 로그인 기능이 없으므로 세션을 저장하지 않습니다.
  });
}
