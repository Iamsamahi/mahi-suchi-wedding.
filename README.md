# Mahi & Suchi — Digital Wedding Invitation

**Project handoff / continuation guide**  
**Status:** Front-end implementation prepared; couple-specific confirmation and live integrations remain before public launch.  
**Stack:** Static HTML, CSS and vanilla JavaScript. No build step or frontend framework.

This README is the handoff document for anyone continuing the project later. It records the design decisions, current implementation, configuration rules, setup steps, known limitations and remaining work. Read this file before changing the code.

---

## 1. Project brief and approved decisions

This is a digital wedding invitation for guests who will usually open a WhatsApp or Messenger link on a low- to mid-range Android phone, sometimes over slow mobile data or in an in-app browser.

The project must remain a lightweight static website. Do not migrate to React, Next.js or another framework unless there is a clear, approved reason.

### Decisions confirmed by the couple / project owner

- **Visual direction:** Traditional Bengali luxury.
- **Palette and motifs:** Warm ivory, deep maroon, antique gold, marigold-inspired accents and alpona-inspired ornamentation.
- **RSVP destination:** Google Sheets through Google Apps Script, with WhatsApp and copy-message fallbacks.
- **Names and family details:** Preserve the current values in `js/config.js`; spelling still needs the couple's confirmation before launch.
- **Personal information:** Never invent, silently rewrite or infer names, family relationships, dates, venues, map locations or contact details.
- **Deceased parents:** Preserve respectful wording such as `মরহুম` and `মরহুমা`.
- **Personalised guest links:** Optional and not part of the approved current scope. Do not add `?guest=` personalization without explicit approval.
- **Analytics/tracking:** Not approved. Do not add analytics or tracking.

## 2. Current implementation

### Main experience

- An invitation cover with a clickable envelope and opening transition.
- Main invitation content is revealed after the guest opens the cover.
- Original alpona-style SVG ornament is generated in JavaScript; it is not copied from another invitation website.
- Traditional maroon/ivory/gold styling with responsive layouts.
- Family introduction section.
- Countdown targeting `CONFIG.weddingDate`.
- Three configured event cards: Mehendi Night, Akdh and Walima.
- Optional story and gallery sections. They remain hidden when no story/photos are configured.
- Closing section and floating language/music controls.

### Language and content

- Bangla and English interface copy is maintained in `js/i18n.js`.
- `?lang=bn` and `?lang=en` are supported.
- The selected language is saved in local storage when available.
- Language changes preserve the current RSVP form values and selected events.
- Dynamic text inserted into HTML templates is escaped; text-only fields use `textContent` where appropriate.
- All newly added visible interface strings must be supplied in both Bangla and English.
- Bangla wording should be natural and respectful, not mechanically translated.

### Countdown and calendar

- Countdown uses `CONFIG.weddingDate` and reaches zero at the configured date-time.
- The current configured target is `2027-03-12T00:00:00+06:00` (Bangladesh time). **The couple must confirm that midnight is the intended Akdh countdown target.**
- Each event has a Google Calendar link.
- Date-only event values are treated as all-day events; do not invent a time.
- A downloadable `.ics` calendar file is generated for non-Google calendar apps.
- Timed events currently use a three-hour duration for calendar entries. Confirm or change this behavior if the couple specifies different durations.

### RSVP

- RSVP form supports name, attendance, guest count, selected events and an optional note.
- Client-side validation requires a name; when attending, guest count must be 1–10 and at least one event must be selected.
- Google Sheets submission is optional until `CONFIG.rsvpEndpoint` is set.
- WhatsApp and copy-message fallbacks are available.
- The Apps Script endpoint validates fields, checks a honeypot, serializes writes with a script lock, detects repeated submission IDs, protects against spreadsheet formula injection and returns a confirmation/error page.
- The Apps Script does not expose a guest-list read endpoint.
- **Important:** The current front-end submits the RSVP by opening a named popup/tab and posting a form to the Apps Script Web App. The guest must see the Apps Script result page to know whether the response was saved. Do not claim an RSVP is stored merely because the submit button was pressed.

### Music and motion

- Music is generated with the Web Audio API and begins only after the guest taps the music control.
- Music can be paused and stops when the document becomes hidden.
- Scroll reveals use `IntersectionObserver` when available.
- Content remains visible if the observer is unavailable or reduced motion is requested.
- Respect `prefers-reduced-motion` for all future animations.

### Sharing and performance

- Static Open Graph and Twitter card metadata are present in `index.html`.
- `assets/og-preview.png` is an original 1200 × 630 preview graphic.
- The Open Graph image uses the absolute HTTPS URL `https://mahi-suchi-wedding.vercel.app/assets/og-preview.png`. Update it if the production domain changes.
- Gallery images are lazy-loaded and should be compressed WebP/JPEG files.
- Google Fonts are requested for Bangla and Latin typography; fallback fonts must remain in place in CSS for blocked/slow font requests.

## 3. Project structure

```text
wedding-invitation/
├── index.html                 # Page shell, metadata, section structure
├── README.md                  # This handoff and setup guide
├── .gitignore
├── .vscode/
│   └── extensions.json        # Optional editor recommendations
├── apps-script/
│   └── Code.gs                # Private Google Sheets RSVP receiver
├── assets/
│   ├── og-preview.png         # 1200 × 630 social sharing preview
│   └── photos/
│       └── .gitkeep           # Keeps the empty gallery directory in Git
├── css/
│   └── style.css              # Design tokens, layout, responsive styles, animation
└── js/
    ├── config.js              # Single source of truth for wedding/personal details
    ├── i18n.js                # All Bangla and English interface strings
    └── app.js                 # Rendering and interactive behavior
```

`index.html` stays at the repository root so GitHub Pages and Vercel can serve it as the static-site entry point without extra build or routing configuration.

## 4. How to run locally

No dependency installation or build command is required.

### Option A: Python local server

Run these commands from the `wedding-invitation` project directory:

```bash
python -m http.server 8000
```

Open `http://localhost:8000` in a browser.

### Option B: VS Code Live Server

Open `index.html` and use the Live Server extension.

Do not test by opening the file directly with `file://` when checking browser APIs, clipboard behavior or RSVP submission. Use a local HTTP server.

## 5. Where to edit wedding information

`js/config.js` is the **single source of truth** for names, family details, dates, events, WhatsApp contact, story, photos and RSVP endpoint. Do not hardcode personal details in `app.js`, `i18n.js` or the HTML.

Current values are already present in the config. Preserve them unless the couple supplies corrections.

### Main configuration fields

- `groom`, `bride`: short names in Bangla and English.
- `groomFull`, `brideFull`: full names in Bangla and English.
- `groomParents`, `brideParents`: family introductions in both languages.
- `weddingDate`: ISO 8601 date-time including Bangladesh offset (`+06:00`). This is the countdown target.
- `events`: the three wedding events. Each event has `name`, `line` and `start`.
- `whatsapp`: existing WhatsApp destination in international digits-only format. Do not change without confirmation.
- `rsvpEndpoint`: keep blank until Apps Script deployment is complete; then enter the deployed Web App `/exec` URL.
- `story`: Bangla and English story text. The section is hidden when both are empty.
- `photos`: array of local photo paths. The gallery is hidden when empty.
- `sample`: controls the sample-data warning. Keep false only after all displayed details have been verified.

### Event date formats

All-day event (use this when the time is unknown):

```js
start: "2027-03-11"
```

Timed event (only after the time is confirmed):

```js
start: "2027-03-11T18:30:00+06:00"
```

Optional venue/map data can be added to an event only after confirmation:

```js
place: { bn: "অনুমোদিত বাংলা ভেন্যু", en: "Confirmed venue name" },
map: "Confirmed venue search text"
```

Do not guess a venue, address, map pin or event time. If any information is missing, leave the event as date-only and show the existing “time and venue to be announced” message.

## 6. Add the couple's story and photographs

### Story

Edit `story` in `js/config.js` and provide both languages:

```js
story: {
  bn: "কাপল-অনুমোদিত বাংলা গল্প এখানে লিখুন।",
  en: "Add the couple-approved English story here."
}
```

Do not write a fictional story on behalf of the couple.

### Photos

1. Get photos approved by the couple.
2. Export as WebP or optimized JPEG.
3. Resize to the intended display dimensions and aim for roughly 120–250 KB per image where quality allows.
4. Put the images in `assets/photos/`.
5. Add relative paths to `CONFIG.photos`, for example:

```js
photos: [
  "assets/photos/couple-01.webp",
  "assets/photos/couple-02.webp"
]
```

The gallery uses lazy loading. Do not add large uncompressed originals to the first-load path. Keep descriptive alt text localized if the gallery is expanded to support individual captions.

## 7. Google Sheets RSVP deployment

The RSVP backend is supplied in `apps-script/Code.gs`. It must be deployed by the spreadsheet owner. The project ZIP does not contain credentials or a live deployed endpoint.

### Setup

1. Create a Google Spreadsheet owned by the couple or organizer.
2. Keep the spreadsheet private. Do not enable public viewing or publish it to the web.
3. In that spreadsheet, open **Extensions → Apps Script**.
4. Copy the complete contents of `apps-script/Code.gs` into the Apps Script editor and save.
5. In Apps Script, open **Project Settings → Script Properties**.
6. Add a property:
   - Key: `SPREADSHEET_ID`
   - Value: the spreadsheet ID from the URL (the text between `/d/` and `/edit`).
7. Choose **Deploy → New deployment → Web app**.
8. Set **Execute as** to the spreadsheet owner.
9. Set access to **Anyone** if guests must submit without signing into Google. Review the account's Google Workspace policies if this option is unavailable.
10. Deploy and copy the Web App URL ending in `/exec`.
11. Paste that URL into `rsvpEndpoint` in `js/config.js`.
12. Submit test responses for attending and not attending. Confirm that the correct rows appear in the private `RSVP Responses` sheet.
13. Verify duplicate submission handling and the confirmation/error page. Remove test rows before launch.

### Stored columns

The script creates a sheet named `RSVP Responses` with these columns:

- Timestamp
- Submission ID
- Name
- Attending
- Guest Count
- Events
- Note
- Language

### Security and privacy notes

- The spreadsheet must remain private; guests should never be able to browse responses.
- The public Web App URL can receive submissions from anyone who obtains it. The current honeypot and validation are basic spam controls, not a full anti-abuse system.
- Do not store sensitive personal information in RSVP notes.
- Monitor submissions and spam during the RSVP period.
- Do not add a public endpoint that returns the guest list.
- The front-end uses a cross-origin form post to the Apps Script Web App, not a secret API key. Never put service-account credentials or private keys in browser JavaScript.
- WhatsApp remains the fallback if the endpoint is not configured, the popup is blocked or saving fails.

## 8. Calendar behavior

- Google Calendar links are generated per event.
- Date-only `start` values are represented as all-day events.
- Timed events are represented with a three-hour duration in the current implementation. Confirm actual event duration before relying on this for final invitations.
- The Calendar file control downloads `mahi-suchi-wedding.ics` for Apple Calendar, Outlook and other clients.
- Keep unknown event times date-only. Never make up a time to make a calendar link look complete.

## 9. Design and accessibility rules for future work

- Preserve the Bengali wedding identity: ivory, maroon, antique gold, marigold and alpona-inspired details.
- Keep the envelope opening special but quick; avoid long blocking animations.
- Keep scroll reveals restrained. Never hide essential content permanently if JavaScript or `IntersectionObserver` fails.
- Respect `prefers-reduced-motion` and avoid motion that causes discomfort.
- Use semantic HTML, keyboard-accessible controls, visible focus indicators and readable contrast.
- Keep floating controls from covering text, form fields or event details. Test safe-area insets on mobile.
- Avoid horizontal overflow at viewport widths from 320 px upward.
- Every user-visible string must exist in Bangla and English in `js/i18n.js`.
- Escape untrusted/dynamic values before inserting them into HTML. Prefer `textContent` for plain text.
- Use original artwork or properly licensed assets only.
- No analytics, tracking pixels or third-party scripts without approval.

## 10. Pre-launch checklist — still requires owner/couple input

These are not complete until verified with the couple or tested against live services.

- [ ] Confirm spelling of every short and full name in Bangla and English.
- [ ] Confirm every family member's name and relationship wording.
- [ ] Confirm the countdown target and whether the Akdh countdown should end at 00:00 on 12 March 2027 Bangladesh time.
- [ ] Confirm date, actual time, venue and map location for Mehendi Night.
- [ ] Confirm date, actual time, venue and map location for Akdh.
- [ ] Confirm date, actual time, venue and map location for Walima.
- [ ] Confirm the WhatsApp contact already configured in `js/config.js`.
- [ ] Add the couple-approved story, or leave the story section hidden.
- [ ] Add couple-approved optimized photos, or leave the gallery hidden.
- [ ] Create the private Google Sheet and deploy Apps Script.
- [ ] Configure `CONFIG.rsvpEndpoint` with the real `/exec` URL.
- [ ] Test real RSVP submission, duplicate handling, invalid input, popup blocking and WhatsApp fallback.
- [ ] Choose domain and static hosting provider.
- [ ] Verify the absolute `og:image` URL matches the deployed domain and confirm the shared-link preview.
- [ ] Test at 320 px, 360 px, 390 px and desktop widths.
- [ ] Test Android Chrome, iOS Safari and Facebook/Instagram in-app browsers.
- [ ] Run Lighthouse mobile audits and target performance/accessibility scores of 90+.
- [ ] Check browser console and network requests for errors.
- [ ] Confirm the site is served over HTTPS before public sharing.

## 11. Known limitations / technical follow-ups

1. **Live RSVP is not configured in this archive.** The endpoint is intentionally blank in `js/config.js` until the owner deploys Apps Script.
2. **Actual device testing is still required.** A desktop browser test cannot prove behavior in Android Chrome, iOS Safari or social-media in-app browsers.
3. **Lighthouse has not been certified.** Run it against the deployed site; do not claim a score before measurement.
4. **Open Graph image URL needs deployment configuration.** The local image exists, but social platforms need the public absolute URL.
5. **Personal details need confirmation.** Existing config values are preserved, but the couple has not yet confirmed all spellings and relationships.
6. **Event times and venues are intentionally absent.** Do not invent them.
7. **RSVP success feedback is shown on the Apps Script result page.** The invitation page's status text only indicates that a new submission tab was opened; the guest must read the result page to confirm acceptance.
8. **Calendar duration for timed events is currently three hours.** Confirm whether that is suitable before adding timed events.
9. **Static-site RSVP spam protection is limited.** For a large or sensitive guest list, consider a more robust server-side service only after approval.

## 12. Suggested next development session

Continue in this order:

1. Read this README and inspect `js/config.js`, `js/app.js`, `js/i18n.js`, `css/style.css`, `index.html` and `apps-script/Code.gs` before editing.
2. Run the project locally with `python -m http.server 8000`.
3. Inspect at 320/360/390 px and desktop; fix any issues found rather than assuming the design is perfect.
4. Review countdown date/time handling and calendar `.ics` timezone behavior, especially once real event times are supplied.
5. Review RSVP popup lifecycle and test on actual mobile browsers. Improve status feedback only if it can reliably distinguish submitted, accepted and failed responses.
6. Add the confirmed event details, photos and story only when supplied by the couple.
7. Deploy Apps Script and run end-to-end RSVP tests.
8. Deploy the static site, set absolute social preview URL and run Lighthouse.

### Context prompt for a future developer / ChatGPT session

> Continue the Mahi & Suchi digital wedding invitation project. First read the complete project README and inspect every source file. Preserve the vanilla HTML/CSS/JS static architecture and the approved traditional Bengali luxury direction (ivory, maroon, antique gold, marigold and alpona). Google Sheets via Apps Script is the approved RSVP approach, with WhatsApp fallback. `js/config.js` is the single source of truth. Do not invent or change names, family relationships, dates, venues, map locations or phone details. Keep respectful `মরহুম` / `মরহুমা` wording. Every visible string must exist in Bangla and English. The Apps Script endpoint has not been deployed until a real `/exec` URL is configured. Verify all claims by running and testing the actual project; clearly report what was tested and what remains unverified. Ask before adding personalized guest links, analytics or other optional scope.

---

## 13. Basic code checks

The JavaScript files can be syntax-checked with Node.js without installing dependencies:

```bash
node --check js/config.js
node --check js/i18n.js
node --check js/app.js
```

These checks verify syntax only. They do not replace browser testing, accessibility checks, end-to-end RSVP testing or Lighthouse audits.
