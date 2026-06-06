// Local authentication — works without a backend
// Users are stored in localStorage as a simple JSON array.
// When the real backend is ready, swap these calls for API calls.

const USERS_KEY = "tazafa_users";

function loadUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Simple hash — not cryptographic, just obfuscates plain text in storage
function simpleHash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return h.toString(36);
}

export function localSignup(username, email, password) {
  const users = loadUsers();

  if (users.find((u) => u.username.toLowerCase() === username.toLowerCase())) {
    return { ok: false, error: "Username already taken." };
  }
  if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return { ok: false, error: "An account with that email already exists." };
  }

  const user = {
    username,
    email,
    passwordHash: simpleHash(password),
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  saveUsers(users);

  return { ok: true, user: { username, email } };
}

export function localLogin(username, password) {
  const users = loadUsers();
  const user = users.find(
    (u) => u.username.toLowerCase() === username.toLowerCase()
  );

  if (!user) {
    return { ok: false, error: "No account found with that username. Please sign up first." };
  }
  if (user.passwordHash !== simpleHash(password)) {
    return { ok: false, error: "Incorrect password." };
  }

  return { ok: true, user: { username: user.username, email: user.email } };
}

export function localChangePassword(username, currentPassword, newPassword) {
  const users = loadUsers();
  const idx = users.findIndex(
    (u) => u.username.toLowerCase() === username.toLowerCase()
  );

  if (idx === -1) return { ok: false, error: "User not found." };
  if (users[idx].passwordHash !== simpleHash(currentPassword)) {
    return { ok: false, error: "Current password is incorrect." };
  }

  users[idx].passwordHash = simpleHash(newPassword);
  saveUsers(users);
  return { ok: true };
}
