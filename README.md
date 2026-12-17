# DBT4Lebanon website

A static website (plain HTML, CSS and JavaScript, no build step) for the DBT community in Lebanon.

| Page | File |
| --- | --- |
| Home: what DBT is, its four skill pillars, origins, people-reached counter, AUBMC affiliation | `index.html` |
| About Us: the community and Dr. Dinah Ayna | `about.html` |
| LoveStream: monthly giving story with the red-string animation, and the Donate Now form (`#donate`) | `lovestream.html` |

To preview the site, open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

## Hero video

`assets/video/hero.mp4` is a 35-second, 1920×1080 composite of five Pexels clips (Pexels license, free to use), joined with crossfades and faded in and out so it loops smoothly. It has no audio. `hero-poster.jpg` shows while it loads.

## Before launch

- **People-reached number:** set `data-count="500"` in `index.html` to the confirmed figure. 500 is a placeholder; no public figure was found.
- **Payments:** add your checkout links to `PAYMENT_LINKS` in `js/donate.js` (for example Stripe Payment Links or PayPal). Until then the form charges nothing and shows a thank-you message.
- **Dr. Ayna's photo:** replace the placeholder block in `about.html` (marked `TODO`) with a photo used with her permission.
- **Review content:** the About page uses Dr. Ayna's public AUB bio and the AUBMC DBT Program page. Have her or the team confirm it before publishing.
