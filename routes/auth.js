const express = require("express");
const bcrypt = require("bcryptjs");
const store = require("../data/store");

const router = express.Router();

function simpleEmailValid(email) {
  return typeof email === "string" && email.includes("@");
}

// POST /api/auth/register
router.post("/register", (req, res) => {
  const { username, email, password, fullname } = req.body || {};
  if (!username || !email || !password) {
    return res
      .status(400)
      .json({ error: "username, email and password are required" });
  }

  if (!simpleEmailValid(email)) {
    return res.status(400).json({ error: "invalid email" });
  }

  if (store.findUserByEmail(email)) {
    return res.status(409).json({ error: "email already in use" });
  }
  if (store.findUserByUsername(username)) {
    return res.status(409).json({ error: "username already in use" });
  }

  const salt = bcrypt.genSaltSync(10);
  const hash = bcrypt.hashSync(password, salt);

  const id = String(Date.now()) + String(Math.floor(Math.random() * 1000));
  const user = {
    id,
    username,
    email,
    fullname: fullname || username,
    passwordHash: hash,
    createdAt: new Date().toISOString(),
  };

  store.addUser(user);

  // create session
  if (req.session) req.session.userId = id;

  return res.json({ user: store.sanitizeUserForResponse(user) });
});

// POST /api/auth/login
router.post("/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password)
    return res.status(400).json({ error: "email and password required" });

  const user = store.findUserByEmail(email) || store.findUserByUsername(email);
  if (!user) return res.status(401).json({ error: "invalid credentials" });

  const match = bcrypt.compareSync(password, user.passwordHash || "");
  if (!match) return res.status(401).json({ error: "invalid credentials" });

  if (req.session) req.session.userId = user.id;

  return res.json({ user: store.sanitizeUserForResponse(user) });
});

// POST /api/auth/logout
router.post("/logout", (req, res) => {
  if (req.session) {
    req.session.destroy(() => {});
  }
  res.json({ ok: true });
});

// GET /api/auth/me
router.get("/me", (req, res) => {
  const uid = req.session && req.session.userId;
  if (!uid) return res.status(401).json({ error: "not authenticated" });
  const user = store.getUserById(uid);
  if (!user) return res.status(401).json({ error: "user not found" });
  return res.json({ user: store.sanitizeUserForResponse(user) });
});

module.exports = router;
