# Firestore deployment

1. Enable Email/Password in Firebase Authentication.
2. Copy `firestore.rules` into Firebase Console → Firestore Database → Rules, then publish. Validate the rules against the app's read/write flows in the Firebase Emulator Suite before relying on them in production.
3. Bootstrap the first Admin account manually in Firebase Console:
   - Create the account under Authentication → Users and copy its UID.
   - Create `users/{uid}` in Firestore with `nama`, `email`, `role: "admin"`, and `status: "aktif"`.
   - Do not add a registration flow for Admin. The app intentionally cannot create or change an Admin role.
4. Sign in through the existing **Masuk sebagai Guru BK** portal. Admin accounts open Admin Space; from there, an Admin can create, edit, activate/deactivate, and send password-reset emails to Guru BK accounts.
5. A new Guru BK account receives a random temporary password shown only once in the Admin screen. Deliver it privately. Use **Kirim reset password** to send a Firebase password-reset email when needed. Firebase Spark does not provide a trusted Admin SDK/Cloud Function for deleting Auth accounts; remove accounts that require deletion from Firebase Console.
6. Existing user profiles must retain the current role values: students use `role: "siswa"` and counselors use `role: "guru_bk"`. A Guru BK profile without a `status` field remains active; `status: "nonaktif"` blocks app data access under these rules.
7. Existing Safe Space content without `privacySafe: true` or `anonymous: true` is intentionally hidden from students by these rules. Before making legacy posts visible, remove `authorUid` from public story/comment documents, add the relevant privacy marker, and create `storyOwners/{storyId}` records for stories that need owner-delete access. Old empathy documents keyed by UID should be removed rather than exposed.

Run the local checks with `npm test`.
