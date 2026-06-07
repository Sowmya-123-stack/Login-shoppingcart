const express = require('express');
const path = require('path');
const mysql = require('mysql2');

const app = express();
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'shoppingcart'
});

app.use(express.urlencoded({ extended: true }));

// Connect to MySQL and create users table if needed
db.connect(err => {
    if (err) {
        console.error('MySQL connection failed:', err.message);
        process.exit(1);
    }

    console.log('Connected to MySQL shoppingcart database.');
    db.query(`
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL
        )
    `, err => {
        if (err) {
            console.error('Failed to create users table:', err.message);
            process.exit(1);
        }

        db.query(`
            CREATE TABLE IF NOT EXISTS categories (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL UNIQUE
            ) ENGINE=InnoDB
        `, err => {
            if (err) {
                console.error('Failed to create categories table:', err.message);
                process.exit(1);
            }

            db.query(`
                CREATE TABLE IF NOT EXISTS items (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    category_id INT NOT NULL,
                    name VARCHAR(255) NOT NULL,
                    price DECIMAL(10,2) NOT NULL,
                    UNIQUE KEY unique_item (category_id, name),
                    FOREIGN KEY (category_id) REFERENCES categories(id)
                ) ENGINE=InnoDB
            `, err => {
                if (err) {
                    console.error('Failed to create items table:', err.message);
                    process.exit(1);
                }
            });
        });
    });
});

app.get('/', (req, res) => {
    res.redirect('/login');
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/signup', (req, res) => {
    res.sendFile(path.join(__dirname, 'signup.html'));
});

app.get('/shoppingcart', (req, res) => {
    const message = req.query.message || '';

    db.execute('SELECT id, name FROM categories ORDER BY id', (err, categoriesRows) => {
        if (err) {
            return res.send('Unable to load categories.');
        }

        const query = `
            SELECT c.id AS category_id,
                   c.name AS category_name,
                   i.id AS item_id,
                   i.name AS item_name,
                   i.price
            FROM categories c
            JOIN items i ON i.category_id = c.id
            ORDER BY c.id, i.id
        `;

        db.execute(query, (err, results) => {
            if (err) {
                return res.send('Unable to load shopping data.');
            }

        const categories = {};
        results.forEach(row => {
            if (!categories[row.category_name]) {
                categories[row.category_name] = [];
            }
            categories[row.category_name].push({
                id: row.item_id,
                name: row.item_name,
                price: Number(row.price)
            });
        });

        let rowsHtml = '';
        Object.entries(categories).forEach(([categoryName, items], index) => {
            rowsHtml += `
                <div class="category">
                    <h2>${categoryName}</h2>
                    <table>
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th>Price</th>
                                <th>Quantity</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
            `;

            items.forEach(item => {
                rowsHtml += `
                    <tr>
                        <td>${item.name}</td>
                        <td>$${item.price.toFixed(2)}</td>
                        <td><input type="number" min="0" value="0" data-price="${item.price.toFixed(2)}" onchange="updateLine(this)" /></td>
                        <td class="line-total">$0.00</td>
                    </tr>
                `;
            });

            rowsHtml += `
                        </tbody>
                    </table>
                </div>
            `;
        });

        const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Shopping Cart</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            background: linear-gradient(135deg, #ffe7e7, #f2f7ff);
            color: #2b3a4b;
        }
        .page {
            max-width: 1000px;
            margin: 32px auto;
            padding: 28px;
            background: #ffffffee;
            border-radius: 24px;
            box-shadow: 0 20px 50px rgba(83, 120, 196, 0.18);
            border: 1px solid rgba(255,255,255,0.7);
        }
        .top-links {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 22px;
            gap: 16px;
        }
        h1 {
            font-size: 2.3rem;
            margin: 0;
            letter-spacing: 0.02em;
            color: #1f2d55;
        }
        p.description {
            margin: 0 0 24px;
            color: #4b5772;
            font-size: 1rem;
        }
        .top-links a {
            display: inline-block;
            padding: 10px 18px;
            background: #ff9275;
            color: #fff;
            border-radius: 999px;
            text-decoration: none;
            font-weight: 600;
            transition: transform 0.2s ease, background 0.2s ease;
        }
        .top-links a:hover {
            background: #ff6b40;
            transform: translateY(-1px);
        }
        .category {
            margin-bottom: 32px;
            padding: 18px 20px;
            border-radius: 18px;
            background: linear-gradient(135deg, rgba(255,255,255,0.95), rgba(255, 250, 235, 0.95));
            border: 1px solid rgba(58, 65, 84, 0.08);
        }
        .category:nth-of-type(2) {
            background: linear-gradient(135deg, rgba(236, 250, 255, 0.95), rgba(239, 247, 255, 0.95));
        }
        .category:nth-of-type(3) {
            background: linear-gradient(135deg, rgba(255, 241, 241, 0.95), rgba(247, 237, 255, 0.95));
        }
        h2 {
            margin: 0 0 16px;
            color: #1f3166;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 8px;
            background: transparent;
        }
        th, td {
            padding: 14px 12px;
            text-align: left;
            border-bottom: 1px solid rgba(74, 95, 121, 0.12);
        }
        th {
            background: rgba(241, 246, 255, 0.92);
            color: #33415c;
            font-weight: 700;
            letter-spacing: 0.02em;
        }
        tr:hover td {
            background: rgba(255, 235, 245, 0.3);
        }
        td:first-child {
            font-weight: 600;
            color: #2f3d65;
        }
        td:nth-child(2) {
            color: #5f6f91;
        }
        input[type="number"] {
            width: 72px;
            padding: 10px;
            border: 1px solid #d6dce8;
            border-radius: 10px;
            background: #f8faff;
            color: #1f2d55;
        }
        .summary {
            text-align: right;
            margin-top: 20px;
            font-size: 1.15rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 18px;
            flex-wrap: wrap;
        }
        .summary strong {
            font-size: 1.6rem;
            color: #1f3166;
        }
        .checkout-button {
            padding: 14px 26px;
            border: none;
            border-radius: 999px;
            background: #2f7bff;
            color: white;
            font-size: 1rem;
            cursor: pointer;
            box-shadow: 0 14px 30px rgba(47, 123, 255, 0.22);
            transition: transform 0.2s ease, background 0.2s ease;
        }
        .checkout-button:hover {
            background: #1a5fe8;
            transform: translateY(-1px);
        }
        .message {
            margin-bottom: 20px;
            padding: 16px 18px;
            border-radius: 16px;
            background: #f0f9ff;
            color: #1b4965;
            border: 1px solid #a3d5ff;
        }
        .add-item-form {
            margin-bottom: 32px;
            padding: 22px;
            border-radius: 20px;
            background: rgba(255,255,255,0.95);
            border: 1px solid rgba(127, 179, 255, 0.24);
        }
        .add-item-form h2 {
            margin-top: 0;
            color: #1f2d55;
        }
        .add-item-form label {
            display: block;
            margin-bottom: 10px;
            color: #3f4f7f;
            font-weight: 600;
        }
        .add-item-form input,
        .add-item-form select {
            width: 100%;
            padding: 12px 14px;
            margin-bottom: 16px;
            border: 1px solid #d6dce8;
            border-radius: 12px;
            background: #f8faff;
            color: #1f2d55;
            font-size: 1rem;
        }
        .add-item-form button {
            padding: 14px 24px;
            border: none;
            border-radius: 999px;
            background: #2ebf7f;
            color: white;
            font-size: 1rem;
            cursor: pointer;
            transition: transform 0.2s ease, background 0.2s ease;
        }
        .add-item-form button:hover {
            background: #27a56a;
            transform: translateY(-1px);
        }
        .thank-you {
            display: none;
            text-align: center;
            padding: 50px 20px;
            border-radius: 24px;
            background: linear-gradient(135deg, #fff6e5, #fbe8fd);
            border: 1px solid rgba(255, 170, 94, 0.25);
            margin-top: 24px;
        }
        .thank-you.visible {
            display: block;
        }
        .thank-you h2 {
            margin-top: 0;
            font-size: 2rem;
            color: #d25c82;
        }
        .thank-you p {
            margin: 12px 0 0;
            color: #5c546b;
            font-size: 1.1rem;
        }
    </style>
</head>
<body>
    <div class="page">
        <div class="top-links">
            <h1>Shopping Cart</h1>
            <a href="/login">Logout</a>
        </div>
        ${message ? `<div class="message">${message}</div>` : ''}
        <form class="add-item-form" action="/add-item" method="POST">
            <h2>Add a new product</h2>
            <label for="category_id">Category</label>
            <select id="category_id" name="category_id" required>
                ${categoriesRows.map(cat => `<option value="${cat.id}">${cat.name}</option>`).join('')}
            </select>
            <label for="name">Product Name</label>
            <input id="name" name="name" type="text" placeholder="e.g. Waterproof Jacket" required />
            <label for="price">Price</label>
            <input id="price" name="price" type="number" min="0.01" step="0.01" placeholder="e.g. 49.99" required />
            <button type="submit">Save Product</button>
        </form>
        <p class="description">Select quantities for items across categories. Your cart updates instantly with totals.</p>

        ${rowsHtml}

        <div class="summary">
            <div>Cart total: <strong id="cartTotal">$0.00</strong></div>
            <button class="checkout-button" onclick="checkoutCart()">Checkout</button>
        </div>

        <div id="thankYou" class="thank-you">
            <h2>Thanks! Visit again!</h2>
            <p>Your order has been received. We hope you enjoyed shopping with us.</p>
        </div>
    </div>
    <script>
        function formatCurrency(value) {
            return '$' + value.toFixed(2);
        }

        function updateLine(input) {
            const price = Number(input.dataset.price) || 0;
            const quantity = Number(input.value) || 0;
            const row = input.closest('tr');
            const totalCell = row.querySelector('.line-total');
            const lineTotal = price * quantity;
            totalCell.textContent = formatCurrency(lineTotal);
            updateCartTotal();
        }

        function updateCartTotal() {
            const totals = document.querySelectorAll('.line-total');
            let cartTotal = 0;
            totals.forEach(cell => {
                cartTotal += Number(cell.textContent.replace('$', '')) || 0;
            });
            document.getElementById('cartTotal').textContent = formatCurrency(cartTotal);
        }

        function checkoutCart() {
            const cartTotal = Number(document.getElementById('cartTotal').textContent.replace('$', '')) || 0;
            if (cartTotal <= 0) {
                alert('Please add at least one item to checkout.');
                return;
            }
            document.getElementById('thankYou').classList.add('visible');
            window.scrollTo({ top: document.getElementById('thankYou').offsetTop - 20, behavior: 'smooth' });
        }

        document.querySelectorAll('input[type="number"]').forEach(input => {
            input.addEventListener('input', () => updateLine(input));
        });
    </script>
</body>
</html>`;

        res.send(html);
    });
});
});

app.post('/add-item', (req, res) => {
    const categoryId = parseInt(req.body.category_id, 10);
    const name = (req.body.name || '').trim();
    const price = parseFloat(req.body.price);

    if (!categoryId || !name || Number.isNaN(price) || price <= 0) {
        return res.redirect('/shoppingcart?message=' + encodeURIComponent('Please complete all fields with a valid price.'));
    }

    const insertQuery = 'INSERT INTO items (category_id, name, price) VALUES (?, ?, ?)';
    db.execute(insertQuery, [categoryId, name, price], (err) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.redirect('/shoppingcart?message=' + encodeURIComponent('Product already exists in this category.'));
            }
            return res.redirect('/shoppingcart?message=' + encodeURIComponent('Error saving product.'));
        }

        res.redirect('/shoppingcart?message=' + encodeURIComponent('Product added successfully.'));
    });
});

app.post('/signup', (req, res) => {
    const { name, email, password } = req.body;
    const query = 'INSERT INTO users (name, email, password) VALUES (?, ?, ?)';
    db.execute(query, [name, email, password], (err, result) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.send('This email is already registered. <a href="/signup">Try again</a>');
            }
            return res.send('Error saving user. Please try again.');
        }

        res.send('Signup successful. <a href="/login">Login</a>');
    });
});

app.post('/login', (req, res) => {
    const email = req.body.email;
    const password = req.body.password;

    const query = 'SELECT * FROM users WHERE email = ? AND password = ?';
    db.execute(query, [email, password], (err, results) => {
        if (err) {
            return res.send('Login error. Please try again.');
        }

        if (results && results.length > 0) {
            return res.redirect('/shoppingcart');
        }

        res.send('Invalid Email or Password');
    });
});

app.listen(3000, () => {
    console.log('Server running on port 3000');
});