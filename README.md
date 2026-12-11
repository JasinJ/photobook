# Photo Book

A password-protected, page-flipping photo book that works on phones and computers, hosted free on GitHub Pages.

The real photos and captions live in `private/`, which is never uploaded (see `.gitignore`).
`encrypt.py` turns them into encrypted files in `data/`, and only those are published.
The website asks for the password and decrypts everything inside the browser.

## Edit the book

1. Put photos in `private/images/`. Resize them to about 1200-1400px so the book loads fast on phones.
2. Edit `private/pages.json`. Each page has a photo and a caption, in order:

```json
{
  "coverTag": "Happy Birthday",
  "title": "My Love",
  "subtitle": "A little book of us",
  "coverPhoto": "images/photo-3.jpg",
  "letter": { "greeting": "Dear Birthday Girl,", "body": "...", "signoff": "Forever yours" },
  "endNote": "Happy Birthday, my love.",
  "pages": [
    { "photo": "images/photo-1.jpg", "caption": "..." },
    { "photos": ["images/photo-2.jpg", "images/photo-3.jpg"], "caption": "Up to 4 photos on one page" }
  ]
}
```

3. Lock it (one-time setup: `python -m pip install cryptography`):

```
python encrypt.py
```

It asks for the password (twice) and an optional hint shown on the lock screen.
Run it again every time you change photos, captions or the password.

If you forget the password, just run `encrypt.py` again with a new one and push.

## Preview on your computer

Double-clicking `index.html` will not work. Run this inside this folder and open http://localhost:8000:

```
python -m http.server 8000
```

## Publish

```
git add .
git commit -m "Update book"
git push
```

GitHub Pages: repo **Settings -> Pages**, **Deploy from a branch**, branch `main`, folder `/ (root)`.
The site is at `https://jasinj.github.io/photobook/`.

Never remove `private/` from `.gitignore`, and never commit the original photos.
