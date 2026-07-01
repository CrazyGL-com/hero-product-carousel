<sub>*Hero made by [@ybouane](https://x.com/ybouane).*</sub>
<p align="center">
  <img src="https://crazygl.com/heroes/hero-product-carousel/banner-full.png" alt="Product Carousel" width="640">
</p>

# @crazygl/hero-product-carousel

A centred showcase carousel for transparent product PNGs — the active product sits front and large while the previous and next peek in from the sides, dimmed and scaled. Swipe, drag, arrows or dots; products swing into frame with captions that animate in.

## Demo
[Product Carousel](https://crazygl.com/hero/product-carousel)

## Install

```bash
npm install @crazygl/hero-product-carousel
```

## Usage

```tsx
import ProductCarousel from '@crazygl/hero-product-carousel';

export default function Page() {
  return (
    <ProductCarousel
      slideCount={4}
      slide1Image="https://crazygl.com/samples/product-vase.png"
      slide1Heading="Helix Vase"
      autoplay
    />
  );
}
```

## Customise

- **Slides** — `slideCount` (1–6) plus per-slide `slideNImage` / `slideNEyebrow` / `slideNHeading` / `slideNSubtext`.
- **Layout** — `spacing` (side spread), `sideScale`, `sideOpacity`, `sideBlur`, `pointerParallax`, `tiltSides`, `floor` shadow.
- **Motion** — `duration`, `easing` (expo / smooth / back / ease), `textTransition` (fade / rise / clip / blur), `autoplay`, `interval`.
- **Style** — `bgTop` / `bgBottom` backdrop, `textColor`, `accentColor`, `showArrows` / `showDots` / `showCounter`, `headingFont` / `bodyFont`.

## Best for

- E-commerce product launches and DTC landing pages.
- Furniture, gadget, and lifestyle catalogues with clean PNG cut-outs.
- Portfolio or collection showcases that need swipe/drag navigation.



This hero is part of [CrazyGL](https://crazygl.com), a collection of production-ready WebGL, canvas, 3D, and typography effects. Every CrazyGL hero ships with an agent-ready `SKILL.md` file that helps developers and coding agents adapt the effect into custom landing pages and interactive experiences.
