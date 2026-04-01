import type { Event } from '@/lib/supabase';

export const DUMMY_EVENTS: Event[] = [
  {
    id: '1',
    title: 'Spring 2026 Registration Workshop',
    description:
      'Join counselors for a hands-on walk-through of the registration process. Learn how to build your schedule, use the degree planner, and avoid common pitfalls. Drop-in or attend the full session.',
    category: 'academic',
    start_date: '2026-04-03T10:00:00-07:00',
    end_date: '2026-04-03T11:30:00-07:00',
    location: 'Building 1600, Room 107',
    url: 'https://www.laspositascollege.edu/studentactivities/events.php',
    image_url: null,
    scraped_at: '2026-03-30T06:00:00-07:00',
  },
  {
    id: '2',
    title: 'Tech Industry Career Fair',
    description:
      'Meet recruiters from over 20 Bay Area tech companies. Bring your resume and dress professionally. Open to all majors — employers are hiring for internships and entry-level roles in engineering, design, IT, and business.',
    category: 'career',
    start_date: '2026-04-07T11:00:00-07:00',
    end_date: '2026-04-07T15:00:00-07:00',
    location: 'Student Center, Great Room',
    url: 'https://www.laspositascollege.edu/studentactivities/events.php',
    image_url: null,
    scraped_at: '2026-03-30T06:00:00-07:00',
  },
  {
    id: '3',
    title: 'International Culture Night',
    description:
      'Celebrate the diversity of LPC with performances, food, and displays representing cultures from around the world. Hosted by the International Student Club. Free admission — all students welcome.',
    category: 'club',
    start_date: '2026-04-10T18:00:00-07:00',
    end_date: '2026-04-10T21:00:00-07:00',
    location: 'Building 700, Theater',
    url: 'https://www.laspositascollege.edu/studentactivities/events.php',
    image_url: null,
    scraped_at: '2026-03-30T06:00:00-07:00',
  },
  {
    id: '4',
    title: 'Intramural 3-on-3 Basketball Tournament',
    description:
      'Sign up solo or as a team of three. Brackets will be posted the morning of the event. Prizes for first and second place. Casual, fun competition — all skill levels welcome.',
    category: 'sports',
    start_date: '2026-04-12T13:00:00-07:00',
    end_date: '2026-04-12T17:00:00-07:00',
    location: 'Gymnasium, Court A',
    url: 'https://www.laspositascollege.edu/studentactivities/events.php',
    image_url: null,
    scraped_at: '2026-03-30T06:00:00-07:00',
  },
  {
    id: '5',
    title: 'Mental Health & Mindfulness Mixer',
    description:
      'A relaxed drop-in session with the LPC Wellness Center. Activities include guided breathing, stress-relief art, and one-on-one chats with counselors. Free snacks provided. No sign-up required.',
    category: 'health',
    start_date: '2026-04-15T12:00:00-07:00',
    end_date: '2026-04-15T13:30:00-07:00',
    location: 'Wellness Center, Building 1600',
    url: 'https://www.laspositascollege.edu/studentactivities/events.php',
    image_url: null,
    scraped_at: '2026-03-30T06:00:00-07:00',
  },
  {
    id: '6',
    title: 'FAFSA & Financial Aid Help Desk',
    description:
      'Financial Aid staff will be available to help you complete or correct your FAFSA, understand your award letter, and apply for the CA College Promise Grant. Bring your FSA ID and tax documents.',
    category: 'financial',
    start_date: '2026-04-17T09:00:00-07:00',
    end_date: '2026-04-17T14:00:00-07:00',
    location: 'Financial Aid Office, Building 1600',
    url: 'https://www.laspositascollege.edu/studentactivities/events.php',
    image_url: null,
    scraped_at: '2026-03-30T06:00:00-07:00',
  },
];
