// โหมดทดลอง: เก็บบัญชีไว้ใน localStorage ของเบราว์เซอร์ ใช้ดูเว็บก่อนตั้งค่า Firebase เท่านั้น
const ACCOUNTS_KEY = "kd.demo.accounts";
const SESSION_KEY = "kd.demo.session";
const ADMIN_EMAIL = (process.env.NEXT_PUBLIC_DEMO_ADMIN_EMAIL || "admin@demo.local").toLowerCase();

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

async function hash(text) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

function authError(code) {
  const err = new Error(code);
  err.code = code;
  return err;
}

function toUser(account) {
  return {
    uid: account.uid,
    name: account.name,
    email: account.email,
    photoURL: account.photoURL || null,
    isGuest: Boolean(account.isGuest),
    isAdmin: account.email?.toLowerCase() === ADMIN_EMAIL,
    provider: account.provider,
  };
}

function startSession(account, remember) {
  const store = remember ? localStorage : sessionStorage;
  (remember ? sessionStorage : localStorage).removeItem(SESSION_KEY);
  store.setItem(SESSION_KEY, JSON.stringify(account));
  return toUser(account);
}

export function demoCurrentUser() {
  const saved = read(SESSION_KEY, null) ?? JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
  return saved ? toUser(saved) : null;
}

export async function demoSignUp({ name, email, password }) {
  const accounts = read(ACCOUNTS_KEY, {});
  const key = email.trim().toLowerCase();
  if (accounts[key]) throw authError("auth/email-already-in-use");
  const account = { uid: `demo-${crypto.randomUUID()}`, name: name.trim(), email: key, provider: "password" };
  accounts[key] = { ...account, passwordHash: await hash(password) };
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  return startSession(account, true);
}

export async function demoSignIn({ email, password, remember }) {
  const accounts = read(ACCOUNTS_KEY, {});
  const found = accounts[email.trim().toLowerCase()];
  if (!found || found.passwordHash !== (await hash(password))) throw authError("auth/invalid-credential");
  const { passwordHash: _omit, ...account } = found;
  return startSession(account, remember);
}

export function demoGoogle() {
  return startSession(
    { uid: "demo-google", name: "ผู้ใช้ Google (ทดลอง)", email: "google-user@demo.local", provider: "google.com" },
    true,
  );
}

export function demoGuest() {
  return startSession({ uid: `demo-guest`, name: "ผู้เยี่ยมชม", email: null, isGuest: true, provider: "anonymous" }, false);
}

export function demoSignOut() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}
