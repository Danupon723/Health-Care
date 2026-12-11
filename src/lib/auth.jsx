"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  getAdditionalUserInfo,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInAnonymously,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut as fbSignOut,
  updateProfile,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { getDb, getFirebaseAuth, isFirebaseConfigured } from "./firebase";
import { demoCurrentUser, demoGoogle, demoGuest, demoSignIn, demoSignOut, demoSignUp } from "./demoAuth";

const AuthContext = createContext(null);

// แอดมิน = มี custom claim admin: true หรือมีเอกสาร admins/{uid} ใน Firestore
// (เอกสารนี้สร้างเองใน Firebase console ได้ ไม่ต้องใช้ service account)
async function checkAdmin(fbUser, token) {
  if (token.claims.admin === true) return true;
  if (fbUser.isAnonymous) return false;
  try {
    const snap = await getDoc(doc(getDb(), "admins", fbUser.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

async function toAppUser(fbUser) {
  if (!fbUser) return null;
  const token = await fbUser.getIdTokenResult();
  const isAdmin = await checkAdmin(fbUser, token);
  return {
    uid: fbUser.uid,
    name: fbUser.displayName || (fbUser.isAnonymous ? "ผู้เยี่ยมชม" : fbUser.email?.split("@")[0]),
    email: fbUser.email,
    photoURL: fbUser.photoURL,
    isGuest: fbUser.isAnonymous,
    isAdmin,
    provider: fbUser.providerData[0]?.providerId ?? "anonymous",
  };
}

async function saveProfile(fbUser, { isNew, name }) {
  const db = getDb();
  if (!db) return;
  const data = {
    name: name ?? fbUser.displayName ?? null,
    email: fbUser.email ?? null,
    photoURL: fbUser.photoURL ?? null,
    lastLoginAt: serverTimestamp(),
  };
  if (isNew) data.createdAt = serverTimestamp();
  await setDoc(doc(db, "users", fbUser.uid), data, { merge: true });
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- อ่าน session จาก localStorage ได้หลัง mount เท่านั้น
      setUser(demoCurrentUser());
      setLoading(false);
      return undefined;
    }
    return onAuthStateChanged(getFirebaseAuth(), async (fbUser) => {
      setUser(await toAppUser(fbUser));
      setLoading(false);
    });
  }, []);

  const signIn = useCallback(async ({ email, password, remember = true }) => {
    if (!isFirebaseConfigured) return setUser(await demoSignIn({ email, password, remember }));
    const auth = getFirebaseAuth();
    await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    setUser(await toAppUser(cred.user));
  }, []);

  const signUp = useCallback(async ({ name, email, password }) => {
    if (!isFirebaseConfigured) return setUser(await demoSignUp({ name, email, password }));
    const auth = getFirebaseAuth();
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: name.trim() });
    await saveProfile(cred.user, { isNew: true, name: name.trim() });
    setUser(await toAppUser(cred.user));
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!isFirebaseConfigured) return setUser(demoGoogle());
    const auth = getFirebaseAuth();
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      await saveProfile(result.user, { isNew: getAdditionalUserInfo(result)?.isNewUser });
      setUser(await toAppUser(result.user));
    } catch (err) {
      // มือถือบางรุ่นและเบราว์เซอร์ในแอป (เช่น LINE) บล็อกป๊อปอัป ใช้ redirect แทน
      if (err.code === "auth/popup-blocked" || err.code === "auth/operation-not-supported-in-this-environment") {
        await signInWithRedirect(auth, provider);
        return;
      }
      throw err;
    }
  }, []);

  const signInAsGuest = useCallback(async () => {
    if (!isFirebaseConfigured) return setUser(demoGuest());
    const cred = await signInAnonymously(getFirebaseAuth());
    setUser(await toAppUser(cred.user));
  }, []);

  const resetPassword = useCallback(async (email) => {
    if (!isFirebaseConfigured) {
      const err = new Error("demo");
      err.code = "app/demo-no-reset";
      throw err;
    }
    await sendPasswordResetEmail(getFirebaseAuth(), email.trim());
  }, []);

  const signOut = useCallback(async () => {
    if (!isFirebaseConfigured) demoSignOut();
    else await fbSignOut(getFirebaseAuth());
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, signIn, signUp, signInWithGoogle, signInAsGuest, resetPassword, signOut, isDemo: !isFirebaseConfigured }),
    [user, loading, signIn, signUp, signInWithGoogle, signInAsGuest, resetPassword, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

const MESSAGES = {
  "auth/invalid-credential": "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
  "auth/wrong-password": "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
  "auth/user-not-found": "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
  "auth/invalid-email": "รูปแบบอีเมลไม่ถูกต้อง",
  "auth/email-already-in-use": "อีเมลนี้สมัครไว้แล้ว ลองเข้าสู่ระบบแทน",
  "auth/weak-password": "รหัสผ่านต้องมีอย่างน้อย 6 ตัว",
  "auth/too-many-requests": "ลองผิดหลายครั้งเกินไป รอสักครู่แล้วลองใหม่",
  "auth/network-request-failed": "เชื่อมต่ออินเทอร์เน็ตไม่ได้ ลองใหม่อีกครั้ง",
  "auth/popup-closed-by-user": "ปิดหน้าต่าง Google ก่อนเข้าสู่ระบบเสร็จ",
  "auth/cancelled-popup-request": "ปิดหน้าต่าง Google ก่อนเข้าสู่ระบบเสร็จ",
  "auth/unauthorized-domain": "โดเมนนี้ยังไม่ได้รับอนุญาตให้เข้าด้วย Google (ต้องเพิ่มใน Firebase Authorized domains)",
  "app/demo-no-reset": "โหมดทดลองยังรีเซ็ตรหัสผ่านไม่ได้ ใช้ได้เมื่อเชื่อม Firebase แล้ว",
};

export function authErrorMessage(err) {
  return MESSAGES[err?.code] ?? "เกิดข้อผิดพลาด ลองใหม่อีกครั้ง";
}
