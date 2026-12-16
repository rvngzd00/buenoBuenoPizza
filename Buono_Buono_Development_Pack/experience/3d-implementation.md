# Rendering decision
| Method | Visual fidelity with present assets | Cost/risk | Decision |
|---|---|---|---|
| True WebGL/Three.js | Low without scanned food mesh | GPU, texture, load, Safari | Reject demo |
| Photogrammetry/PBR | Potentially high with real capture | Expensive, requires owner | Future only |
| Image sequences | High with controlled turntable | Many frames, download | Not needed |
| Layered 2.5D | High from standardized overhead photos | Low; simple transforms | Selected |
| GSAP + CSS perspective | Controlled shallow depth | Low, accessible | Use modestly |
| Hybrid WebGL | Can add real material | Unnecessary for current scope | Optional later |
Implement CSS stage with local alpha WebP, static ceramic radial surface, CSS shadow using fixed geometry, and GSAP transitions. Keep pizza near ~76–82% stage diameter, no clipping. No WebGL dependency means fallback is inherent. If approved capture permits real mesh later, isolate renderer behind scene adapter and preserve same controls/data and static fallback. No fake 3D renderer claim.
