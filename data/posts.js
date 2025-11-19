// Simple in-memory posts store for prototype
// Replace with a real DB in production
const posts = new Map();
const postsOrder = []; // newest first (unshift)

function makeId() {
  return String(Date.now()) + String(Math.floor(Math.random() * 1000));
}

function createSamplePost(author, content) {
  const id = makeId();
  const post = {
    id,
    author: {
      id: author.id || "guest",
      username: author.username || author.email || "Guest",
      fullname: author.fullname || author.username || "Guest",
      avatar:
        author.avatar ||
        (author.fullname || author.username || "G")
          .substring(0, 2)
          .toUpperCase(),
    },
    content,
    createdAt: new Date().toISOString(),
    likes: new Set(),
    comments: [],
    reposts: 0,
  };
  posts.set(id, post);
  postsOrder.unshift(id);
  return post;
}

// Seed some sample posts for demo
createSamplePost(
  { username: "liam", fullname: "Liam Johnson", avatar: "LI" },
  "Just finished a marathon study session for finals. 📚 So ready for a break!"
);
createSamplePost(
  { username: "ava", fullname: "Ava Williams", avatar: "AV" },
  "Campus is looking so beautiful with all the autumn leaves. 🍂"
);
createSamplePost(
  { username: "john", fullname: "John Doe", avatar: "JD" },
  "Just launched our new feature! 🚀 Excited to see what the community thinks."
);

module.exports = {
  list({ page = 1, limit = 10 } = {}) {
    const start = (page - 1) * limit;
    const ids = postsOrder.slice(start, start + limit);
    const items = ids.map((id) => {
      const p = posts.get(id);
      return serialize(p);
    });
    const hasMore = start + limit < postsOrder.length;
    return { posts: items, hasMore };
  },

  create({ author, content }) {
    const p = createSamplePost(author || {}, content || "");
    return serialize(p);
  },

  get(id) {
    const p = posts.get(id);
    return p ? serialize(p) : null;
  },

  toggleLike(postId, userId) {
    const p = posts.get(postId);
    if (!p) return null;
    if (!userId) return null;
    if (p.likes.has(userId)) {
      p.likes.delete(userId);
    } else {
      p.likes.add(userId);
    }
    return serialize(p);
  },

  addComment(postId, comment) {
    const p = posts.get(postId);
    if (!p) return null;
    p.comments.push(comment);
    return serialize(p);
  },

  repost(postId, byUser) {
    const original = posts.get(postId);
    if (!original) return null;
    original.reposts = (original.reposts || 0) + 1;
    // create a new post that references original content
    const content = `Repost: ${original.content}`;
    const newPost = createSamplePost(byUser || {}, content);
    return serialize(newPost);
  },
};

function serialize(p) {
  return {
    id: p.id,
    author: p.author,
    content: p.content,
    createdAt: p.createdAt,
    likesCount: p.likes.size,
    likedByUser: false, // client can determine based on session
    comments: p.comments.slice(),
    reposts: p.reposts || 0,
  };
}
