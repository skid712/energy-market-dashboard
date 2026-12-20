import "server-only";
import { createClient } from "@supabase/supabase-js";

// 서버 전용 Supabase 클라이언트입니다. Secret key는 RLS를 무시하고 쓸 수 있는 관리자 키라서
// 브라우저로 절대 나가면 안 됩니다. 'server-only'를 import 하면, 실수로 브라우저 코드에서
// 이 파일을 불러올 때 빌드가 실패해서 막아 줍니다.
// 변수 이름에 NEXT_PUBLIC_을 붙이지 않는 것도 같은 이유입니다.
export function createSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
