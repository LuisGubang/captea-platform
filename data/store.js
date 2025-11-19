// Simple in-memory data store for prototype purposes
// Not suitable for production — replace with a real DB later
const users = new Map();

function sanitizeUserForResponse(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    fullname: user.fullname,
    avatar: user.avatar || (user.fullname || user.username || '').substring(0,2).toUpperCase(),
    createdAt: user.createdAt,
  };
}

module.exports = {
  addUser(user) {
    users.set(user.id, user);
  },

  findUserByEmail(email) {
    for (const u of users.values()) {
      if (u.email && u.email.toLowerCase() === (email || '').toLowerCase()) return u;
    }
    return null;
  },

  findUserByUsername(username) {
    for (const u of users.values()) {
      if (u.username && u.username.toLowerCase() === (username || '').toLowerCase()) return u;
    }
    return null;
  },

  getUserById(id) {
    return users.get(id) || null;
  },

  sanitizeUserForResponse,
};
