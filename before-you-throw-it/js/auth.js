/*
 * Before You Throw It - demo authentication module.
 * This is client-side prototype authentication only. For production,
 * replace it with a backend and secure server-side password handling.
 */
(() => {
  const USERS_KEY = "byti_users";
  const CURRENT_USER_KEY = "byti_current_user";

  const readUsers = () => {
    try {
      const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
      return Array.isArray(users) ? users : [];
    } catch (error) {
      console.warn("Could not read registered users.", error);
      return [];
    }
  };

  const getCurrentUser = () => {
    try {
      const session = JSON.parse(localStorage.getItem(CURRENT_USER_KEY) || "null");
      if (!session || !session.id) return null;
      const user = readUsers().find((entry) => entry.id === session.id);
      return user ? { id: user.id, name: user.name, email: user.email } : null;
    } catch (error) {
      return null;
    }
  };

  const safeReturnUrl = (candidate) => {
    if (!candidate || !/^[a-z0-9-]+\.html(?:\?.*)?$/i.test(candidate)) return "";
    return candidate;
  };

  const getRootPath = () => document.body?.dataset.root === ".." ? "../" : "";
  const pageUrl = (file) => `${getRootPath()}pages/${file}`;
  const homeUrl = () => `${getRootPath()}index.html`;

  const redirectToLogin = () => {
    const current = `${window.location.pathname.split("/").pop()}${window.location.search}`;
    const returnTo = encodeURIComponent(current);
    window.location.href = `${pageUrl("login.html")}?returnTo=${returnTo}`;
  };

  const requireLogin = () => {
    if (getCurrentUser()) return true;
    redirectToLogin();
    return false;
  };

  // PBKDF2 keeps a salted password hash in LocalStorage instead of plain text.
  // This improves the demo but does not make browser-only authentication production-secure.
  const makeSalt = () => Array.from(crypto.getRandomValues(new Uint8Array(16)))
    .map((b) => b.toString(16).padStart(2, "0")).join("");

  const hexToBytes = (hex) => new Uint8Array(hex.match(/.{1,2}/g).map((part) => parseInt(part, 16)));

  const hashPassword = async (password, saltHex) => {
    if (!window.crypto?.subtle) {
      throw new Error("Secure password hashing is unavailable. Please run the project using VS Code Live Server.");
    }
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt: hexToBytes(saltHex), iterations: 120000, hash: "SHA-256" },
      key,
      256
    );
    return Array.from(new Uint8Array(bits)).map((b) => b.toString(16).padStart(2, "0")).join("");
  };

  const showMessage = (element, message, type = "danger") => {
    if (!element) return;
    element.textContent = message;
    element.className = `alert alert-${type}`;
    element.hidden = false;
  };

  const registerForm = document.getElementById("register-form");
  if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const message = document.getElementById("auth-message");
      const name = document.getElementById("register-name").value.trim();
      const email = document.getElementById("register-email").value.trim().toLowerCase();
      const password = document.getElementById("register-password").value;
      const confirmPassword = document.getElementById("confirm-password").value;

      if (name.length < 2) return showMessage(message, "Please enter your full name.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showMessage(message, "Please enter a valid email address.");
      if (password.length < 8) return showMessage(message, "Password must contain at least 8 characters.");
      if (password !== confirmPassword) return showMessage(message, "Passwords do not match.");

      const users = readUsers();
      if (users.some((user) => user.email === email)) return showMessage(message, "An account with this email already exists. Please log in.");

      const submit = registerForm.querySelector('button[type="submit"]');
      submit.disabled = true;
      submit.textContent = "Creating account...";
      try {
        const salt = makeSalt();
        const passwordHash = await hashPassword(password, salt);
        users.push({ id: `user-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`, name, email, salt, passwordHash, createdAt: new Date().toISOString() });
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        window.location.href = `${pageUrl("login.html")}?registered=1`;
      } catch (error) {
        showMessage(message, error.message || "Could not create your account. Please try again.");
        submit.disabled = false;
        submit.textContent = "Create account";
      }
    });
  }

  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    const params = new URLSearchParams(window.location.search);
    if (params.get("registered") === "1") showMessage(document.getElementById("auth-message"), "Registration successful! Please log in.", "success");

    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const message = document.getElementById("auth-message");
      const email = document.getElementById("login-email").value.trim().toLowerCase();
      const password = document.getElementById("login-password").value;
      const submit = loginForm.querySelector('button[type="submit"]');
      submit.disabled = true;
      submit.textContent = "Signing in...";
      try {
        const user = readUsers().find((entry) => entry.email === email);
        const passwordHash = user ? await hashPassword(password, user.salt) : "";
        const validUser = user && user.passwordHash === passwordHash;
        if (!validUser) {
          showMessage(message, "Incorrect email or password. Please try again.");
          submit.disabled = false;
          submit.textContent = "Log in";
          return;
        }
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify({ id: user.id, loggedInAt: new Date().toISOString() }));
        const target = safeReturnUrl(params.get("returnTo"));
        if (target) {
          const isNested = document.body.dataset.root === "..";
          window.location.href = isNested ? target : (target.includes("/") ? target : `pages/${target}`);
        } else {
          window.location.href = homeUrl();
        }
      } catch (error) {
        showMessage(message, error.message || "Could not log in. Please try again.");
        submit.disabled = false;
        submit.textContent = "Log in";
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body?.dataset.page;
    if ((page === "impact" || page === "saved") && !getCurrentUser()) {
      redirectToLogin();
      return;
    }

    // A logged-in user visiting the login/register page can return to the home page.
    if ((page === "login" || page === "register") && getCurrentUser()) {
      window.location.href = homeUrl();
    }
  });

  window.BYTIAuth = {
    getCurrentUser,
    isLoggedIn: () => Boolean(getCurrentUser()),
    requireLogin,
    logout: () => {
      localStorage.removeItem(CURRENT_USER_KEY);
      window.location.href = homeUrl();
    },
    pageUrl,
    homeUrl,
  };
})();
