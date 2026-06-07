CREATE DATABASE IF NOT EXISTS shoppingcart;
USE shoppingcart;

CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  UNIQUE KEY unique_item (category_id, name),
  FOREIGN KEY (category_id) REFERENCES categories(id)
) ENGINE=InnoDB;

INSERT IGNORE INTO categories (name) VALUES
  ('Clothing'),
  ('Sports Items'),
  ('Electronics');

INSERT IGNORE INTO items (category_id, name, price)
SELECT id, 'Graphic Tee', 22 FROM categories WHERE name = 'Clothing'
UNION ALL
SELECT id, 'Denim Jeans', 48 FROM categories WHERE name = 'Clothing'
UNION ALL
SELECT id, 'Leather Jacket', 110 FROM categories WHERE name = 'Clothing'
UNION ALL
SELECT id, 'Summer Dress', 55 FROM categories WHERE name = 'Clothing'
UNION ALL
SELECT id, 'Football', 25 FROM categories WHERE name = 'Sports Items'
UNION ALL
SELECT id, 'Tennis Racket', 80 FROM categories WHERE name = 'Sports Items'
UNION ALL
SELECT id, 'Running Shoes', 70 FROM categories WHERE name = 'Sports Items'
UNION ALL
SELECT id, 'Yoga Mat', 28 FROM categories WHERE name = 'Sports Items'
UNION ALL
SELECT id, 'Headphones', 40 FROM categories WHERE name = 'Electronics'
UNION ALL
SELECT id, 'Smartwatch', 120 FROM categories WHERE name = 'Electronics'
UNION ALL
SELECT id, 'Bluetooth Speaker', 55 FROM categories WHERE name = 'Electronics'
UNION ALL
SELECT id, 'Wireless Charger', 25 FROM categories WHERE name = 'Electronics';
