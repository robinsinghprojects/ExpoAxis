# ExpoAxis static website

This is a static export of the original PHP site. The PHP templates have been rendered to HTML; the original CSS, JavaScript, and image assets are included.

## Publish with GitHub Pages

1. Upload the contents of this folder to the root of a GitHub repository.
2. In the repository, open **Settings → Pages**. Select **Deploy from a branch**, choose `main` and `/(root)`, then save.
3. The included `CNAME` configures `www.expoaxis.com` when Pages is enabled. In the Arsys DNS zone, point `www` to `robinsinghprojects.github.io` with a CNAME. Point the apex domain (`@`) to GitHub Pages with A records for `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`. Keep email MX/TXT records.
4. After DNS has propagated, enable **Enforce HTTPS** in Pages settings.

The contact form opens the visitor's email app with the enquiry details addressed to `robin.singh@expoaxis.com`. The visitor must send the email from that app; no form API or server-side email service is used. Pages serves static files only.

The homepage includes a scroll-controlled isometric stand-build scene. It loads a pinned GSAP/ScrollTrigger pair from jsDelivr; without the CDN or with reduced motion, the complete finished stand remains visible.
