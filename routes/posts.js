const express = require("express");
const postsStore = require("../data/posts");
const store = require("../data/store");

const router = express.Router();

// GET /api/posts?page=1&limit=10
router.get("/", (req, res) => {
  const page = parseInt(req.query.page || "1", 10) || 1;
  const limit = parseInt(req.query.limit || "10", 10) || 10;
  const data = postsStore.list({ page, limit });

  // mark likedByUser based on session
  const uid = req.session && req.session.userId;
  if (uid) {
    data.posts = data.posts.map((p) => {
      // need to re-read the post to get like set
      const full = postsStore.get(p.id);
      p.likedByUser = false;
      if (full && full.likesCount && uid) {
        // we don't expose likes set; approximate by checking likesCount only
        // client will handle toggles
      }
      return p;
    });
  }

  res.json(data);
});

// POST /api/posts  { content }
router.post("/", (req, res) => {
  const uid = req.session && req.session.userId;
  let author = { username: "Guest", fullname: "Guest" };
  if (uid) {
    const user = store.getUserById(uid);
    if (user)
      author = {
        id: user.id,
        username: user.username,
        fullname: user.fullname,
        avatar: user.avatar,
      };
  }
  const content = (req.body && req.body.content) || "";
  if (!content || String(content).trim().length === 0) {
    return res.status(400).json({ error: "content required" });
  }
  const p = postsStore.create({ author, content });
  res.json({ post: p });
});

// POST /api/posts/:id/like
router.post("/:id/like", (req, res) => {
  const uid = req.session && req.session.userId;
  if (!uid) return res.status(401).json({ error: "not authenticated" });
  const updated = postsStore.toggleLike(req.params.id, uid);
  if (!updated) return res.status(404).json({ error: "post not found" });
  res.json({ post: updated });
});

// POST /api/posts/:id/comment { text }
router.post("/:id/comment", (req, res) => {
  const uid = req.session && req.session.userId;
  const text = (req.body && req.body.text) || "";
  if (!uid) return res.status(401).json({ error: "not authenticated" });
  if (!text || String(text).trim() === "")
    return res.status(400).json({ error: "text required" });
  const user = store.getUserById(uid) || {
    username: "Guest",
    fullname: "Guest",
  };
  const comment = {
    id: String(Date.now()),
    author: { id: user.id, username: user.username, avatar: user.avatar },
    text,
    createdAt: new Date().toISOString(),
  };
  const updated = postsStore.addComment(req.params.id, comment);
  if (!updated) return res.status(404).json({ error: "post not found" });
  res.json({ post: updated });
});

// POST /api/posts/:id/repost
router.post("/:id/repost", (req, res) => {
  const uid = req.session && req.session.userId;
  if (!uid) return res.status(401).json({ error: "not authenticated" });
  const user = store.getUserById(uid) || {
    username: "Guest",
    fullname: "Guest",
    id: uid,
  };
  const newPost = postsStore.repost(req.params.id, {
    id: user.id,
    username: user.username,
    fullname: user.fullname,
    avatar: user.avatar,
  });
  if (!newPost) return res.status(404).json({ error: "post not found" });
  res.json({ post: newPost });
});

module.exports = router;
