

const Database = require("better-sqlite3");
const path = require("path");

// Create or open database
const db = new Database(path.join(__dirname, "portfolio.db"));

// Create users table
db.prepare(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL
    )
`).run();

console.log("Database connected successfully!");

module.exports = db;