# Anas — Portfolio

Anas's portfolio (Hero + doors + timeline + closing section + contact page), built with plain HTML, CSS and JavaScript only. No React, no Bootstrap, no external libraries.

## Files

```
index.html      the main page
contact.html    "Start a project" page (the form)
style.css       design, colours, responsive layout, animations
script.js       all interactions
i18n.js         Arabic translations (one central dictionary)
images/anas-portrait.png  profile photo (transparent PNG)
fonts/          Instrument Serif (headlines) + Inter (self-hosted, works offline)
```

## How to view it
Open `index.html` directly in a browser, or run it on any local server, e.g. the Live Server extension in VS Code.

## Swapping in your photo
1. Put the new photo in `images/` as **PNG with a transparent background**.
2. Name it `anas-portrait.png` (replacing the current one), or change the name in `index.html`.

The photo shows from the head to mid-thigh (the file itself isn't cropped, just how it's displayed). To show more or less of it: `style.css` → `--crop` (0.5 = half the photo's height).

## What's included
- **Notebook**: every skill has its own sheet of paper. The sheet flips up over the rings like a desk calendar and the next one shows underneath. It rotates on its own, and **tapping the paper** turns the page too (the auto timer restarts after a tap). The folded corner hints that it can be turned.
- **The golden cord (one cord, two jobs depending on where you are):**
  - **In the Hero → lighting:** pull it down and the background darkens gradually with your finger; move it up and it comes back. When you let go, the cord springs back and the light stays where you left it; the next pull goes the other way.
  - **In the other sections and the contact page → language:** pull down until it clicks = Arabic (and the cord stays slightly lowered); pull up = English.
  - A plain click does nothing, and the site remembers both the light and the language.
- **Colour brush on the photo**: the photo is black and white. The mouse (just by moving) or your finger (touch and drag) acts as a soft brush: every place it passes over gets its original colours back, and the rest stays black and white. When the mouse leaves the photo or you lift your finger, the colour fades back to black and white. (On mobile, swiping on the photo paints instead of scrolling; scrolling works from anywhere else.)
- **Live clock**.
- Staggered entrance animation for the headings and elements.
- Mobile menu with a smooth animation.
- `prefers-reduced-motion` support, and the content stays visible even without JavaScript.

## Quick tweaks
| What | Where |
|---|---|
| Skills | `index.html` → `data-skills` list (update `/ 04` if you change the count) |
| Notebook speed | `script.js` → `HOLD` (how long each page stays) and `FLIP` |
| Brush size | `script.js` → `brush` inside `sizeCanvas` |
| Cord sensitivity | `script.js` → `PULL_RANGE` (pull distance for a full change) |
| Clock timezone | `script.js` → `TZ`
| Light colours / dark colours | top of `style.css` → `--bg`, `--ink`… (each line: light colour, then dark) | |


## Section 2: the four doors ("Magic happens behind the doors.")
- Four arched wooden doors: blue (website), purple (photography), green (video editing), orange (community).
- **Mouse:** hovering previews a door. **Clicking** it pins it: it lights up, the others dim, and its details (title, quote, 5 points) appear on the opposite side and stay there.
- **Phone (2×2 grid):** tapping a top door opens a space **between the two rows**, the bottom doors slide down, and the details appear in it. Tapping a bottom door shows the details **just below the second row**. Tapping the same door again closes it, and the "Tap to enter" button on the selected door opens it.
- **Click / tap outside the selected door** (empty space, anywhere else on the page) and everything returns to normal smoothly, without the page moving. Clicking another door switches to it, and clicking the details panel keeps them open.
- **Entering:** a second click or tap on the same selected door, or the "Click to enter" button.
- **Opening:** the gold lever is pressed down → the door swings inward on its left hinges → the camera walks up and passes through the doorway → the door's page appears.
- **Leaving the room:** there's no back button. Click or tap anywhere outside the text (empty space or the empty project boxes), or press Esc: the camera pulls back and the door closes.
- Keyboard: Tab to a door shows its details, Enter opens it, Esc returns or closes the details.
- Menu links (Web Development, Photography…) go to the doors and select the matching door.

### Adding your projects
In `script.js`, find `PROJECTS` and add your projects for each door:
```js
var PROJECTS = {
  web: [
    { title: 'Project name', text: 'Short description', image: 'images/projects/web-1.jpg', link: 'https://...' }
  ],
  photo: [], video: [], community: []
};
```
Put the images in `images/projects/`. While a list is empty, "Coming soon" slots are shown.
The door texts (title, quote, points) are in `DOORS` in the same file.

## Section 3: "Let's go back in time." (timeline)
- Everything follows the scroll (down and back up): the big year **rolls** (only the digit that changes), the date and counter (01 / 06) update, the progress bar fills, the glowing dot moves along the line, and the background shifts to that stage's colour.
- Desktop: the year sits fixed on the left while the stages scroll on the right. Mobile: the year becomes a fixed bar at the top, with the line on the left of the stages.
- The 6 stages (2024 → September 2026) are in `index.html` inside `.story__list`. Each `<li class="milestone">` holds:
  `data-year` (the year shown), `data-date` (the date text), `data-bg` (background colour), `data-glow` (light colour).
  To add a stage, copy an `<li>` and change its text and data, then update "/ 06" in the counter.

## Section 4: "Got a project?" + contact page
- The closing section: a dark card with the headline, the text, "Start a project" (opens `contact.html`) and "See my work" (goes back to the doors with none of them selected), plus a footer with links, status, and the time.
- `contact.html`: "Let's build something great." with the form (name, email, service, project description, optional budget, optional timeline), validation messages, loading state, an error message, and a success message.

### ⚠️ Connecting the form so requests actually reach you (required)
The project has **no** submission service yet, so the form **does not pretend to send**. While it isn't connected, it tells the visitor plainly that nothing was sent and keeps their answers.
1. Go to **formspree.io** and create a free account and a new form, linked to your email.
2. You'll get a URL like `https://formspree.io/f/abcdwxyz`.
3. In `script.js`, put it in `formEndpoint` inside `CONTACT` (top of the file).
4. Upload the site (Netlify / GitHub Pages), send a test request, and confirm the email arrives.
This URL isn't a secret key, so it's fine to put it in the frontend. There's also a hidden anti-spam field (`_gotcha`).

### Your contact details
In `script.js` → `CONTACT`: `email`, `instagram`, `linkedin`, `whatsapp` (number with country code).
While a field is empty, its link shows as "soon" and isn't clickable.

## Two languages (English / Arabic)
- **The switch:** the golden cord outside the Hero (pull down = Arabic, pull up = English). Keyboard: ↓ / ↑.
- **Translations:** all the Arabic is in `i18n.js`:
  - `I18N.ar` → the static page texts (each element in the HTML has `data-i18n="key"`, and its English stays in the HTML).
  - `DOORS_AR` → the door details in Arabic.
  - `I18N.en` / `I18N.ar` → messages built by the code (form errors, success…).
  To change any Arabic text, find its key in `i18n.js` and edit it.
- **Arabic fonts:** Lateef (large headings) and Tajawal (body text), loaded from Google Fonts only when Arabic is shown.
- **RTL:** each section was adjusted on its own (header, hero, notebook, doors and their details side, timeline, closing, form). The years and the email stay LTR.
- The form sends the visitor's language in a hidden field called `language`.

## Website Developer projects (inside the first door)

The first door's room shows three full-width project previews, in this order:
01 Shaheen Money, 02 Hamada, 03 Rekya. The list is `PROJECTS.web` in `script.js`.

Each project has one cover image (16:9 works best; a square one is shown whole):

    images/projects/shaheen-money.webp
    images/projects/hamada.webp
    images/projects/rekya.webp

To replace one, keep the file name (or change `shot`, `w`, `h`, `fit` in `script.js`).
If a file is missing, its frame shows the project name and "Screenshot goes here"
(no fake preview). Descriptions live in `i18n.js` (`work.shaheen`, `work.hamada`,
`work.rekya`) in English and Arabic.

## Photographer films (inside the second door)

`PROJECTS.photo` in `script.js`, in this order:
01 Problems of Expats — Part 1 → `media/expats-part-1.mp4`, thumbnail `images/films/expats-part-1.webp`
02 Problems of Expats — Part 2 → `media/expats-part-2.mp4`, thumbnail `images/films/expats-part-2.webp`
03 Upcoming Project — Coming Soon card (no video)

The original files were vertical phone exports with the landscape film in the
middle and black bars above and below. The bars were trimmed (nothing of the
picture was cut) and the films re-encoded as web MP4 (H.264 + AAC, fast start):
Part 1 1920×1078, Part 2 720×404 (its original resolution).
Videos load only when Play is pressed, never autoplay, and playing one pauses
the other. Leaving the room pauses them too. Texts: `film.*` keys in `i18n.js`.
