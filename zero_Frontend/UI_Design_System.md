# Sonyc Frontend UI/UX Design System & Architecture

This document breaks down the UI structure, design patterns, and aesthetic choices of the Sonyc Frontend application. It is designed to serve as a blueprint for replicating this modern, "Mission Control" style interface in other projects.

## 1. Core Aesthetic & Theming

The application utilizes a sleek, modern, tech-forward aesthetic characterized by glassmorphism, subtle glowing gradients, and bento-box layouts.

### 1.1. Color Palette (HSL Variables)
The project uses HSL (Hue, Saturation, Lightness) variables for highly flexible theming, enabling seamless light and dark modes.
- **Primary Accent**: A vibrant, high-contrast lime/green (`hsl(82, 98%, 45%)`).
- **Backgrounds**: Near-black for dark mode (`hsl(240, 6%, 6%)`) and near-white for light mode (`hsl(0, 0%, 99%)`).
- **Card/Surface**: Slightly elevated lightness from the background to create depth.
- **Contextual Accents** (Chat Types):
  - YouTube: Red (`hsl(0, 72%, 51%)`)
  - Web: Blue (`hsl(217, 91%, 60%)`)
  - Git: Purple (`hsl(265, 89%, 61%)`)
  - PDF: Orange (`hsl(25, 95%, 53%)`)

### 1.2. Typography
A distinct pairing of sans-serif fonts creates a hierarchy between UI elements and readable content.
- **Headings/Display (`font-headline`)**: *Space Grotesk* - Used for large titles, logos, and stylized UI text.
- **Body/Readability (`font-body`)**: *Inter* - Used for paragraphs, chat messages, and standard UI components.
- **Monospace**: Standard system mono for code blocks and technical metadata.

## 2. Layout Structures

### 2.1. The Bento Grid System
The core layout pattern for landing pages and dashboards is the **Bento Grid**.
- Uses CSS Grid (`grid-template-columns`) adjusting from 1 column (mobile) to 2 (tablet) to 4 (desktop).
- **Cards (`.bento-card`)**: Sharp, clean cards with a 1px border.
- **Interactive Glow (`.card-glow`)**: A pseudo-element that creates a subtle, cursor-tracking radial gradient glow on hover.

### 2.2. Glassmorphism Navbars & Headers
- **`.nav-glass`**: Utilizes heavy backdrop filters (`backdrop-filter: blur(16px) saturate(1.4)`) paired with a semi-transparent background color to create a frosted glass effect.
- Headers are often sticky or fixed with bottom borders to separate them from the scrolling content beneath.

### 2.3. Chat Interface Structure
- **Sidebar (`app-sidebar.tsx`)**: Collapsible panel containing a scrollable list of chats. Active chats are highlighted with a colored accent border on the left (`.accent-border-left`) depending on the chat type.
- **Main Chat View (`chat-view.tsx`)**: 
  - **Empty State**: Displays a welcome message and a bento grid of available "ingestion sources" (Normal, YouTube, Web, Git, PDF).
  - **Active State**: Contains the message history (`chat-messages`) and a bottom-docked input field (`chat-input`).
- **Custom Scrollbars (`.chat-scrollbar`)**: Minimalist scrollbars with hidden tracks and rounded, semi-transparent thumbs.

## 3. Backgrounds & Ambient Effects

- **Dot Grid (`.dot-grid`)**: A fixed, full-screen background overlay of tiny dots, masked with a radial gradient to fade out towards the edges, creating depth without clutter.
- **Ambient Gradients (`.home-gradient`, `.chat-gradient`)**: Large, soft radial gradients placed at specific coordinates (e.g., top-center or bottom-right) using the primary color at a very low opacity (e.g., `4% - 8%`).

## 4. Animations & Micro-Interactions

The UI feels "alive" due to an extensive system of CSS animations and React-based scroll reveals.

### 4.1. Page Load & Scroll Reveals
- **Scroll Reveal Hooks**: Components use an Intersection Observer (`useScrollReveal`) to trigger animations when scrolled into view.
- **Staggered Entrances**: Elements within a section (like bento cards or hero text) have incremental transition delays (e.g., `delay + currentIdx * 35ms`).
- **Reveal CSS Classes**: Elements start with `opacity: 0` and `transform: translateY(16px)` or `scale(0.97)` and transition to fully visible via classes like `.reveal`, `.reveal-scale`.

### 4.2. Chat & AI Indicators
- **Typing Indicator (`.typing-indicator`)**: Three bouncing dots with staggered animation delays.
- **Equalizer Streaming (`.equalizer-bar`)**: Bouncing vertical bars simulating a voice/data equalizer to indicate active AI generation.
- **Status Pulse (`.status-pulse`, `.chat-status-dot`)**: A small dot with a radiating ripple effect to indicate "Online" or "System Active" states.

### 4.3. Text & Content Animation
- **Letter Snap (`.letter-snap`)**: Hero text letters individually animate in with randomized rotation and jitter, settling into place (`letter-snap-anim`).
- **Number Count-Up (`useCountUp`)**: Numeric statistics smoothly count up from zero to their target value over a set duration.
- **Gradient Text (`.gradient-text`)**: Text with a shifting linear gradient background clipped to the text itself.

## 5. Hand-Crafted Prose (LLM Output Styling)
Instead of relying on generic typography plugins, the application uses custom CSS (`.prose`) to perfectly format the AI's markdown output.
- Custom line heights (`1.75`) and font sizes (`0.9375rem`) for optimal readability.
- Specific margin spacing for paragraphs, headings, and lists.
- Hand-styled code blocks, tables, and blockquotes that fit the overall dark/light theme.

## 6. Component Blueprint Summary
To recreate this UI in a new project, follow these steps:
1. **Setup Tailwind & CSS**: Copy the `:root` and `.dark` variables from `globals.css`. Implement the `.bento-card`, `.nav-glass`, and `.dot-grid` utility classes.
2. **Fonts**: Import Inter and Space Grotesk via `next/font/google` and assign them to CSS variables.
3. **Layout Shell**: Create a main wrapper with the ambient gradient and dot-grid background.
4. **Build Bento Components**: Create reusable card components that utilize the hover glow effects.
5. **Implement Animations**: Copy the keyframes (`reveal-up`, `equalizer-bounce`, `status-pulse`) and create an Intersection Observer hook for scroll reveals.
