# Smile Care AI

An AI appointment booking agent that a clinic website can embed. Built for Build 4 Karnataka, Mangaluru, Problem Statement 1 (Foxwel.ai).

**Team:** [akatsuki] · [B4K-MLR-XX] · [NITHYA.C,SHREEPRADA AND JEEVAN.M.GOWDA] · [MITE AND GMU]
**Live demo:** [https://keen-baklava-693ca3.netlify.app]

## What works today
- Booking journey in chat: doctor, date, slot, 5-minute hold, waitlist
- Consent, OTP step (test mode), in-chat sandbox payment
- QR pass, calendar file (.ics) and SMS text
- Reschedule and cancel with the clinic's refund rules
- No-code admin portal: doctors, fees, timings, holidays, FAQs (changes reach the agent live)
- Emergency keyword guard, consent before personal data
- English, Hindi and Kannada, with voice input and spoken replies
- Site guide robot that tours every feature in 3 languages
- Booking server with a real slot lock (20 simultaneous requests for one slot: 1 wins, 19 get 409)
- One-script-tag embed (`public/agent.js`)

## What is simulated (be honest with the jury)
- The browser agent understands messages with keyword rules, not an AI model.
- OTP, payment and SMS are sandbox screens. No real money, SMS or personal data.
- The tool-call log in the chat is written by the page itself.
- The page does not yet call `server.js`. The server proves the slot lock and the adapter interface separately.

## In progress
- Gemini 2.5 Flash tool calling (`server.js` supports it when `GEMINI_API_KEY` is set; untested without a key)
- Google Calendar adapter (a mock clinic adapter works today)
- Wiring the page to the server's slots and holds

## Run it
Static site only: open `index.html` in a browser (admin password is given to the team).

With the server (Node 18+, no packages to install):
```
node server.js        # http://localhost:3000  (shows the embed demo page)
node test.js          # runs the slot-lock tests while the server is running
```
Embed on any site:
```html
<script src="/agent.js" data-clinic-id="SCC-1001" data-theme="teal" data-lang="en,kn,hi"></script>
```

## Files
| Path | What it is |
|---|---|
| `index.html` | The clinic website with the chat agent, admin portal and guide robot |
| `server.js` | Booking API: get slots, hold (5 min), confirm, cancel, agent endpoint, audit log |
| `test.js` | Tests: concurrent holds, consent, cancel, emergency guard |
| `public/agent.js` | One-tag embed script |
| `public/embed-demo.html` | A plain clinic page that uses the embed tag |
| `public/widget.html` | The site loaded by the embed (same as `index.html`) |
| `docs/` | Architecture diagram, data flow diagram, pitch deck |

## Credits
Web Speech API (browser), qrcode-generator (cdnjs), Google Gemini API (planned), AI coding assistants used to write and review code. Test data only. No real patient, bank or personal data.
