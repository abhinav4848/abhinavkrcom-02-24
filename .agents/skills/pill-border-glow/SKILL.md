---
name: pill-border-glow
description: Add or refine a continuously travelling accent glow on a pill-shaped badge, counter or button. Use for a soft taper around a rounded border, including the homepage video view counts.
---
# Pill border glow

Make a broad section of the border brighten, fade smoothly at both ends, and travel around the entire perimeter. Keep the centre, label and layout still. A small orbiting dot reads as a rolling ball. Layered stroke dashes create visible steps in the taper.

## Apply the effect

- On this homepage reuse the existing `.view-rim` markup in `public_html/homepage/index.htm` and styles in `public_html/homepage/css/style.css`. Keep a single shared animation for both counters.
- For another pill, keep the host's typography, padding, background and static border. Give it `position: relative` and a fully rounded radius. Append the decorative element inside the pill after the text. Use the existing accent and focus colours, or substitute the host theme's equivalents.
- Mask the middle out of a single continuous ring. Move a radial gradient along the centre of the ring at constant speed. Apply the glow to the outer wrapper so the mask leaves the halo visible. Check for ancestors that clip overflow.
- The example fits a 1px border and roughly 32px tall pill. For a different ring thickness, set the mask padding to the thickness and the path inset to half that. Adjust the wrapper inset to centre the ring over the static border. Keep the gradient radius near the pill height so light does not reach the opposite edge. Adjust duration for a longer perimeter.
- Keep the decoration hidden from assistive technology and independent of clicks. Preserve the existing focus indicator. Leave a static pill for reduced motion, forced colours or missing CSS support.

```html
<span class="view-rim" aria-hidden="true"><span></span></span>
```

```css
@supports (mask-composite: exclude) and (offset-path: inset(0 round 99rem)) {
    @media (prefers-reduced-motion: no-preference) and (forced-colors: none) {
        .view-rim {
            position: absolute;
            inset: -2px;
            border-radius: inherit;
            pointer-events: none;
            color: color-mix(in srgb, var(--accent) 80%, var(--focus));
            filter: drop-shadow(0 0 3px var(--accent)) drop-shadow(0 0 6px color-mix(in srgb, var(--accent) 55%, transparent));
        }
        .view-rim > span {
            display: block;
            height: 100%;
            border-radius: inherit;
            padding: 3px;
            mask: linear-gradient(white 0 0) content-box, linear-gradient(white 0 0);
            mask-composite: exclude;
            position: relative;
        }
        .view-rim > span::before {
            content: "";
            position: absolute;
            width: 4rem;
            height: 4rem;
            background: radial-gradient(closest-side, currentColor 0%,
                color-mix(in srgb, currentColor 96%, transparent) 15%,
                color-mix(in srgb, currentColor 72%, transparent) 35%,
                color-mix(in srgb, currentColor 28%, transparent) 65%,
                color-mix(in srgb, currentColor 4%, transparent) 85%, transparent);
            offset-path: inset(1.5px round 99rem);
            offset-rotate: 0deg;
            animation: rim-sweep 4s linear infinite;
        }
    }
}
@keyframes rim-sweep { to { offset-distance: 100%; } }
```

## Check in motion

Inspect the straight edges, rounded ends and loop boundary in both themes. Confirm that the fade stays continuous, the highlight follows the rim, and the label stays legible. Check different label lengths and the narrowest supported screen.
