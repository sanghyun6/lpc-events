// Supabase Edge Function — scrapes LPC events from the Trumba JSON API and
// upserts them into the `events` table.
//
// NOTE: The original events.php URL is a 404. LPC now uses a Trumba calendar
// widget (webName: "lpc"). Trumba exposes a public JSON feed we can hit directly,
// no HTML parsing or headless browser required.
//
// Source:  https://www.trumba.com/calendars/lpc.json
//
// ── Cron scheduling (run daily at 6:00 AM PST = 14:00 UTC) ───────────────────
//
// Option A — Supabase Dashboard (recommended, no SQL needed):
//   Dashboard → Edge Functions → scrape-events → Schedule
//   Set cron expression: 0 14 * * *
//
// Option B — pg_cron via Supabase SQL Editor:
//   1. Enable pg_cron extension:
//        create extension if not exists pg_cron;
//   2. Grant usage to postgres role (already done by Supabase):
//        grant usage on schema cron to postgres;
//   3. Add the job:
//        select cron.schedule(
//          'scrape-lpc-events',          -- job name
//          '0 14 * * *',                 -- 14:00 UTC = 6:00 AM PST
//          $$
//            select net.http_post(
//              url    := current_setting('app.supabase_url') || '/functions/v1/scrape-events',
//              headers := jsonb_build_object(
//                'Authorization', 'Bearer ' || current_setting('app.service_role_key'),
//                'Content-Type',  'application/json'
//              ),
//              body   := '{}'::jsonb
//            );
//          $$
//        );
//   4. To remove: select cron.unschedule('scrape-lpc-events');
//
// Required env vars:
//   SUPABASE_URL     — injected automatically by Supabase runtime
//   SERVICE_ROLE_KEY — set via: supabase secrets set SERVICE_ROLE_KEY=<value>

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { parseEvents, type TrumbaEvent } from './scraper.ts';

const TRUMBA_JSON_URL = 'https://www.trumba.com/calendars/lpc.json';

Deno.serve(async (_req) => {
  // ── 1. Fetch raw event data from Trumba ──────────────────────────────────
  let raw: TrumbaEvent[];
  try {
    const res = await fetch(TRUMBA_JSON_URL);
    if (!res.ok) {
      return jsonError(`Trumba fetch failed: HTTP ${res.status}`, 502);
    }
    raw = (await res.json()) as TrumbaEvent[];
  } catch (err) {
    return jsonError(`Trumba fetch threw: ${String(err)}`, 502);
  }

  // ── 2. Parse into DB rows ─────────────────────────────────────────────────
  const events = parseEvents(raw);

  if (events.length === 0) {
    return jsonOk({ upserted: 0, message: 'No active events found.' });
  }

  // ── 3. Upsert into Supabase ───────────────────────────────────────────────
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SERVICE_ROLE_KEY')!,
  );

  const { error } = await supabase
    .from('events')
    .upsert(events, { onConflict: 'title,start_date' });

  if (error) {
    return jsonError(`Supabase upsert failed: ${error.message}`, 500);
  }

  // ── 4. Return result ──────────────────────────────────────────────────────
  return jsonOk({ upserted: events.length });
});

// ── Helpers ───────────────────────────────────────────────────────────────────

function jsonOk(body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

function jsonError(message: string, status: number): Response {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
