# Career Quest

A role-agnostic, Minecraft-inspired learning tracker for career roadmaps, daily quests, progress, and curated resources.

## Stack
- Next.js App Router + TypeScript
- Supabase Auth + Postgres with Row Level Security
- Vercel deployment from GitHub

## Setup
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local` and set the Supabase project URL and publishable/anon key.
3. Apply `supabase/migrations/001_init.sql` to the Supabase project.
4. Run `npm run dev`.

Never put a Supabase service-role key in browser code. User-owned rows are protected by RLS.

## Learning content
Cybersecurity pathways are informed by the 90 Days of Cyber Security plan, NIST NICE, OWASP, PortSwigger Web Security Academy, and other primary learning sources. The app links out to sources; it does not reproduce their course content. Practice only in systems and labs where you have explicit permission.

## License
MIT
