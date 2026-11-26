
const express = require("express");
const session = require("express-session");
const path = require("path");
const bcrypt = require("bcryptjs");
const db = require("./database");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET || "portfolio-dev-secret-change-this",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// Authentication middleware
function requireAuth(req, res, next) {
    if (!req.session.userId) {
        return res.redirect("/login.html");
    }

    next();
}

// Homepage - protected
function sendHomepage(req, res) {
    res.sendFile(path.join(__dirname, "index.html"));
}

app.get("/", requireAuth, sendHomepage);
app.get("/index.html", requireAuth, sendHomepage);

// Login page
app.get("/login.html", (req, res) => {
    res.sendFile(path.join(__dirname, "login.html"));
});

// Register page
app.get("/register.html", (req, res) => {
    res.sendFile(path.join(__dirname, "register.html"));
});

// CSS and JavaScript
app.get("/style.css", (req, res) => {
    res.sendFile(path.join(__dirname, "style.css"));
});

app.get("/script.js", (req, res) => {
    res.sendFile(path.join(__dirname, "script.js"));
});

// Images
app.use("/images", express.static(path.join(__dirname, "images")));

// REGISTER API
app.post("/api/register", async (req, res) => {
    const { username, email, password } = req.body || {};

    if (
        typeof username !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string" ||
        !username.trim() ||
        !email.trim() ||
        !password
    ) {
        return res.status(400).json({
            message: "Please fill all fields!"
        });
    }

    try {
        const cleanUsername = username.trim();
        const cleanEmail = email.trim().toLowerCase();

        const existingUser = db.prepare(
            "SELECT id FROM users WHERE username = ? OR email = ?"
        ).get(cleanUsername, cleanEmail);

        if (existingUser) {
            return res.status(409).json({
                message: "Username or email already exists!"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        db.prepare(
            "INSERT INTO users (username, email, password) VALUES (?, ?, ?)"
        ).run(cleanUsername, cleanEmail, hashedPassword);

        res.status(201).json({
            message: "Account created successfully!"
        });

    } catch (error) {
        console.error("Registration error:", error.message);

        res.status(500).json({
            message: "Something went wrong!"
        });
    }
});

// LOGIN API
app.post("/api/login", async (req, res) => {
    const { username, password } = req.body || {};

    if (
        typeof username !== "string" ||
        typeof password !== "string" ||
        !username.trim() ||
        !password
    ) {
        return res.status(400).json({
            message: "Please enter username and password!"
        });
    }

    try {
        const loginValue = username.trim();

        const user = db.prepare(
            "SELECT * FROM users WHERE username = ? OR email = ?"
        ).get(loginValue, loginValue.toLowerCase());

        if (!user) {
            return res.status(401).json({
                message: "Invalid username or password!"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid username or password!"
            });
        }

        // Regenerate session after successful login
        req.session.regenerate((error) => {
            if (error) {
                console.error("Session error:", error.message);

                return res.status(500).json({
                    message: "Could not create login session!"
                });
            }

            req.session.userId = user.id;
            req.session.username = user.username;

            req.session.save((saveError) => {
                if (saveError) {
                    console.error("Session save error:", saveError.message);

                    return res.status(500).json({
                        message: "Could not save login session!"
                    });
                }

                res.json({
                    message: "Login successful!",
                    username: user.username
                });
            });
        });

    } catch (error) {
        console.error("Login error:", error.message);

        res.status(500).json({
            message: "Something went wrong!"
        });
    }
});

// CHECK LOGIN STATUS API
app.get("/api/me", (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({
            loggedIn: false
        });
    }

    res.json({
        loggedIn: true,
        username: req.session.username
    });
});

// LOGOUT API
app.post("/api/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: "Logout failed!"
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            message: "Logged out successfully!"
        });
    });
});

// START SERVER
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
