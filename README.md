# BOT OR NOT? · Presented by GWiCS

Live collegiate interactive game platform for **BOT OR NOT?**, presented by the **Graduate Women in Computing Society (GWiCS)** at NJIT.

> **"Human instincts. Machine imagination. Your call."**

---

## 🏛️ Overview & Experience

The game is designed to run an enjoyable, fair, one-hour competition in a room full of individual players answering on their phones:

1. **Main Website (`/`):**
   - Attendees join on their mobile devices using the 6-digit Game PIN and their display name.
   - Unscored practice question available for early arrivals.
   - Private host controls unlocked directly within the same page via the top-bar **Host** button with server-side authentication.
2. **Connected Projector Window (`/projector.html`):**
   - Paired via restricted presentation token from the host laptop.
   - Displays room PIN, live player counts, historical context introductions, answer distribution bar charts (only after locking submissions), verdicts, forensic tells, and podium standings.
   - Includes Web Audio playback with browser autoplay compliance for Round 3.
3. **Showdown Writer Portal (`/writer.html`):**
   - Specialized private link for two non-competing eboard members to compose and submit creative writing responses live in Round 4.

---

## ⚡ Scoring & Game Rules

| Action | XP | Notes |
| :--- | :--- | :--- |
| **Starting Balance** | **100 XP** | Awarded automatically upon joining; tracked in score ledger. |
| **Correct Answer** | **+100 XP** | Awarded at question reveal. |
| **Incorrect / Unanswered** | **0 XP** | No negative penalty for wrong guesses. |
| **Unlock Forensic Hint** | **−25 XP** | Max 1 hint per question. Must be unlocked before submission. Prompts confirmation modal. |
| **Question Voided** | **Refund & Reversal** | Automatically reverses awarded points and refunds purchased hints (+25 XP) with mandatory host reason logged in audit trail. |

- **One Locked Submission:** Answers cannot be changed once submitted.
- **No Speed Bonuses:** Thoughtful forensic inspection is rewarded over hasty clicking.
- **State Restoration:** Refreshing or reconnecting preserves identity, balance, hint unlocks, and locked choices.

---

## 🎮 The One-Hour Event Schedule

- **0–7 min:** Welcome, Rules, Joining, and Unscored Practice Question.
- **7–17 min (Round 1: Reality Check):** 6 image questions (~25s each) testing whether images were photographed or AI-generated (Harold Cohen / AARON context).
- **17–29 min (Round 2: Between the Lines):** 6 text pair questions (~40s each) judging which passage was written by a human (Alan Turing 1950 imitation game context).
- **29–40 min (Round 3: Sound Judgment):** 6 audio questions (~20s voting after playback) determining human recording vs synthetic voice (WaveNet 2016 context).
- **40–53 min (Round 4: The Human Factor):** Live creative challenge: 2-minute writing phase (2 human eboard writers + 1 AI model), followed by 60-second room vote on A, B, and C ("Which response was AI-generated?").
- **53–60 min:** Tie-breaker reserves if required, final winners, and podium ceremony.

---

## 🔒 Security & Zero-Leak Architecture

- **Single-Origin Deployment:** Application server serves both frontend and API from one origin (`Express + Socket.IO`).
- **Zero-Leak Media Access:** Private competition media is protected at `/api/media/:mediaId`. Media files can only be accessed while that specific question is active in the game session.
- **Server-Authoritative Clock:** Absolute epoch deadlines (`deadlineMs`) are maintained server-side. Client countdowns synchronize with server clock offset, preventing local clock drift.
- **Persistent Score Ledger:** Scores are maintained in an append-only event ledger (`score_ledger`), preventing duplicate points on retry.
- **Audited Host Adjustments:** All manual XP adjustments require an explicit reason and are preserved in `audit_log`.

---

## 🚀 Quick Start & Development

### 1. Prerequisites
- Node.js LTS (v18+)
- Git

### 2. Install & Configure
```bash
# Clone the repository
git clone https://github.com/shivangisrivastava013/bot-or-not.git
cd bot-or-not

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
```

### 3. Run Tests
```bash
npm test
```

### 4. Run Locally
```bash
npm start
```
- Open participant/host website: `http://localhost:3000`
- Open projector stage: Click **Host** > **Unlock Console** (Password: `gwics2026`) > **Connect Projector Window**

---

## ☁️ Deployment (Render / Cloud Hosts)

A production-ready `render.yaml` blueprint is included:

1. Push your changes to the GitHub repository.
2. In [Render Dashboard](https://dashboard.render.com/), choose **New > Blueprint**.
3. Select this repository (`bot-or-not`).
4. Render automatically provisions the Node.js web service and PostgreSQL database with persistent WebSocket connections.
