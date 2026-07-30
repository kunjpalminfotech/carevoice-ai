CareVoice AI
Multi-Lingual Smart Healthcare Companion for Seniors
Project Documentation


Executive Summary
CareVoice AI is an AI-powered, voice-first medication management application for senior citizens. It helps patients follow prescriptions using AI OCR, voice input, multilingual reminders, caregiver alerts, and medicine inventory tracking.
Problem Statement
Many elderly patients struggle to manage medications due to complex schedules, language barriers, poor eyesight, and changing prescriptions. CareVoice AI simplifies medication adherence and keeps caregivers informed.
Core Features
• Multimodal Prescription Entry (Camera OCR, Voice Dictation, Manual Entry)
• Senior-friendly Voice-first UI
• One-tap / Voice Medicine Confirmation
• Missed Dose Escalation via Push, SMS, WhatsApp
• Automatic Medicine Inventory Tracking
• Low Stock Alerts
• Patient, Guardian, and Doctor Portals
Technology Stack
Frontend: React Native (Expo), NativeWind
Backend: Node.js + Express.js
Database: Firebase Firestore / Supabase
AI OCR: Google Gemini 1.5 Flash / OpenAI GPT
Speech: Whisper + Expo Speech / ElevenLabs
Notifications: Expo Notifications + Twilio
Scheduler: node-cron
System Architecture
Prescription Input (Camera / Voice / Manual)
        ↓
Express.js Backend
        ↓
Gemini OCR / Whisper STT
        ↓
Firestore / Supabase
        ↓
Patient • Guardian • Doctor
        ↓
Push / SMS / WhatsApp Alerts
Hackathon Timeline
00–02h: Setup
02–08h: Backend APIs
08–14h: Frontend
14–18h: Integration
18–21h: Testing
21–24h: Polish & Demo
Team Allocation
Backend 1: OCR + Voice APIs
Backend 2: Scheduler + Alerts
Frontend 1: Patient App
Frontend 2: Guardian Dashboard
Environment Variables
PORT=5000
GEMINI_API_KEY= kunj
OPENAI_API_KEY=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
FIREBASE_CREDENTIALS=
License
MIT License - Free for hackathons and open-source.








# 🩺 CareVoice AI — Multi-Lingual Smart Healthcare Companion for Seniors

> **A 100% software-based, AI-powered, voice-first medication manager designed for seniors, caregivers, and doctors. Built for a 24-Hour Hackathon.**

---

## 📌 Project Overview

Managing medications is challenging for elderly patients due to complex schedules, language barriers, and dynamic prescriptions. 

**CareVoice AI** solves this by uniting **Multimodal Prescription Parsing** (Camera OCR, Voice Dictation, Typed Input), **Voice-First Multi-Lingual Interface**, **Escalated Missed-Dose Alerts**, and **Three-Tier Role Management (Patient, Guardian, Doctor)** into a unified React Native mobile application powered by a Node.js backend.

---

## ✨ Core Features & Functionality

### 1. 📥 Multimodal Prescription Entry (3 Ways)
* **AI Camera Reader (OCR):** Capture/upload written or printed prescriptions using device camera. Vision AI extracts medicine name, dosage, frequency, timing, and total pill count.
* **Voice Dictation:** Guardians or Patients can speak (*"Take Paracetamol 500mg twice a day after meals for 5 days"*), and AI converts speech into structured JSON.
* **Manual Typed Form:** Quick-entry form for precise manual adjustments or backup input.

### 2. 👵 Senior-First Patient Experience (React Native UI)
* **Voice & Visual Reminders:** High-contrast, large-font mobile UI paired with multi-lingual voice alerts (e.g., Hindi, Gujarati, English, Spanish) asking the senior to take their pill.
* **One-Tap / Voice Confirmation:** Senior can tap a huge green "I Took It" button or respond verbally (*"I took my medicine"*).

### 3. 🚨 Escalated Missed-Dose Alert System
* **Grace Period Monitor:** If a dose isn't confirmed within a configurable window (e.g., 15–30 minutes), the system marks the dose as **MISSED**.
* **Guardian Escalation:** Triggers an immediate Push Notification (FCM) / WhatsApp / SMS alert to the Guardian (*"Alert: Papa missed his 2:00 PM Blood Pressure dose!"*).

### 4. 📦 Virtual Inventory & Low-Stock Alerts
* **Auto-Decrement:** Automatically subtracts pill count every time a dose is confirmed.
* **Low-Stock Notification:** When inventory falls below a threshold (e.g., < 3 days remaining), the Guardian gets an automated refill alert.

### 5. 👥 Role-Based Portals
* **Patient Portal:** Ultra-simple daily schedule, big buttons, voice interactions.
* **Guardian Portal:** Full adherence calendar, missed dose history, stock levels, and prescription entry tools.
* **Doctor Portal (Optional):** Read-only adherence analytics and remote prescription update tools.

---

## 🛠️ Tech Stack (React Native + Node.js)

| Layer | Technology |
| :--- | :--- |
| **Mobile Frontend** | React Native (Expo) + NativeWind / Tailwind CSS |
| **Backend API** | Node.js (Express.js) |
| **Database** | Firebase Firestore / Supabase |
| **AI Vision (OCR)** | Google Gemini 1.5 Flash API / OpenAI GPT-4o-mini |
| **Voice (STT / TTS)** | OpenAI Whisper API (STT) + Expo Speech / ElevenLabs (TTS) |
| **Alerts & Push** | Expo Notifications / Twilio API (SMS & WhatsApp) |

---

## 🏗️ System Architecture

```
                               +-------------------------------------+
                               |   PRESCRIPTION INPUT MODALITIES     |
                               |   [ Camera ]  [ Voice ]  [ Manual ] |
                               +------------------+------------------+
                                                  |
                                                  v
+-----------------------+              +---------------------+              +-----------------------+
|  Voice/Audio Engine   | <----------->| Express Backend     |<-----------> |   Cloud Database      |
| (Whisper / TTS)       |              | (Node.js REST API)  |              | (Firebase / Supabase) |
+-----------------------+              +----------+----------+              +-----------+-----------+
                                                  |                                     |
                +---------------------------------+---------------------------------+   |
                |                                 |                                 |   v
                v                                 v                                 v +---------------+
       +-----------------+               +-----------------+               +--------+ | Twilio / FCM  |
       | Patient Screen  |               | Guardian Screen |               | Doctor | | Missed Alerts |
       | (Voice/Simple UI|               | (Dashboard/Alerts|              | Portal | +---------------+
       +-----------------+               +-----------------+               +--------+
```

---

## ⏱️ 24-Hour Hackathon Execution Plan

```
00:00 - 02:00 h  │ Setup repos, Firebase, Node.js Express server, and React Native Expo app
02:00 - 08:00 h  │ Backend: Express routes for Gemini OCR parsing, Whisper STT, and DB models
08:00 - 14:00 h  │ Frontend: Senior Voice Screen, Guardian Prescription Adder (Cam/Voice/Type)
14:00 - 18:00 h  │ Integration: Express API + Gemini + React Native Camera + Audio Recorder
18:00 - 21:00 h  │ Testing: End-to-End flow (Scan -> Schedule -> Missed Dose Cron -> Alert)
21:00 - 24:00 h  │ UI polish, bug fixes, Pitch Slides & Demo Recording
```

---

## 🎯 Team Task Allocation & AI Prompting Matrix

Give these exact modules and prompts to your team members and your AI coding assistants (Cursor / ChatGPT / Claude):

### 👤 Teammate 1: Node.js Backend — Vision & Voice APIs
* **Responsibilities:** Build Express endpoints for image/audio prescription processing.
* **AI Prompt to generate code:**
  > *"Write a Node.js Express API endpoint `/api/prescriptions/parse` using Multer for file uploads. If an image is uploaded, use `@google/generative-ai` (Gemini 1.5 Flash) to parse medicine name, dosage, frequency, times, and pill count into a JSON object. If audio, transcribe using OpenAI Whisper API first, then format into the same JSON object."*

### 👤 Teammate 2: Node.js Backend — Scheduler & Missed-Dose Alerts
* **Responsibilities:** Database triggers, inventory decrements, and cron jobs for missed dose notifications.
* **AI Prompt to generate code:**
  > *"Write a Node.js `node-cron` job that runs every minute to check Firebase Firestore for scheduled medicine doses. If a dose is unconfirmed after 15 minutes past scheduled time, mark status as 'MISSED', and send a WhatsApp/SMS alert to the guardian phone number using Twilio."*

### 👤 Teammate 3: React Native — Patient (Senior) Screen
* **Responsibilities:** Build high-accessibility, voice-assisted screen for seniors.
* **AI Prompt to generate code:**
  > *"Create a React Native screen using Expo and TailwindCSS for elderly users. It needs ultra-large fonts, high contrast colors, a giant green button 'I Took My Medicine', list of today's pending medicines, and an Expo Speech integration button that reads today's medicine schedule out loud."*

### 👤 Teammate 4: React Native — Guardian Control Center
* **Responsibilities:** Build prescription camera/voice upload flow, inventory manager, and adherence history.
* **AI Prompt to generate code:**
  > *"Build a React Native component for a Caregiver. Include three options to add prescriptions: 1) Expo Camera component to take prescription photo, 2) Expo AV audio recorder button for voice dictation, 3) Typed form. Display a live list of inventory items with low-stock badges (<3 days left) and real-time missed dose alerts."*

---

## ⚙️ Quickstart & Local Setup

### 1. Backend Setup (Node.js)
```bash
cd backend
npm init -y
npm install express dotenv cors firebase-admin @google/generative-ai openai twilio node-cron multer
# Run server
npm run dev
```

### 2. Frontend Setup (React Native Expo)
```bash
cd frontend
npx create-expo-app carevoice-mobile
cd carevoice-mobile
npx expo install expo-camera expo-av expo-speech expo-notifications
# Run Expo Go App
npx expo start
```

### 3. Environment Variables (`.env`)
```env
PORT=5000
GEMINI_API_KEY="your_gemini_key"
OPENAI_API_KEY="your_openai_key"
TWILIO_ACCOUNT_SID="your_twilio_sid"
TWILIO_AUTH_TOKEN="your_twilio_token"
FIREBASE_CREDENTIALS="your_firebase_json"
```

---

## 📄 License
MIT License — Free to use for Hackathon & Open Source development.

