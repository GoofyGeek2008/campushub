import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (request: Request) => {
  if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed.' }, 405);

  const expectedSecret = Deno.env.get('CRON_SECRET');
  const suppliedSecret = request.headers.get('x-cron-secret');
  if (!expectedSecret || !suppliedSecret || suppliedSecret !== expectedSecret) {
    return jsonResponse({ error: 'Unauthorized.' }, 401);
  }

  const url = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !serviceKey) return jsonResponse({ error: 'Storage cleanup is not configured.' }, 500);

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: expired, error: findError } = await supabase
    .from('opportunities')
    .select('id,image_path')
    .not('image_path', 'is', null)
    .lte('ends_at', new Date().toISOString());
  if (findError) {
    console.error('Could not find expired event images:', findError.message);
    return jsonResponse({ error: 'Could not find expired event images.' }, 500);
  }
  if (!expired?.length) return jsonResponse({ removed: 0 });

  const paths = expired.map((event) => event.image_path);
  const { error: storageError } = await supabase.storage.from('event-images').remove(paths);
  if (storageError) {
    console.error('Could not remove expired event images:', storageError.message);
    return jsonResponse({ error: 'Could not remove expired event images.' }, 500);
  }

  const { error: updateError } = await supabase
    .from('opportunities')
    .update({ image_path: null })
    .in('id', expired.map((event) => event.id));
  if (updateError) {
    console.error('Could not clear expired image references:', updateError.message);
    return jsonResponse({ error: 'Images were removed but event records could not be updated.' }, 500);
  }

  return jsonResponse({ removed: paths.length });
});
