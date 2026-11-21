# Avasri Admin — WCAG 2.2 AA implementation checklist

This checklist is a development control, not a declaration of conformance. WCAG conformance requires evaluating complete pages, responsive states, content, and user journeys.

## Implemented in this Phase 2 overlay

- Semantic `header`, `nav`, `main`, heading, and link structures.
- A keyboard-visible skip link to the main content landmark.
- `aria-label` for the navigation landmark and icon-only controls.
- `aria-current="page"` for the active route.
- Mobile navigation close control; MUI temporary Drawer supplies modal focus management, Escape handling, and focus restoration. Verify these behaviors in the running app and supported browsers.
- Visible focus styling for interactive MUI and native controls.
- Navigation and icon controls have 44px minimum dimensions as a usability target (above WCAG 2.2 AA's 24px minimum in applicable cases).
- Reduced-motion preference support.
- Conservative theme text and action colors; verify every actual text/background pairing using a contrast analyzer.
- No fictitious live dashboard metrics.

## Required manual and automated verification before release

- Keyboard-only traversal: Tab, Shift+Tab, Enter, Space, Escape.
- Focus order is logical; focused controls are not hidden behind sticky UI.
- Mobile drawer opens, traps focus appropriately, closes with Escape and restores focus to its trigger.
- Screen-reader review with VoiceOver on macOS and at least one supported Windows screen reader/browser combination where feasible.
- Contrast review for normal text (4.5:1), large text (3:1), meaningful non-text UI and focus indicators (3:1 against adjacent colors where required).
- Reflow at 320 CSS px and zoom to 200%/400% without loss of content or functionality, consistent with applicable WCAG criteria.
- All routes have meaningful document titles, one clear primary heading, and useful page descriptions.
- Forms (when introduced) have programmatic labels, instructions, error identification, and focus/error announcements.
- Charts (when introduced) have a concise text summary or accessible data table.
- Test with axe or an equivalent automated checker, then manually inspect findings. Automated scans do not prove WCAG conformance.

## References

- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- WAI understanding documents: https://www.w3.org/WAI/WCAG22/Understanding/
- WAI keyboard guidance: https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html
- WAI focus visible: https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html
