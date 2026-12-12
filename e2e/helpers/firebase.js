// Creates dummy sign-in accounts that are already email-verified, so tests can sign in without opening an email.
import admin from 'firebase-admin';
import { env } from './env.js';

let app;
function auth() {
  if (!app) {
    const sa = JSON.parse(env.firebaseSa);
    app = admin.initializeApp({ credential: admin.credential.cert(sa), projectId: sa.project_id }, 'e2e');
  }
  return admin.auth(app);
}

export async function createVerifiedUser(email, password = env.password) {
  try {
    const u = await auth().getUserByEmail(email);
    await auth().updateUser(u.uid, { password, emailVerified: true });
    return u.uid;
  } catch (e) {
    if (e.code !== 'auth/user-not-found') throw e;
    const u = await auth().createUser({ email, password, emailVerified: true });
    return u.uid;
  }
}

export async function firebaseUserExists(email) {
  try { await auth().getUserByEmail(email); return true; } catch (e) { if (e.code === 'auth/user-not-found') return false; throw e; }
}
