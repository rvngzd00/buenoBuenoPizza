# Frontend structure
```
src/
  app/App.jsx, LocaleProvider.jsx
  components/Header.jsx, Footer.jsx, ButtonLink.jsx
  sections/Hero.jsx, SignatureStage.jsx, Menu.jsx, Story.jsx, Visit.jsx
  hooks/useProductTransition.js, useReducedMotion.js, useActiveSection.js
  data/restaurantRepository.js, localRepository.js, validate.js
  styles/tokens.css, base.css, layout.css, components.css, motion.css
  assets/ (authorized demo assets)
```
Repository returns normalized restaurant/menu/feature DTOs; components never hardcode prices or contact. Locale state stores supported locale only, updates document.lang and all labels; keep selected product ID. Use CSS grid and container queries only when fallback tested. GSAP dynamic import acceptable if first state static. `useLayoutEffect` only for GSAP scoped context; `useEffect` cleanup listeners/observer. Accessibility: native elements, skip link, focus ring. Unit tests for money formatting, data validation, transition reducer and locale parity. Playwright for real rendering. No custom router required for anchor page; add production locale routes deliberately.
