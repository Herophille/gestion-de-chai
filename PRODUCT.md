# Product

## Register

product

## Users

Distillery operators and managers working at fixed workstations in good lighting, on a local network. They use the app throughout the workday to track barrel stock. Context: focused, production-oriented work — filling schedules, stock checks, annual inventory. Not browsing; executing precise tasks.

## Product Purpose

Internal tool for a distillery to manage cask stock end-to-end: tracking barrel locations, filling operations (entonnage), transfers, movements, blends (assemblage), and annual CSV inventory. All data lives on one local server; multiple workstations connect via IP. All interface text in French (decimal separator: comma). Operations are immutable — corrections are new operations, never edits.

## Brand Personality

Sobre, précis, professionnel. The interface should feel like a well-maintained logbook: trustworthy, undecorated, every element purposeful. Not sterile — there is craft behind the product being tracked — but the tool itself does not perform that craft; it records it faithfully.

## Anti-references

- Consumer wine-app aesthetics: warm beige/cream, cork textures, serif-led heritage feel
- Dashboard startup SaaS: gradient cards, metric heroes, glassmorphism
- Anything that decorates over informs

## Design Principles

1. **Information before decoration** — operators need data density. No padding added for visual comfort at the cost of visible information.
2. **Precision by default** — French locale throughout; codes over names in display (emplacement as `CP·A·HH·14`, not "Cave principale, rangée A"); numbers always with correct units.
3. **Trust the operator** — non-blocking warnings for edge cases (occupied slot, etc.), not patronizing locks. The professional knows their context.
4. **Immutability as narrative** — history is append-only; the UI communicates this clearly. Viewing old operations feels like reading a ledger, not a feed.
5. **Local-first simplicity** — no internet dependency; no auth complexity; fast on LAN.

## Accessibility & Inclusion

WCAG AA as baseline. Interface is desktop-first (fixed workstation, good lighting). Reduced-motion support for any animations.
