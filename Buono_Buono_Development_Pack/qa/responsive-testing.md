# Responsive matrix
| Width | Height reference | Key checks |
|---|---|---|
| 320 | 740 | no horizontal overflow, wrap CTAs |
| 375 | 812 | menu button, scene safe bleed |
| 390 | 844 | mobile reference, all controls |
| 430 | 932 | touch spacing and long LV labels |
| 768 | 1024 | tablet breakpoint, no cramped columns |
| 1024 | 768 | landscape, header, hero height |
| 1280 | 800 | text/scene alignment |
| 1440 | 900 | desktop reference |
| 1920 | 1080 | max content width |
| 2560 | 1080 | ultrawide max width, no stretched assets |
At each width assert document.scrollWidth≤innerWidth, visibility of CTA, no scene overflow, verify navbar active state and menu filters. Test orientation changes, 200% zoom, DPR 1/2, touch emulation and actual iOS Safari if available. Chromium/WebKit emulation does not prove real device Safari. Record NOT VERIFIED for unavailable hardware. Capture actual files for each width.
