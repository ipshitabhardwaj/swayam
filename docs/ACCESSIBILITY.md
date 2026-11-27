# Swayam — Accessibility

## Design Principles

Swayam is designed with accessibility as a core requirement, not an afterthought.

## Implemented Accessibility Features

### Voice Interaction
- Voice as primary interaction mechanism
- Adaptive silence thresholds for speech differences
- Spoken responses for all important actions
- Repeat and slower playback commands
- Explicit spoken confirmation before execution

### Visual Accessibility
- High-contrast mode
- Adjustable text size (small, medium, large)
- Large touch targets (minimum 44px)
- No colour-only status indicators
- Visible focus indicators
- Reduced-motion support

### Screen Reader Support
- Semantic HTML structure
- ARIA live regions for status updates
- Descriptive aria-labels
- Role attributes on interactive elements
- Meaningful alt text

### Keyboard Navigation
- Full keyboard navigation support
- Visible focus states
- Logical tab order
- Skip-to-content capability

### Alternative Input
- Text input available alongside voice
- Touch-friendly button sizes
- Click alternatives for all voice commands

## WCAG 2.2 Considerations

We target WCAG 2.2 AA principles where applicable. We do not claim full compliance without formal testing, but we have implemented:
- Sufficient colour contrast ratios
- Keyboard operability
- Focus management
- Error identification
- Status messages via ARIA live regions
- Meaningful content structure
