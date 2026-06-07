# CODE EXPLAIN — English cheat-sheet (easy to remember)

Short, step-by-step explanations for each project file.

1) `app.js`
- Purpose: the server core. Connects to MySQL and defines routes.
- Update DB credentials in `app.js` if your MySQL user/password differs.
- It can create or ensure `users`, `categories`, and `items` tables exist (seed.sql provides initial data).
- Routes overview:
  - `GET /signup` — show signup form
  - `POST /signup` — insert new user into `users`
  - `GET /login` — show login form
  - `POST /login` — verify user credentials
  - `GET /shoppingcart` — load categories and items and render the shopping page
  - `POST /add-item` — add a new item into `items`
- Tip: Do not store plaintext passwords in production. Use `bcrypt` to hash passwords, then use sessions or JWT for login state.
  - `bcrypt` stores a secure hash of the password instead of plain text.
  - Example: store `hashedPassword = bcrypt.hashSync(password, 10)` in the database.
  - A session keeps the user logged in on the server side.
  - `JWT` (JSON Web Token) is a signed token sent to the browser to prove the user is authenticated.

2) `signup.html`
- Purpose: user registration form that POSTs to `/signup`.
- Fields: `name`, `email`, `password`.
- Behaviour: browser sends form data to the server; server inserts the user into `users` and should redirect to login on success.

3) `login.html`
- Purpose: user login form that POSTs to `/login`.
- Fields: `email`, `password`.
- Behaviour: server checks `users` table and redirects to `/shoppingcart` on success.
- Reminder: switch to hashed password comparison using `bcrypt` before production.

4) `shoppingcart.html` (server-generated)
- Purpose: display categories and items; allow users to select quantities and view totals.
- Data: server populates the page from the `categories` and `items` tables (so run `seed.sql` first).
- Client JS: calculates line totals and grand total; can post purchases or call `/add-item` for adding products.

5) `package.json`
- Purpose: dependency manifest and start script.
- Key deps: `express`, `mysql2`. Start with `npm install`, then `npm start`.

6) `seed.sql`
- Purpose: creates `shoppingcart` database and the `users`, `categories`, and `items` tables and inserts initial data.
- Run it with:
  ```bash
  mysql -u root -p < C:\login\seed.sql
  ```
  or inside MySQL client:
  ```sql
  SOURCE C:/login/seed.sql;
  ```

7) `README.md`
- Purpose: quick setup and run instructions, seed steps, route list, and notes about security.

Quick reminders
- Run `seed.sql` before visiting `/shoppingcart` so items and categories exist.
- Verify DB credentials in `app.js`.
- Add password hashing and session handling for production use.

Next improvements you may want me to add:
- Add `bcrypt` password hashing and update signup/login to use hashed passwords.
- Add session support or JWT-based authentication.
- Add JSON API endpoints for categories and items to support AJAX frontends.
