"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function createLocalStorage() {
  const values = new Map();
  return {
    getItem: function (key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem: function (key, value) {
      values.set(key, String(value));
    },
    removeItem: function (key) {
      values.delete(key);
    }
  };
}

function createDatabase() {
  const writes = [];
  const queries = [];
  const subscriptions = [];
  let unsubscribeCount = 0;
  let nextId = 0;

  function makeQuery(collectionName) {
    const query = {
      collectionName: collectionName,
      filters: [],
      where: function (field, operator, value) {
        this.filters.push({ field: field, operator: operator, value: value });
        return this;
      },
      onSnapshot: function () {
        subscriptions.push(this);
        return function () {
          unsubscribeCount += 1;
        };
      },
      get: async function () {
        return { empty: true };
      },
      limit: function () {
        return this;
      },
      doc: function (id) {
        return makeDocument(collectionName, id);
      },
      add: async function (data) {
        writes.push({ operation: "add", collection: collectionName, data: data });
        return { id: "generated-" + (++nextId) };
      }
    };
    queries.push(query);
    return query;
  }

  function makeDocument(collectionName, id) {
    return {
      collectionName: collectionName,
      id: id || "generated-" + (++nextId),
      set: async function (data, options) {
        writes.push({ operation: "set", collection: collectionName, id: this.id, data: data, options: options });
      },
      update: async function (data) {
        writes.push({ operation: "update", collection: collectionName, id: this.id, data: data });
      },
      get: async function () {
        return { exists: false, data: function () { return undefined; } };
      },
      delete: async function () {
        writes.push({ operation: "delete", collection: collectionName, id: this.id });
      },
      collection: function (childCollection) {
        return makeQuery(collectionName + "/" + this.id + "/" + childCollection);
      }
    };
  }

  return {
    writes: writes,
    queries: queries,
    subscriptions: subscriptions,
    get unsubscribeCount() {
      return unsubscribeCount;
    },
    collection: makeQuery,
    batch: function () {
      return {
        set: function (ref, data) {
          writes.push({ operation: "batch-set", collection: ref.collectionName, id: ref.id, data: data });
        },
        delete: function (ref) {
          writes.push({ operation: "batch-delete", collection: ref.collectionName, id: ref.id });
        },
        commit: async function () {}
      };
    }
  };
}

function loadStorage() {
  const db = createDatabase();
  const localStorage = createLocalStorage();
  const auth = { currentUser: { uid: "student-1" } };
  const window = {
    RuangBKFirebase: {
      db: db,
      auth: auth
    },
    Uint8Array: Uint8Array,
    crypto: {
      getRandomValues: function (bytes) {
        bytes.forEach(function (_, index) {
          bytes[index] = index + 1;
        });
        return bytes;
      }
    }
  };
  const context = vm.createContext({
    window: window,
    localStorage: localStorage,
    console: console
  });
  const source = fs.readFileSync(path.join(__dirname, "..", "www", "js", "data", "storage.js"), "utf8");
  vm.runInContext(source, context);
  return {
    storage: window.RuangBKStorage,
    db: db,
    localStorage: localStorage,
    window: window,
    auth: auth
  };
}

test("registration validation enforces student identity fields", function () {
  const window = {};
  const context = vm.createContext({ window: window });
  const source = fs.readFileSync(path.join(__dirname, "..", "www", "js", "modules", "auth.js"), "utf8");
  vm.runInContext(source, context);
  const validate = window.RuangBKAuth.validateStudentRegistration;

  assert.equal(validate({
    nama: "Alya",
    email: "alya@example.test",
    jenjang: "SMA",
    nisn: "0123456789",
    password: "password123"
  }), "");
  assert.match(validate({
    nama: "Alya",
    email: "alya@example.test",
    jenjang: "SMA",
    nisn: "123",
    password: "password123"
  }), /NISN/);
  assert.match(validate({
    nama: "Alya",
    email: "alya@example.test",
    jenjang: "SMA",
    nisn: "0123456789",
    password: "short"
  }), /Password/);
});

test("session builder preserves Admin and counselor account status", function () {
  const window = {};
  const context = vm.createContext({ window: window });
  const source = fs.readFileSync(path.join(__dirname, "..", "www", "js", "modules", "auth.js"), "utf8");
  vm.runInContext(source, context);

  const adminSession = window.buildSessionFromProfile("admin-1", "admin@example.test", {
    role: "admin",
    nama: "Admin Sekolah"
  });
  const inactiveCounselor = window.buildSessionFromProfile("teacher-1", "guru@example.test", {
    role: "guru_bk",
    status: "nonaktif"
  });

  assert.equal(adminSession.role, "admin");
  assert.equal(adminSession.detail, "Admin Sekolah");
  assert.equal(inactiveCounselor.role, "guru_bk");
  assert.equal(inactiveCounselor.status, "nonaktif");
});

test("student registration cannot create a Guru BK profile", async function () {
  const env = loadStorage();

  await assert.rejects(
    env.storage.saveUser("student-1", { nama: "Alya", role: "guru_bk" }),
    /hanya dapat ditetapkan oleh admin/
  );
  assert.equal(env.db.writes.length, 0);
});

test("profile updates reject attempts to change role", async function () {
  const env = loadStorage();

  await assert.rejects(
    env.storage.updateUser("student-1", { role: "guru_bk" }),
    /tidak dapat diubah/
  );
  assert.equal(env.db.writes.length, 0);
});

test("consultation payload preserves student notes", async function () {
  const env = loadStorage();

  await env.storage.createConsultation({
    studentUid: "student-1",
    topik: "Konsultasi",
    catatan: "Saya ingin membahas pilihan jurusan."
  });

  assert.equal(env.db.writes[0].data.catatan, "Saya ingin membahas pilihan jurusan.");
});

test("public story payload does not contain its owner's UID", async function () {
  const env = loadStorage();
  env.storage.setSession({ uid: "student-1", role: "siswa" });

  await env.storage.createStory({
    alias: "Anonim",
    isi: "Cerita yang cukup panjang.",
    authorUid: "student-1"
  });

  const publicStory = env.db.writes.find(function (write) {
    return write.operation === "batch-set" && write.collection === "stories";
  });
  const ownerRecord = env.db.writes.find(function (write) {
    return write.operation === "batch-set" && write.collection === "storyOwners";
  });

  assert.ok(publicStory);
  assert.equal(Object.prototype.hasOwnProperty.call(publicStory.data, "authorUid"), false);
  assert.equal(publicStory.data.privacySafe, true);
  assert.equal(ownerRecord.data.authorUid, "student-1");
});

test("public empathy records do not contain a user's UID", async function () {
  const env = loadStorage();
  env.storage.setSession({ uid: "student-1", role: "siswa" });

  await env.storage.toggleEmpathy("story-1", "student-1");

  const publicReaction = env.db.writes.find(function (write) {
    return write.operation === "batch-set" && write.collection === "stories/story-1/empathy";
  });
  const privateMarker = env.db.writes.find(function (write) {
    return write.operation === "batch-set" && write.collection === "users/student-1/storyEmpathy";
  });

  assert.ok(publicReaction);
  assert.notEqual(publicReaction.id, "student-1");
  assert.equal(Object.prototype.hasOwnProperty.call(publicReaction.data, "uid"), false);
  assert.equal(publicReaction.data.anonymous, true);
  assert.ok(privateMarker);
  assert.equal(privateMarker.data.reactionId, publicReaction.id);
});

test("student sync queries only that student's consultations and visible stories", function () {
  const env = loadStorage();
  env.storage.syncFromFirebase(function () {}, { uid: "student-1", role: "siswa" });

  function filterFor(collectionName) {
    const query = env.db.queries.find(function (item) {
      return item.collectionName === collectionName;
    });
    return query && query.filters;
  }

  assert.deepEqual(filterFor("consultations"), [
    { field: "studentUid", operator: "==", value: "student-1" }
  ]);
  assert.deepEqual(filterFor("stories"), [
    { field: "status", operator: "==", value: "tampil" },
    { field: "privacySafe", operator: "==", value: true }
  ]);
  assert.deepEqual(filterFor("storyOwners"), [
    { field: "authorUid", operator: "==", value: "student-1" }
  ]);
  assert.equal(env.db.queries.some(function (item) {
    return item.collectionName === "reports";
  }), false);
});

test("logout clears cached app data and detaches Firestore listeners", function () {
  const env = loadStorage();
  env.storage.init();
  env.storage.setSession({ uid: "student-1", role: "siswa" });
  env.storage.syncFromFirebase(function () {}, { uid: "student-1", role: "siswa" });
  const subscriptionCount = env.db.subscriptions.length;

  env.storage.clearSession();

  assert.equal(env.db.unsubscribeCount, subscriptionCount);
  assert.equal(env.localStorage.getItem("ruangbk_session"), null);
  assert.equal(env.localStorage.getItem("ruangbk_materials"), null);
  assert.equal(env.localStorage.getItem("ruangbk_reports"), null);
});

test("automatic sample data seeding is disabled by default", async function () {
  const env = loadStorage();

  await env.storage.seedInitialDataIfEmpty({ uid: "teacher-1", role: "guru_bk" });
  assert.equal(env.db.queries.length, 0);
  assert.equal(env.db.writes.length, 0);
});

test("admin can list only accounts filtered to the Guru BK role", async function () {
  const env = loadStorage();
  env.auth.currentUser = { uid: "admin-1" };
  env.storage.setSession({ uid: "admin-1", role: "admin" });

  await env.storage.getCounselorAccounts();

  assert.deepEqual(env.db.queries[0].filters, [
    { field: "role", operator: "==", value: "guru_bk" }
  ]);
});

test("non-admin sessions cannot use counselor account management", async function () {
  const env = loadStorage();
  env.storage.setSession({ uid: "student-1", role: "siswa" });

  await assert.rejects(env.storage.getCounselorAccounts(), /hanya tersedia untuk Admin Sekolah/);
  assert.equal(env.db.queries.length, 0);
});

test("admin can activate or deactivate a counselor without changing its role", async function () {
  const env = loadStorage();
  env.auth.currentUser = { uid: "admin-1" };
  env.storage.setSession({ uid: "admin-1", role: "admin" });

  await env.storage.setCounselorAccountStatus("teacher-1", "nonaktif");

  assert.equal(env.db.writes[0].operation, "update");
  assert.equal(env.db.writes[0].collection, "users");
  assert.equal(env.db.writes[0].id, "teacher-1");
  assert.equal(env.db.writes[0].data.status, "nonaktif");
  await assert.rejects(
    env.storage.setCounselorAccountStatus("teacher-1", "admin"),
    /Status akun Guru BK tidak valid/
  );
});

test("creating a counselor uses a secondary auth app and records an active Guru BK profile", async function () {
  const env = loadStorage();
  env.auth.currentUser = { uid: "admin-1" };
  env.storage.setSession({ uid: "admin-1", role: "admin" });
  let helperSignOutCount = 0;
  const helperAuth = {
    currentUser: null,
    setPersistence: async function (persistence) {
      assert.equal(persistence, "none");
    },
    createUserWithEmailAndPassword: async function (email, password) {
      assert.equal(email, "guru@example.test");
      assert.equal(password.length, 24);
      this.currentUser = {
        uid: "new-counselor",
        delete: async function () {}
      };
      return { user: this.currentUser };
    },
    signOut: async function () {
      helperSignOutCount += 1;
      this.currentUser = null;
    }
  };
  const secondaryApp = {
    name: "SecondaryAdminHelper",
    auth: function () { return helperAuth; }
  };
  env.window.firebase = {
    apps: [{ name: "[DEFAULT]", options: {} }],
    app: function () { return { options: { projectId: "ruangbk-test" } }; },
    initializeApp: function (options, name) {
      assert.equal(name, "SecondaryAdminHelper");
      this.apps.push(secondaryApp);
      return secondaryApp;
    },
    auth: { Auth: { Persistence: { NONE: "none" } } }
  };

  await assert.rejects(env.storage.createCounselorAccount({
    nama: "Guru BK",
    email: "guru@example.test",
    nip: "12a34",
    asalSekolah: "SMA Contoh"
  }), /NIP boleh kosong atau maksimal 18 digit/);
  await assert.rejects(env.storage.createCounselorAccount({
    nama: "Guru BK",
    email: "guru@example.test",
    nip: "1234567890123456789",
    asalSekolah: "SMA Contoh"
  }), /NIP boleh kosong atau maksimal 18 digit/);

  const created = await env.storage.createCounselorAccount({
    nama: "Guru BK",
    email: "Guru@example.test",
    nip: "",
    asalSekolah: "SMA Contoh"
  });
  const profileWrite = env.db.writes.find(function (write) {
    return write.operation === "set" && write.collection === "users";
  });

  assert.equal(env.auth.currentUser.uid, "admin-1");
  assert.equal(profileWrite.id, "new-counselor");
  assert.equal(profileWrite.data.role, "guru_bk");
  assert.equal(profileWrite.data.status, "aktif");
  assert.equal(profileWrite.data.email, "guru@example.test");
  assert.equal(profileWrite.data.nip, "");
  assert.equal(profileWrite.data.asalSekolah, "SMA Contoh");
  assert.equal(created.email, "guru@example.test");
  assert.equal(created.temporaryPassword.length, 24);
  assert.equal(helperSignOutCount, 1);
});
