# Alaa Clinic — patient website

Public site for patients (Arabic + English): clinic info, online booking, "My follow-up", health tips.
Static HTML/CSS/JS, hosted on GitHub Pages at https://alaaclinics.github.io/ (repo alaaclinics/alaaclinics.github.io). Uses the same Supabase database as the staff app
(`drmohamedalaa90/clinic`) through public, security-definer RPCs only.

| Page | What it does |
|---|---|
| `index.html` | Home: services, doctors, how it works, location |
| `book.html` | Booking for new and returning patients (`public_booking_*`, `submit_public_*` RPCs) |
| `followup.html` | Patient enters mobile + birth year → upcoming/past visits, book follow-up (`public_patient_portal`) |
| `echo.html` | Echo 24/7 fast-track request → staff ECG/ECHO calendar (`submit_public_echo_request`) |
| `tips.html` | Health tips |

Settings (phone, WhatsApp, map link, doctor) are at the top of `js/common.js`.

## Database
Run once in the Supabase SQL editor: `sql/public_patient_portal.sql` (followup.html) and `sql/public_echo_fast_track.sql` (echo.html).

## Custom domain (alaaclinic.com)
1. Buy the domain (Namecheap, Cloudflare, GoDaddy…).
2. Add a file named `CNAME` in this repo containing `alaaclinic.com`.
3. At the domain provider add DNS records:
   - `A` @ → 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
   - `CNAME` www → `alaaclinics.github.io`
4. GitHub repo → Settings → Pages → tick **Enforce HTTPS** once the certificate is issued.
