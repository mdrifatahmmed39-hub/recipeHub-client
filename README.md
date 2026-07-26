# RecipeHub — Client

A modern recipe sharing platform built with **Next.js 14**, **Tailwind CSS**, and **Framer Motion**. Users can discover, create, share, and purchase recipes. Premium membership unlocks unlimited recipe uploads via Stripe payments.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 14 (App Router) | React framework with SSR/CSR |
| Tailwind CSS | Utility-first styling |
| Framer Motion | Animations |
| Better Auth | Authentication (Email + Google OAuth) |
| Stripe Checkout | Payment processing |
| ImgBB API | Image upload |
| SweetAlert2 | Toast notifications & modals |
| React Icons | Icon library |

---

## Features

- **Authentication** — Email/password login, Google OAuth, JWT stored in HTTPOnly cookie
- **Password Rules** — Minimum 6 characters, one uppercase, one lowercase
- **Dark / Light Theme** — Persistent toggle with system preference detection
- **Browse Recipes** — Category filter, search, server-side pagination
- **Recipe Details** — Like, Favorite, Report, Purchase (Stripe)
- **User Dashboard** — My Recipes, Add Recipe, Favorites, Purchased Recipes, Profile
- **Premium Membership** — Stripe Checkout ($9.99), unlimited recipe uploads
- **Recipe Purchase** — Buy individual recipes ($1.99) via Stripe
- **Admin Dashboard** — Manage Users, Recipes, Reports, Transactions
- **Fully Responsive** — Mobile-first design

---

## Pages

| Route | Access |
|---|---|
| `/` | Public |
| `/browse` | Public |
| `/browse/[id]` | Public |
| `/login` | Public |
| `/register` | Public |
| `/payment-success` | Public |
| `/dashboard` | Protected |
| `/dashboard/my-recipes` | Protected |
| `/dashboard/add-recipe` | Protected |
| `/dashboard/favorites` | Protected |
| `/dashboard/purchased` | Protected |
| `/dashboard/profile` | Protected |
| `/dashboard/admin/*` | Admin only |

---

## Environment Variables

Create a `.env` file in the `/client` root:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key

BETTER_AUTH_SECRET=your_random_secret_minimum_32_chars
NEXTAUTH_URL=http://localhost:3000
MONGODB_URI=your_mongodb_connection_string

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Project Structure

```
client/
├── app/
│   ├── browse/
│   │   ├── page.jsx          # Browse all recipes
│   │   └── [id]/page.jsx     # Recipe details
│   ├── dashboard/
│   │   ├── page.jsx          # Dashboard overview
│   │   ├── layout.jsx        # Dashboard sidebar layout
│   │   ├── add-recipe/       # Add new recipe
│   │   ├── my-recipes/       # Manage own recipes
│   │   ├── favorites/        # Saved favorites
│   │   ├── purchased/        # Purchased recipes
│   │   ├── profile/          # Edit profile
│   │   └── admin/            # Admin pages
│   ├── login/page.jsx
│   ├── register/page.jsx
│   ├── payment-success/page.jsx
│   ├── layout.jsx            # Root layout
│   ├── page.jsx              # Home page
│   ├── not-found.jsx         # 404 page
│   ├── loading.jsx           # Global loader
│   ├── error.jsx             # Error boundary
│   └── globals.css           # Global styles + dark mode
├── components/
│   ├── auth/AuthProvider.jsx  # Auth context
│   └── layout/
│       ├── Navbar.jsx
│       ├── Footer.jsx
│       └── MainLayout.jsx
├── lib/
│   ├── axios.js              # Native fetch API wrapper
│   ├── auth-client.js        # Better Auth client
│   ├── motion.js             # Framer Motion variants
│   ├── sweetalert.js         # Toast helpers
│   └── imgbb.js              # Image upload
├── middleware.js             # Route protection
└── tailwind.config.js
```

---

## Database Collections

| Collection | Purpose |
|---|---|
| `users` | User accounts, roles, premium status |
| `recipes` | All recipes with metadata |
| `favorites` | User-recipe favorites mapping |
| `likes` | Like tracking (one per user per recipe) |
| `reports` | Recipe reports from users |
| `payments` | Stripe payment records |

---

## Admin Credentials (Development)

Set up an admin user by manually setting `role: "admin"` in MongoDB for the desired user document.

---

## Live Link - 
