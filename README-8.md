# Smile Care AI

A chat agent any clinic website can embed with one script tag. It books, reschedules and cancels visits in English, Hindi or Kannada.

Built for **Problem Statement 1 (Foxwel.ai)** at Build Karnataka.

## Live demo

**https://keen-baklava-693ca3.netlify.app**

The demo is a sample clinic website ("Smile Care Clinic", Bengaluru) with the Smile Care AI agent embedded. Open the chat widget at the bottom of the page to try a full booking.

## Team Akatsuki

| Role | Name |
| --- | --- |
| Team lead | Nithya C |
| Member | Shreeprada |
| Member | Jeevan M Gowda |

**Colleges:** MITE and GMU

## What it does

- **Book in 5 messages or fewer:** pick doctor, date and slot, confirm consent, verify OTP, pay in the chat, get a QR pass and calendar invite.
- **Plug and play:** one script tag with the clinic ID, theme and languages. The clinic changes nothing in its setup.
- **Safe by design:** held slots expire after 5 minutes, emergency words get a "call the clinic" message, no medical advice, consent first.
- **Three languages:** English, Hindi and Kannada, with voice input and spoken replies.

## Features

| Feature | Status |
| --- | --- |
| Booking journey: doctor, date, slot, 5-minute hold, waitlist | Working |
| Consent, OTP (test mode), in-chat sandbox payment | Working |
| Confirmation: QR pass, calendar file (.ics), SMS text | Working |
| Reschedule and cancel in chat with refund rules | Working |
| No-code admin: doctors, fees, timings, holidays, FAQs sync live | Working |
| Emergency guard, consent, 3 languages, voice, guide robot | Working |
| Server slot lock (tested), Gemini, Google Calendar | In progress |

## Try it

1. Open the [live demo](https://keen-baklava-693ca3.netlify.app).
2. In the chat, ask for a cleaning with Dr. Rao, in English or Kannada.
3. Pick a slot (it is held for 5 minutes), agree to consent, verify the OTP (test mode) and pay in the chat (sandbox).
4. Get the QR pass and calendar file, then try rescheduling.
5. Open **Admin** (top right), change a fee, and watch the agent update live.

## Embed it on any clinic site

```html
<script src="https://cdn.foxwel.ai/v1/agent.js"
        data-clinic-id="SCC-1001"
        data-theme="teal"
        data-lang="kn,hi,en"></script>
```

## How we use AI

- **Rule-based intent router** in the widget understands the request in English, Hindi or Kannada and picks the booking step. It cannot invent a booking.
- **Emergency keyword guard** stops booking on words like chest pain or heavy bleeding and tells the patient to call the clinic.
- **Browser speech (Web Speech API)** handles speech to text and spoken replies.
- **Gemini 2.5 Flash** (planned, not yet connected) for free-text understanding with tool calling.

The AI never gives medical advice or a diagnosis, never writes to the database directly, and hands over to clinic staff when unsure.

## Prototype notice

This is a demo. Payment, OTP, SMS and WhatsApp are sandbox or mocked, availability and some doctor names are sample data, and no real patient data is stored. Please do not enter real medical details.

## Links

- Live demo: https://keen-baklava-693ca3.netlify.app
- Code: https://github.com/hackathonnew23-ship-it/client-agent-
