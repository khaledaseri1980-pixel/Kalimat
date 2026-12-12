# Kalimat
English vocabulary learning android app

The app is a single file: `index.html`.

## Accounts (Firebase)

Sign-up / sign-in with email and password, and progress sync across devices.
Until you add a Firebase config the app keeps working as before (progress saved on the device only).

### Setup (one time, free)
1. Open https://console.firebase.google.com and create a project.
2. **Build → Authentication → Get started → Sign-in method**: enable **Email/Password**.
3. **Build → Firestore Database → Create database** (production mode), then open the **Rules** tab and paste:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{uid} {
         allow read, write: if request.auth != null && request.auth.uid == uid;
       }
     }
   }
   ```
4. **Project settings → Your apps → Web (`</>`)**: register an app and copy the `firebaseConfig` object.
5. In `index.html`, replace `const FIREBASE_CONFIG=null;` with that object, e.g.
   `const FIREBASE_CONFIG={apiKey:"...",authDomain:"...",projectId:"...",appId:"..."};`
6. If you host the page on your own domain, add it under **Authentication → Settings → Authorized domains**.

The web config is not a secret; the Firestore rules above are what protect each user's data.

### How sync works
- Each user's progress is one document: `users/{uid}`.
- Every change is saved on the device and uploaded to the account 1.5 seconds later.
- On sign-in, the newer copy wins. If the device holds guest progress and the account already has its own, the app asks which one to keep.
- Signing out clears the progress from the device; it stays in the account.
