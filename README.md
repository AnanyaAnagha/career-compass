# CareerCompass — Career Guidance & Information Portal

A full-stack career guidance website covering **Engineering (CS, EC/EE, Mechanical & Civil)**, **Doctor / Medical**, **Lawyer / Legal Studies**, **Commerce & Finance**, **Architecture & Design**, and **Civil Services & Defence**.

## Key Features
- **Field-Wise Career Guidance**: Roadmaps, degrees, entrance exams, top colleges, skills, recruiters, and salary insights — plus a quick Stream Finder quiz.
- **Aptitude Test Directory + Mini Practice Quiz**: Recommends external practice platforms (LeetCode, HackerRank, Codeforces, GATE Overflow, Sanfoundry, IndiaBIX, NTA NEET, Marrow, CLAT Consortium, ICAI BoS, UCEED, UPSC, Drishti IAS, etc.) dynamically filtered by the chosen career stream, plus an in-app graded mini quiz.
- **Scholarships Portal (Admin-Managed)**: Browse, search, filter by stream/category/deadline, bookmark scholarships, and let the Admin add, edit, archive, feature, or delete scholarships in real time.
- **Course & Exam Alerts**: Timely notifications for SWAYAM/NPTEL, CS50x, JEE, NEET, CLAT, GATE, UPSC, and Google Career Certificates.
- **Placement Information & Drives**: Visual package comparisons across streams alongside open campus/off-campus recruitment drives and internships.
- **Student Accounts & Counselling Inquiries**: Students can register, manage profiles, save scholarships, subscribe to alerts, log quiz attempts, and ask counsellors questions.
- **Admin Dashboard**: Full access to all student records (search, filter, inspect full profiles, CSV export, remove), real-time scholarship/course/placement/aptitude CRUD, and inquiry replies.

## Demo Accounts
| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@careercompass.edu` | `Admin@2026` |
| **Student** | `aarav.sharma@student.edu` | `Student@2026` |

## Run Locally
```bash
npm install
npm start
# Open http://localhost:3000
```

## Deploy to a Public URL (Free Tier)
1. **Render.com**: Push this folder to a GitHub repo → Create a new **Blueprint** or **Web Service** on Render pointing to the repo (automatically detects `render.yaml` / `npm start`).
2. **Railway.app**: Connect the GitHub repo → Railway auto-builds and runs `npm start`.
3. **Docker**:
   ```bash
   docker build -t career-compass .
   docker run -p 3000:3000 career-compass
   ```

> **Note**: In production, set the `SESSION_SECRET` environment variable and attach a persistent disk for `data/db.json` (or migrate `src/db.js` to Postgres/SQLite) so updates survive container restarts.
