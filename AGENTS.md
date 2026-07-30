# CareVoice AI Project Instructions & Language Configuration

## Voice & Multilingual Preferences
CareVoice AI is configured to support senior patients with voice synthesis (Text-To-Speech), voice dictation, and Gemini AI health check-ins across multiple Indian regional and international languages.

### Supported Languages
1. **English** (`en-US`) - Default primary language
2. **Hindi / हिंदी** (`hi-IN`)
3. **Gujarati / ગુજરાતી** (`gu-IN`)
4. **Spanish / Español** (`es-ES`)
5. **French / Français** (`fr-FR`)
6. **German / Deutsch** (`de-DE`)
7. **Marathi / मराठी** (`mr-IN`)
8. **Tamil / தமிழ்** (`ta-IN`)
9. **Telugu / తెలుగు** (`te-IN`)

### Multilingual Features Guidelines
- **TTS Speech Rate**: Maintain 0.85f gentle speech rate for elderly accessibility.
- **Gemini Health Prompts**: Include the selected language tag in AI prompts so Gemini generates patient explanations and caregiver recommendations in the patient's preferred language.
- **Role Isolation**: Ensure current active role (Patient, Guardian, Doctor) determines visible screens while preserving language settings globally across all views.
