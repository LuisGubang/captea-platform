const express = require("express");
const store = require("../data/store");

const router = express.Router();

// GET /api/profile/me
router.get("/me", (req, res) => {
  const uid = req.session && req.session.userId;
  if (!uid) return res.status(401).json({ error: "not authenticated" });
  const user = store.getUserById(uid);
  if (!user) return res.status(404).json({ error: "user not found" });
  return res.json({ user: store.sanitizeUserForResponse(user) });
});

// PUT /api/profile  { fullname, username, headline, location, website }
router.put("/", (req, res) => {
  const uid = req.session && req.session.userId;
  if (!uid) return res.status(401).json({ error: "not authenticated" });

  const user = store.getUserById(uid);
  if (!user) return res.status(404).json({ error: "user not found" });

  const { fullname, username, headline, location, website } = req.body || {};

  if (username && username !== user.username) {
    const found = store.findUserByUsername(username);
    if (found)
      return res.status(409).json({ error: "username already in use" });
  }

  // Update allowed fields
  if (fullname) user.fullname = String(fullname).trim();
  if (username) user.username = String(username).trim();
  if (headline !== undefined) user.headline = String(headline || "");
  if (location !== undefined) user.location = String(location || "");
  if (website !== undefined) user.website = String(website || "");

  // Persist (in-memory)
  store.addUser(user);

  return res.json({ user: store.sanitizeUserForResponse(user) });
});

// POST /api/profile/avatar { avatar: dataUrl | url }
router.post("/avatar", (req, res) => {
  const uid = req.session && req.session.userId;
  if (!uid) return res.status(401).json({ error: "not authenticated" });
  const user = store.getUserById(uid);
  if (!user) return res.status(404).json({ error: "user not found" });

  const { avatar } = req.body || {};
  if (!avatar) return res.status(400).json({ error: "avatar required" });

  // For prototype we allow storing data URLs or external URLs as avatar
  user.avatar = String(avatar);
  store.addUser(user);

  return res.json({ user: store.sanitizeUserForResponse(user) });
});

module.exports = router;
