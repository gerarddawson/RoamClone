# Design Guidelines: Personal Roam Research Clone

## Design Approach

**Selected Approach:** Design System Approach (inspired by Linear + Notion aesthetics)

**Justification:** This is a utility-focused productivity tool where efficiency, learnability, and content clarity are paramount. The application handles information-dense content (text, links, notes) and requires stability over trendy visual treatments. Users need to focus on writing and connecting ideas without visual distractions.

**Key References:**
- Linear: Clean typography, subtle interactions, excellent dark mode
- Notion: Content-first layout, minimal chrome, clear hierarchy
- Obsidian: Developer-friendly, dark theme mastery

**Design Principles:**
1. Content First: UI chrome recedes, text and links take center stage
2. Cognitive Clarity: Clear visual hierarchy for navigation, editing, and connections
3. Subtle Sophistication: Refined details without distraction
4. Performance Feel: Instant feedback, smooth transitions (minimal animations)

## Core Design Elements

### A. Color Palette

**Dark Mode (Primary):**
- Background Primary: 220 13% 9% (deep charcoal)
- Background Secondary: 220 13% 12% (slightly lighter panels)
- Background Tertiary: 220 13% 15% (hover states, subtle elevation)
- Border Subtle: 220 13% 20%
- Border Default: 220 13% 25%
- Text Primary: 220 10% 95% (crisp white for body text)
- Text Secondary: 220 10% 65% (muted for metadata)
- Text Tertiary: 220 10% 45% (subtle UI labels)
- Accent Primary: 210 100% 60% (bright blue for links and primary actions)
- Accent Hover: 210 100% 65%
- Success: 142 76% 45% (for confirmations)
- Warning: 38 92% 50% (for destructive actions)

**Light Mode:**
- Background Primary: 0 0% 100%
- Background Secondary: 220 13% 97%
- Background Tertiary: 220 13% 94%
- Border Subtle: 220 13% 90%
- Border Default: 220 13% 85%
- Text Primary: 220 13% 15%
- Text Secondary: 220 10% 40%
- Text Tertiary: 220 10% 55%
- Accent Primary: 210 100% 50%
- Accent Hover: 210 100% 45%

### B. Typography

**Font Families:**
- UI/Navigation: Inter (Google Fonts) for all UI chrome, buttons, labels
- Editor/Content: JetBrains Mono (Google Fonts) for note editing area
- Preview/Reading: -apple-system, BlinkMacSystemFont, 'Segoe UI' for rendered content

**Type Scale:**
- Display (Note Title): 32px / 2rem, font-weight 700, letter-spacing -0.02em
- Heading: 20px / 1.25rem, font-weight 600
- Body (Editor): 16px / 1rem, font-weight 400, line-height 1.6
- UI Labels: 14px / 0.875rem, font-weight 500
- Small (Metadata): 13px / 0.8125rem, font-weight 400, text-secondary color

**Reading Optimization:**
- Editor max-width: 720px for optimal reading
- Line height: 1.6 for body text, 1.4 for headings
- Paragraph spacing: 1em between paragraphs

### C. Layout System

**Spacing Primitives:** Use Tailwind units of 2, 3, 4, 6, 8, 12, 16 consistently (e.g., p-4, m-8, gap-6)

**Three-Column Grid:**
- Left Sidebar: 280px fixed width, collapsible to 64px (icon-only)
- Main Editor: Flexible (flex-1), max-width 1200px with centered content
- Right Panel: 320px fixed width, collapsible

**Vertical Rhythm:**
- Section padding: py-6 for dense areas, py-8 for breathing room
- Component spacing: gap-4 between related items, gap-8 between sections
- Header/Footer: h-16 fixed height

**Responsive Breakpoints:**
- Mobile (<768px): Single column, full-width editor, hamburger menu for sidebar
- Tablet (768px-1024px): Two-column (sidebar + editor, hide right panel)
- Desktop (>1024px): Full three-column layout

### D. Component Library

**Navigation:**
- Top Bar: Fixed height (h-16), blur background (backdrop-blur-sm bg-opacity-80), subtle border-bottom
- Sidebar Items: p-3 rounded-md hover states with bg-tertiary, active state with subtle accent-primary left border (border-l-2)
- Collapsible Toggle: Smooth 200ms transition, icon rotation

**Buttons:**
- Primary: bg-accent-primary, text-white, px-4 py-2, rounded-md, hover brightness increase
- Secondary: bg-secondary, text-primary, border-default border, same padding
- Ghost: No background, hover bg-tertiary, text-secondary
- Icon-only: p-2, rounded-md, hover bg-tertiary

**Form Elements:**
- Note Title Input: Borderless, text-display size, bg-transparent, focus outline-accent-primary (2px offset)
- Content Textarea: Monospace font, borderless, bg-transparent, full-height, focus subtle glow
- Search Input: bg-secondary, border-subtle, rounded-lg, px-4 py-2, focus ring-2 accent-primary
- All inputs maintain dark mode consistency with proper text/background contrast

**Interactive Links:**
- [[Note Links]]: text-accent-primary, underline-offset-2, hover underline, cursor-pointer
- Backlink Context: bg-secondary, rounded-md, p-3, text-sm, hover bg-tertiary transition

**Panels & Cards:**
- Sidebar Panel: bg-secondary, border-r border-subtle
- Right Panel: bg-primary, border-l border-subtle
- Backlink Card: bg-secondary, rounded-lg, p-4, border border-subtle
- Graph Container: bg-secondary, rounded-xl, p-6

**Modals:**
- Search Modal: Centered overlay, max-w-2xl, bg-primary, border border-default, rounded-xl, shadow-2xl
- Backdrop: bg-black bg-opacity-60, backdrop-blur-sm
- Delete Confirmation: max-w-md, same treatment as search

**Graph Visualization:**
- Nodes: Circles (r=8), fill-accent-primary, stroke-width-2 for current note
- Edges: stroke-tertiary, stroke-width-1, opacity-50
- Canvas: bg-secondary, rounded-xl, min-h-400px

**Empty States:**
- Welcome Message: Centered, text-secondary, icon above text, subtle bg-tertiary rounded-xl p-8
- No Search Results: Same treatment, smaller container

### E. Animations

**Minimal Animation Strategy:**
- Sidebar Collapse: 200ms ease-in-out width transition
- Modal Open/Close: 150ms opacity + scale (0.95 to 1.0)
- Hover States: 100ms background color transitions
- No scroll-triggered animations
- No complex graph animations (static force layout only)

## Critical UI Specifications

**Sidebar Navigation:**
- Show note count badge (bg-tertiary, rounded-full, px-2, text-xs)
- Sort dropdown: Subtle, top-right of sidebar, ghost button style
- Active note: bg-tertiary, subtle left border accent-primary
- Hover: bg-tertiary smooth transition

**Note Editor:**
- Title input spans full content width, auto-focus on new note
- Content area: min-height full viewport minus header, monospace font
- Auto-save indicator: Small text-tertiary "Saved" or "Saving..." in top-right
- Split view: Editor left (monospace), Preview right (system font) with 1px divider

**Backlinks Panel:**
- Heading: text-sm font-semibold text-secondary, flex with count badge
- Each backlink: Card with note title (text-sm font-medium), snippet (text-xs text-tertiary), click to navigate
- Context highlighting: Wrap matched link in subtle bg-accent-primary/10

**Search Modal:**
- Keyboard shortcut hint: text-tertiary, text-xs, right-aligned "⌘K"
- Results list: max-h-96, overflow-auto, each result with title + snippet
- Arrow key navigation: highlight with bg-tertiary
- No results: Centered text with magnifying glass icon

**Daily Notes Navigation:**
- Previous/Next day buttons: Icon-only, ghost style, flanking date display
- Today button: Primary style, prominent in top bar
- Date format: "Wednesday, January 15, 2025" in UI labels

**Export/Import:**
- Export: Download icon button, secondary style
- Import: Upload icon button, triggers file input
- Success toast: Fixed bottom-right, bg-success, text-white, rounded-lg, 3s auto-dismiss

## Accessibility

- Focus indicators: 2px accent-primary outline with 2px offset on all interactive elements
- Keyboard navigation: Full support for tab order, arrow keys in lists, Escape to close
- ARIA labels on icon-only buttons
- Color contrast: WCAG AA minimum (4.5:1 for normal text)
- Dark mode: Maintain contrast ratios, never pure black backgrounds

## Polish Details

- Micro-interactions: Subtle scale on button press (active:scale-98)
- Skeleton loading: For initial note load, subtle pulse animation
- Icon consistency: lucide-react throughout, size-4 for inline, size-5 for buttons
- Border radius: rounded-md (default), rounded-lg (cards), rounded-xl (modals)
- Shadows: Minimal use, shadow-lg for modals only
- Consistency: Same padding/margin rhythm across all components