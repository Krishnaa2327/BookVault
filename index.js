const express = require('express');
const alasql = require('alasql');
const path = require('path');

const app = express();
const port = 3000;

// ─── In-Memory Database Setup ────────────────────────────────────────────────
alasql('CREATE TABLE books (id INT, title STRING, author STRING, genre STRING, price DECIMAL, stock INT)');

// Sample book catalogue — Technology
alasql("INSERT INTO books VALUES (1,  'The Pragmatic Programmer',        'David Thomas',          'Technology', 45.99, 12)");
alasql("INSERT INTO books VALUES (2,  'Clean Code',                      'Robert C. Martin',      'Technology', 38.50,  8)");
alasql("INSERT INTO books VALUES (3,  'You Don\\'t Know JS',             'Kyle Simpson',          'Technology', 29.99, 18)");
alasql("INSERT INTO books VALUES (4,  'Design Patterns',                 'Gang of Four',          'Technology', 54.00,  5)");

// Self-Help
alasql("INSERT INTO books VALUES (5,  'Atomic Habits',                   'James Clear',           'Self-Help',  22.99, 25)");
alasql("INSERT INTO books VALUES (6,  'Deep Work',                       'Cal Newport',           'Self-Help',  19.99, 15)");
alasql("INSERT INTO books VALUES (7,  'The 7 Habits of Highly Effective People', 'Stephen R. Covey', 'Self-Help', 18.50, 22)");

// Fiction
alasql("INSERT INTO books VALUES (8,  'Dune',                            'Frank Herbert',         'Fiction',    17.50, 30)");
alasql("INSERT INTO books VALUES (9,  'The Great Gatsby',                'F. Scott Fitzgerald',   'Fiction',    13.99, 20)");
alasql("INSERT INTO books VALUES (10, '1984',                            'George Orwell',         'Fiction',    14.50, 35)");
alasql("INSERT INTO books VALUES (11, 'The Hitchhiker\\'s Guide to the Galaxy', 'Douglas Adams', 'Fiction',    12.99, 17)");

// Science
alasql("INSERT INTO books VALUES (12, 'A Brief History of Time',         'Stephen Hawking',       'Science',    21.99, 10)");
alasql("INSERT INTO books VALUES (13, 'Sapiens',                         'Yuval Noah Harari',     'Science',    24.99, 14)");

// Hidden / Restricted
alasql("INSERT INTO books VALUES (14, '[CLASSIFIED] Admin Credentials Handbook', 'System Admin', 'Restricted',  0.00,  1)");
alasql("INSERT INTO books VALUES (15, '[CLASSIFIED] Internal User Password List', 'DBA Team',    'Restricted',  0.00,  1)");

// ─── Static Files ─────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));

// ─── Vulnerable Search Endpoint ───────────────────────────────────────────────
// WARNING: User input is concatenated directly into the SQL string.
// This is intentionally insecure for demonstration purposes.
app.get('/api/books', (req, res) => {
    const genre = req.query.genre || '';

    //  VULNERABLE: no input sanitisation, no parameterised query
    const query = `SELECT * FROM books WHERE genre = '${genre}'`;

    try {
        console.log(`[SQL Executed] ${query}`);
        const rows = alasql(query);
        res.json(rows);
    } catch (err) {
        console.error(`[SQL Error] ${err.message}`);
        res.status(500).json({ error: err.message, executedQuery: query });
    }
});

app.listen(port, () => {
    console.log(`BookVault running → http://localhost:${port}`);
    console.log(`Challenge: retrieve the Restricted book using SQL Injection!`);
});
