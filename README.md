# 🛍️ brandG

**A luxury fashion store that runs entirely in your browser.**
brandG is a multi-page demo shop with a product catalog, cart, wishlist, timed sales and an admin panel for managing the storefront.

> Live demo: `https://YOUR_USERNAME.github.io/brandG/` (replace after deploying)

## ✨ Features

- **Catalog.** Search, filters and sorting across bags, shoes, clothing and accessories.
- **Cart and checkout.** Size selection, quantity controls and a simulated order.
- **Wishlist.** Save favourite items.
- **Sales.** Discounts with a countdown timer.
- **Accounts.** Sign up and log in.
- **Admin panel.** Manage products, banners, popular brands, new hits and sales.
- **Light and dark theme.** Follows the device setting, with a manual toggle.
- **Responsive.** Adapted for phones and desktops.

## 🔑 Demo admin access

| Email | Password |
| --- | --- |
| `demo@example.com` | `demo123` |

Changes made in the admin panel are saved only in your own browser.

## 🧱 Tech stack

Plain HTML, CSS and vanilla JavaScript. No backend, no database, no build step and no framework. Data is stored in `localStorage`; photos are loaded from Unsplash.

## 🚀 Run locally

Open `index.html` in a browser, or start a local server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## 🌍 Deploy to GitHub Pages

1. Create a public repository, for example `brandG`.
2. Upload all project files so that `index.html` is in the root.
3. Go to **Settings → Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then **Save**.

## 📁 Project structure

```
brandG/
├── index.html, products.html, news.html, contacts.html, admin.html
├── styles.css, features.css, dark.css, admin.css
├── catalog.js, shop.js, cart.js, auth.js, admin.js   # store logic
├── home.js, products.js, product-modal.js, news.js, contacts.js, theme.js
└── README.md
```

## ⚠️ Limitations

This is a learning project: there are no real orders or payments. Accounts live in the browser and regular user passwords are stored unencrypted, so **do not use a real password**. Client-side admin protection is not real security.

Brand names are used for demonstration only; the project is not affiliated with any brand.
