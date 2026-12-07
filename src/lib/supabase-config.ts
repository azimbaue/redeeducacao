function configuredUrl(value: string | undefined) {
  const url = value?.trim();
  if (!url || !/^https?:\/\//i.test(url) || !URL.canParse(url)) return undefined;
  return url;
}

export const supabaseUrl = configuredUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
