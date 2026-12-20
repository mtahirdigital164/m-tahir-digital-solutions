# M Tahir Digital Solutions — Static Website

A luxury, responsive single-page website built with pure **HTML, CSS, and vanilla JavaScript** (zero build tools or Node dependencies required for Netlify).

No stock, placeholder, or AI-generated images are included anywhere in this project.

## Folder Structure

Place these files together in a single folder when deploying to Netlify:

```text
/
├── index.html
├── style.css
├── script.js
├── README.md
└── images/
    ├── logo.png    ← Add your ORIGINAL brand logo (navbar, loader, footer, favicon)
    └── photo.jpg   ← Add your ORIGINAL personal photo (Hero & About circular gold frames)
```

## Adding Your Original Photo & Logo

1. Save your unmodified original portrait photo as **`images/photo.jpg`**. It is displayed directly inside the circular gold frame in both the **Hero** and **About** sections using only `object-fit: cover; object-position: center top; border-radius: 50%;` (no filters, overlays, or modifications).
2. Save your original brand logo as **`images/logo.png`** (square works best).
3. Optional: if you want to attach real screenshots to your portfolio cards, save them inside `images/` and set the `data-project-image` attribute on the corresponding `.portfolio-card` in `index.html`.

## Easy Content Edits

Search for `EDITABLE:` comments inside `index.html` and `script.js` to quickly update:

- Phone & WhatsApp number (`+92 325 8468951` and `https://wa.me/923258468951`)
- Email (`mtahirdigital164@gmail.com`)
- Social media links (LinkedIn, Instagram, Facebook, GitHub)
- Stats numbers (`data-target` values in the Stats strip)
- Testimonials (names, roles, and quotes in the carousel)
- Typewriter hero phrases (top of section 5 in `script.js`)
- Download CV link (upload your PDF as `cv.pdf` and point `#download-cv-btn` to it)

## Deploy to Netlify (2 Minutes)

### Option A: Drag & Drop (Fastest)
1. Go to [app.netlify.com](https://app.netlify.com/) and sign in.
2. Open **Sites** → **Add new site** → **Deploy manually**.
3. Drag your folder containing `index.html`, `style.css`, `script.js`, and `images/` into the upload box.
4. Wait ~10 seconds — your website is live with HTTPS!

### Option B: GitHub Continuous Deployment
1. Push the folder to a GitHub repository.
2. In Netlify, choose **Add new site** → **Import an existing project**.
3. Leave **Build command** empty and set **Publish directory** to `.` (or the folder containing `index.html`).
4. Click **Deploy site**.

## Viewing Form Submissions on Netlify

The contact form is pre-configured for **Netlify Forms** (`name="contact"`, `data-netlify="true"`, hidden `form-name`, and spam honeypot). Once deployed:
1. Open your site dashboard in Netlify.
2. Go to **Forms** → **contact** to view all inquiries.
3. Optional: enable **Email notifications** under **Site settings → Forms → Form notifications**.
