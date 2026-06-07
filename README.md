# Shoppingcart (simple Node + MySQL)

Short, easy-to-remember setup and run steps for this project.

## Prerequisites
- Node.js (14+)
- MySQL server (local or remote)

## Quick Setup

1. Import the database schema and seed data (run this first):

```bash
mysql -u root -p < C:\login\seed.sql
```

Or inside the MySQL client:

```sql
SOURCE C:/login/seed.sql;
```

2. Check/update database credentials in `app.js` (host/user/password/database).

3. Install dependencies and start the server:

```powershell
cd C:\login
npm install
npm start
```

4. Open the app in your browser:
- Signup: http://localhost:3000/signup
- Login:  http://localhost:3000/login
- Shopping: http://localhost:3000/shoppingcart

## Quick DB checks
Run these after importing `seed.sql` to confirm data:

```sql
USE shoppingcart;
SELECT COUNT(*) FROM categories;
SELECT COUNT(*) FROM items;
SELECT * FROM items LIMIT 10;
```

## Routes (what they do)
- `GET /signup` — show signup form
- `POST /signup` — create user (saved to `users`)
- `GET /login` — show login form
- `POST /login` — authenticate user
- `GET /shoppingcart` — show categories + items from DB
- `POST /add-item` — add a new product (items table)

## Important notes
- `seed.sql` creates `shoppingcart` database plus `users`, `categories`, and `items` tables. Run it before hitting `/shoppingcart`.
- Current `app.js` stores passwords in plaintext — add hashing (bcrypt) and session management before production.
- Update DB credentials in `app.js` to match your MySQL user and password.

## Next recommended improvements
- Hash passwords (`bcrypt`) and add sessions or JWTs.
- Persist carts/orders to a new `orders` table.
- Add JSON API endpoints for AJAX-driven UI.

If you want, I can: add password hashing + sessions, create JSON endpoints, or run the seed automatically from `app.js` (tell me which).
