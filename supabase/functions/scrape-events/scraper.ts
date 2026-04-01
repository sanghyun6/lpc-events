// Pure parsing logic — no Deno/Supabase imports here.
// Source: Trumba JSON API at https://www.trumba.com/calendars/lpc.json
// Location and webLink fields embed HTML tags, so we use node-html-parser to strip them.
import { parse } from 'npm:node-html-parser';

// ── Trumba JSON shape ──────────────────────────────────────────────────────────

export interface TrumbaEvent {
  eventID: number;
  title: string;
  description: string;
  location?: string;
  startDateTime: string;          // "2026-04-07T15:00:00" (no TZ)
  endDateTime?: string;
  startTimeZoneOffset: string;    // "-0700"
  endTimeZoneOffset?: string;
  canceled: boolean;
  permaLinkUrl: string;
  eventImage?: { url: string; alt: string };
  customFields?: Array<{
    fieldID: number;
    label: string;
    value: string;
    type: number;
  }>;
}

// ── Output shape (matches events table) ───────────────────────────────────────

export interface ParsedEvent {
  title: string;
  description: string | null;
  category: string;
  start_date: string;
  end_date: string | null;
  location: string | null;
  url: string;
  image_url: string | null;
  scraped_at: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Strip HTML tags and return inner text. */
function stripHtml(html: string): string {
  return parse(html).text.trim();
}

/** Decode common HTML entities that appear in Trumba JSON fields. */
function decodeEntities(text: string): string {
  return text
    .replace(/&#8217;/g, '\u2019')   // right single quote
    .replace(/&#8216;/g, '\u2018')   // left single quote
    .replace(/&#8220;/g, '\u201C')   // left double quote
    .replace(/&#8221;/g, '\u201D')   // right double quote
    .replace(/&#8212;/g, '\u2014')   // em dash
    .replace(/&#8211;/g, '\u2013')   // en dash
    .replace(/&#160;/g, ' ')         // non-breaking space
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    // collapse runs of whitespace
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Convert Trumba's split datetime + offset into a proper timestamptz string.
 * e.g. "2026-04-07T15:00:00" + "-0700" → "2026-04-07T15:00:00-07:00"
 */
function toTimestamptz(dateStr: string, offset: string): string {
  const sign = offset[0];           // "+" or "-"
  const hh   = offset.slice(1, 3); // "07"
  const mm   = offset.slice(3, 5); // "00"
  return `${dateStr}${sign}${hh}:${mm}`;
}

// ── Category classifier ───────────────────────────────────────────────────────

const CATEGORY_RULES: Array<{ id: string; pattern: RegExp }> = [
  {
    id: 'academic',
    pattern: /syllabus|study|studi|tutor|workshop|lecture|stem|science|math|research|library|orientation|class|course|seminar/i,
  },
  {
    id: 'career',
    pattern: /job|career|internship|intern|resume|hiring|employer|interview|recruit|professional development/i,
  },
  {
    id: 'club',
    pattern: /club|social|meetup|organization|association|cultural|community|volunteer/i,
  },
  {
    id: 'sports',
    pattern: /sport|game|match|tournament|athlete|fitness|recreation|gym|basketball|soccer|tennis|baseball|softball|swim|track|field/i,
  },
  {
    id: 'health',
    pattern: /health|wellness|mental|counseling|counsel|medical|nutrition|therapy|stress|mindfulness|yoga/i,
  },
  {
    id: 'financial',
    pattern: /financial|aid|fafsa|scholarship|grant|money|tuition|stipend|fund|bursary/i,
  },
];

function classifyCategory(event: TrumbaEvent): string {
  // Prefer the "Event Type" custom field (fieldID 64045) — it's curated by LPC staff.
  const eventTypeField = event.customFields?.find((f) => f.fieldID === 64045);
  if (eventTypeField) {
    const value = eventTypeField.value.toLowerCase();
    if (/academic|workshop|tutor|lecture|stem|science|math|research|library/.test(value)) return 'academic';
    if (/career|job|intern|employ|recruit/.test(value))  return 'career';
    if (/club|social|org|cultural|community/.test(value)) return 'club';
    if (/sport|game|fitness|recreation|athlet/.test(value)) return 'sports';
    if (/health|wellness|mental|counsel|medical|nutrition/.test(value)) return 'health';
    if (/financial|aid|fafsa|scholarship|grant|fund/.test(value)) return 'financial';
  }

  // Fall back to keyword matching across title + description.
  const text = `${event.title} ${event.description}`;
  for (const { id, pattern } of CATEGORY_RULES) {
    if (pattern.test(text)) return id;
  }

  return 'other';
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Parse an array of raw Trumba JSON events into rows ready for Supabase upsert.
 * Cancelled events are filtered out.
 */
export function parseEvents(events: TrumbaEvent[]): ParsedEvent[] {
  const scrapedAt = new Date().toISOString();

  return events
    .filter((e) => !e.canceled)
    .map((e) => {
      const rawDesc = e.description ? decodeEntities(stripHtml(e.description)) : null;
      const rawLoc  = e.location    ? decodeEntities(stripHtml(e.location))    : null;

      return {
        title:       decodeEntities(e.title),
        description: rawDesc || null,
        category:    classifyCategory(e),
        start_date:  toTimestamptz(e.startDateTime, e.startTimeZoneOffset),
        end_date:    e.endDateTime && e.endTimeZoneOffset
                       ? toTimestamptz(e.endDateTime, e.endTimeZoneOffset)
                       : null,
        location:    rawLoc || null,
        url:         e.permaLinkUrl,
        image_url:   e.eventImage?.url ?? null,
        scraped_at:  scrapedAt,
      };
    });
}
