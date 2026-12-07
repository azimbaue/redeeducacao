import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { supabaseKey, supabaseUrl } from "@/lib/supabase-config";
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({request});
  if (!supabaseUrl || !supabaseKey) return response;
  const db = createServerClient(supabaseUrl,supabaseKey,{cookies:{
    getAll: () => request.cookies.getAll(),
    setAll: (values) => {
      values.forEach(({name,value}) => request.cookies.set(name,value));
      response = NextResponse.next({request});
      values.forEach(({name,value,options}) => response.cookies.set(name,value,options));
    },
  }});
  await db.auth.getUser();
  return response;
}
export const config = { matcher: ["/admin/:path*"] };
