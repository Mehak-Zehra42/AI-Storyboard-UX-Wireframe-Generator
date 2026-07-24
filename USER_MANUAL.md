# WireFlow AI - User Operating Manual

Welcome to **WireFlow AI**, the interactive tool for generating, customizing, and exporting UX storyboard user journeys. This guide walks you through the step-by-step workflow to translate product ideas into professional presentations.

---

## 🛠️ Step 1: Set Up your Gemini API Key

Before generating a storyboard, you must link your Google Gemini API Key.

1. Click on the **API Key** button in the top-right corner of the header (or click **Configure Key** inside the Credentials Bento block at the bottom right).
2. Paste your Google Gemini API Key into the password field.
   - *If you do not have an API key, click the link inside the modal to retrieve one free from the Google AI Studio.*
3. Click **Save Key**.
   - Your key is saved locally in your browser's secure `localStorage` database. The status widget will change to show a green connection indicator.

---

## ✍️ Step 2: Input your App Concept

1. Locate the **AI Prompt Studio** bento card on the right-hand panel.
2. Enter a description of your app or service idea in the prompt textarea.
   - *Tip:* Be specific! Describe your core audience and key steps. Example: *"A mobile app for pet owners to schedule professional dog grooming sessions, track grooming status in real-time, and make contactless payments."*
   - *Or, click on one of the examples (e.g., "Bakery Order Dashboard") to load a pre-made prompt immediately.*
3. Select your preferred model (e.g., `Gemini 2.5 Flash` for quick rendering or `Gemini 1.5 Pro` for detailed descriptions).
4. Click **Generate Storyboard**.
   - A loading animation will trigger. The AI will formulate a 5-step journey structure, custom copywriting, and responsive layout wireframes.

---

## 🧭 Step 3: Navigating your Storyboard Steps

Once generated, the horizontal timeline stepper will appear at the top of the workspace.
- The timeline shows your 5 steps chronologically, linked by directional chevrons (`→`).
- Click on any step card in the timeline to load its visual mockup into the active viewport canvas.
- The active step card will glow, and its metadata (badge, title, description, and user action details) will load in the properties block.

---

## 🎨 Step 4: Customizing the Wireframe Mockup

Each step wireframe is fully interactive and customizable:

### 1. Edit Copy Inline
- Click directly on any text inside the mockup device frame (headlines, body text, buttons, grid item labels, navigation links, or statistics metrics).
- Type your custom text. Click outside or press `Enter` to save the value. The application automatically maps the change back to the project JSON.
- You can also click and edit the **Screen Title**, **Screen Description**, and **User Directions** text in the right-side properties bento card.

### 2. Rearrange Layout blocks
- **Drag-and-Drop:** Click and hold any segment inside the device mockup frame, then drag it up or down to rearrange sections visually.
- **Bento Panel Arrows:** Look at the **Layout Modules** bento card on the right. Each block (e.g., Hero, Features, Header) is listed. Click the up/down arrow buttons on any block to move it, or the red trash icon to delete it.
- **Mockup Overlays:** Hover over any block in the mockup frame to reveal the control bar overlay. Click the up/down arrows or the trash icon directly from the preview.

### 3. Append New Modules
- Click **Add Wireframe Block** at the bottom of the Layout Modules list.
- Choose a component number from the prompt list (e.g., `header`, `hero`, `form`, `cart_summary`, `dashboard`, `success`).
- The new module will append to the bottom of the device, populated with custom wireframe placeholder details, ready for editing.

---

## 📱 Step 5: Testing Responsive Sizes

Test your wireframe layouts on different viewports:
- Toggle the viewport buttons above the mockup frame: **Desktop**, **Tablet**, and **Mobile**.
- The mockup container will smoothly transition its aspect ratio to simulate physical device viewports, wrapping layouts inside responsive columns.

---

## 🕸️ Step 6: Storyboard Flow Canvas (Bird's Eye View)

To view the entire storyboard at once:
- Click the **Storyboard Flow** tab at the top-right of the canvas.
- The workspace will render all 5 steps side-by-side inside miniature mockups connected with SVG transition paths.
- Click on any preview card to open its editor focus window.

---

## 📥 Step 7: Exporting your Storyboard to PDF

When your user flow presentation is ready:
- Click the **Export PDF** button in the header.
- A loading status overlay will appear while compilation renders landscape vectors in the background.
- Your browser will automatically download a clean, multi-page, landscape A4 presentation deck: `<project-name>-storyboard.pdf`.
- Each slide contains step-by-step descriptions, user action flow guidelines, and high-fidelity monochrome wireframe mockups.
