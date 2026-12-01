# Changelog (staging pushes)

- **v20 (2026-12-01):** the same smooth scroll as Sean's La Motte build. Lenis 1.3.28 is now bundled (`assets/js/lenis.min.js`) instead of 1.1.13 from a CDN, with his default glide (lerp 0.1), his Lenis CSS rules, and the sideways photo rows left to scroll natively. Pop-ups and the menu still freeze the page. Tested locally: smooth wheel glide, 43 pop-ups at 1440 and 500 px with no errors, pop-up text scrolls while the page stays still, page scrolls again after closing. Not tested on a real phone, Safari or Windows Chrome.

- **v19 (2026-12-01), first push:** the full rebuild. Umoya moved from ResRequest and SiteMinder to Nightsbridge, so all four Book Now buttons (header, phone menu, rooms, Plan Your Stay) open https://book.nightsbridge.com/40569. Includes the v18 Photoshop-upscaled photos. Tested locally: links, no console errors, no broken photos, no sideways scroll. Not tested on a real phone or Windows Chrome.
