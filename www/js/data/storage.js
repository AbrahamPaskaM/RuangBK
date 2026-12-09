// ==========================================
// DATA LAYER & FIREBASE RTDB CACHE (RUANGBK)
// Selaras dengan Kode 3.1 & Tabel 3.4 Makalah
// ==========================================
(function (global) {
  "use strict";

  const STORAGE_KEYS = {
    SESSION: "ruangbk_session",
    MATERIALS: "ruangbk_materials",
    SCHEDULES: "ruangbk_schedules",
    CONSULTATIONS: "ruangbk_consultations",
    STORIES: "ruangbk_stories",
    STORY_OWNERS: "ruangbk_story_owners",
    COMMENTS: "ruangbk_comments",
    EMPATHY: "ruangbk_empathy",
    REPORTS: "ruangbk_reports"
  };

  const SEED_MATERIALS = {
    "mat-01": {
      judul: "Mengatasi Rasa Canggung Saat Konsultasi ke Ruang BK",
      kategori: "KARIR & BELAJAR",
      isi: "Ruang BK bukan tempat hukuman, melainkan ruang aman untuk merancang masa depan dan bercerita tanpa penghakiman. Tentukan satu topik utama sebelum datang, ajukan jadwal lewat RuangBK agar tidak bentrok dengan jam pelajaran, dan ingat bahwa semua cerita dilindungi asas kerahasiaan konseling.",
      authorUid: "seed-guru-bk",
      createdAt: 1731542400000
    },
    "mat-02": {
      judul: "Cara Memilih Jurusan Kuliah Sesuai Minat & Bakat",
      kategori: "PANDUAN BK",
      isi: "Kenali potensi diri sejak kelas X hingga XII agar tidak salah arah saat kelulusan. Catat mata pelajaran yang paling membuatmu antusias, diskusikan hasil evaluasi belajar bersama Guru BK, dan pelajari prospek karir jurusan yang diminati.",
      authorUid: "seed-guru-bk",
      createdAt: 1731628800000
    }
  };

  const SEED_SCHEDULES = {
    "sch-01": {
      tanggal: "2026-11-27",
      jamMulai: "09:00",
      jamSelesai: "09:45",
      tempat: "Ruang BK 1 (Tatap Muka)",
      guruUid: "seed-guru-bk",
      tersedia: true
    },
    "sch-02": {
      tanggal: "2026-11-28",
      jamMulai: "10:30",
      jamSelesai: "11:15",
      tempat: "Ruang BK 1 (Tatap Muka)",
      guruUid: "seed-guru-bk",
      tersedia: true
    }
  };

  const SEED_STORIES = {
    "story-105": {
      alias: "Anonim #105",
      isi: "Kadang masih suka bingung mau ambil jurusan kuliah apa setelah lulus nanti, takut salah pilih dan mengecewakan orang tua...",
      kategori: "Curhat",
      authorUid: "seed-siswa-105",
      status: "tampil",
      createdAt: 1731715200000
    },
    "story-201": {
      alias: "Anonim #201",
      isi: "Buat teman-teman yang lagi capek belajar buat ujian akhir, istirahat sebentar nggak apa-apa kok. Yang penting besok lanjut pelan-pelan lagi!",
      kategori: "Motivasi",
      authorUid: "seed-siswa-201",
      status: "tampil",
      createdAt: 1731722400000
    },
    "story-202": {
      alias: "Anonim #202",
      isi: "Ada yang pernah merasa susah fokus saat belajar di rumah karena suasana berisik? Biasanya kalian mengatasinya gimana ya?",
      kategori: "Pertanyaan",
      authorUid: "seed-siswa-202",
      status: "tampil",
      createdAt: 1731726000000
    },
    "story-203": {
      alias: "Anonim #203",
      isi: "Hari ini akhirnya berani daftar konseling ke Guru BK setelah sekian lama ragu. Ternyata beneran lega banget bisa cerita tanpa dihakimi.",
      kategori: "Curhat",
      authorUid: "seed-siswa-203",
      status: "tampil",
      createdAt: 1731729600000
    },
    "story-204": {
      alias: "Anonim #204",
      isi: "Ingat, nilai ulangan yang kurang memuaskan bukan berarti masa depanmu hancur. Masih banyak kesempatan buat memperbaiki dan berkembang.",
      kategori: "Motivasi",
      authorUid: "seed-siswa-204",
      status: "tampil",
      createdAt: 1731733200000
    },
    "story-205": {
      alias: "Anonim #205",
      isi: "Akhir-akhir ini sering overthinking soal pergaulan di kelas. Takut dianggap aneh kalau nggak ikut-ikutan tren teman.",
      kategori: "Curhat",
      authorUid: "seed-siswa-205",
      status: "tampil",
      createdAt: 1731736800000
    },
    "story-206": {
      alias: "Anonim #206",
      isi: "Kalau mau konsultasi soal pemilihan jurusan SNBP/SNBT, sebaiknya bawa rapor semester 1 sampai 4 ya?",
      kategori: "Pertanyaan",
      authorUid: "seed-siswa-206",
      status: "tampil",
      createdAt: 1731740400000
    },
    "story-207": {
      alias: "Anonim #207",
      isi: "Terima kasih buat yang sudah kasih empati di ceritaku kemarin. Rasanya hangat banget tahu masih ada yang peduli.",
      kategori: "Lainnya",
      authorUid: "seed-siswa-207",
      status: "tampil",
      createdAt: 1731744000000
    },
    "story-208": {
      alias: "Anonim #208",
      isi: "Jadwal ekskul sama tugas kelompok minggu ini numpuk banget. Lagi belajar atur waktu pakai teknik Pomodoro biar nggak keteteran.",
      kategori: "Curhat",
      authorUid: "seed-siswa-208",
      status: "tampil",
      createdAt: 1731747600000
    },
    "story-209": {
      alias: "Anonim #209",
      isi: "Semangat buat kamu yang hari ini merasa sendirian di sekolah. Kamu berharga, dan pelan-pelan semuanya pasti membaik!",
      kategori: "Motivasi",
      authorUid: "seed-siswa-209",
      status: "tampil",
      createdAt: 1731751200000
    },
    "story-210": {
      alias: "Anonim #210",
      isi: "Apakah cerita yang kita kirim di Safe Space ini benar-benar tidak bisa dilihat nama aslinya oleh teman sekelas?",
      kategori: "Pertanyaan",
      authorUid: "seed-siswa-210",
      status: "tampil",
      createdAt: 1731754800000
    },
    "story-211": {
      alias: "Anonim #211",
      isi: "Kadang pengen cerita ke orang tua kalau lagi stres sama pelajaran, tapi takut malah dibilang kurang bersyukur.",
      kategori: "Curhat",
      authorUid: "seed-siswa-211",
      status: "tampil",
      createdAt: 1731758400000
    },
    "story-212": {
      alias: "Anonim #212",
      isi: "Setiap langkah kecil yang kamu ambil hari ini tetap dihitung sebagai kemajuan. Jangan bandingkan prosesmu dengan orang lain.",
      kategori: "Motivasi",
      authorUid: "seed-siswa-212",
      status: "tampil",
      createdAt: 1731762000000
    },
    "story-213": {
      alias: "Anonim #213",
      isi: "Baru pindah sekolah semester ini dan masih canggung buat mulai ngobrol sama teman baru. Ada tips biar lebih percaya diri?",
      kategori: "Pertanyaan",
      authorUid: "seed-siswa-213",
      status: "tampil",
      createdAt: 1731765600000
    },
    "story-214": {
      alias: "Anonim #214",
      isi: "Hari ini berhasil presentasi di depan kelas tanpa gemetar berlebihan! Ternyata latihan di depan cermin semalam membantu banget.",
      kategori: "Lainnya",
      authorUid: "seed-siswa-214",
      status: "tampil",
      createdAt: 1731769200000
    },
    "story-215": {
      alias: "Anonim #215",
      isi: "Lagi bingung antara lanjut kuliah atau kerja dulu setelah lulus SMK nanti. Pengen diskusi bareng Guru BK minggu depan.",
      kategori: "Curhat",
      authorUid: "seed-siswa-215",
      status: "tampil",
      createdAt: 1731772800000
    },
    "story-216": {
      alias: "Anonim #216",
      isi: "Jangan lupa minum air putih dan tidur cukup malam ini ya, teman-teman. Kesehatan mental juga butuh tubuh yang istirahat.",
      kategori: "Motivasi",
      authorUid: "seed-siswa-216",
      status: "tampil",
      createdAt: 1731776400000
    },
    "story-217": {
      alias: "Anonim #217",
      isi: "Berapa lama biasanya pengajuan jadwal konseling disetujui oleh Guru BK?",
      kategori: "Pertanyaan",
      authorUid: "seed-siswa-217",
      status: "tampil",
      createdAt: 1731780000000
    },
    "story-218": {
      alias: "Anonim #218",
      isi: "Merasa bersalah karena sering menunda tugas padahal tahu deadline-nya sudah dekat. Mau mulai ubah kebiasaan buruk ini pelan-pelan.",
      kategori: "Curhat",
      authorUid: "seed-siswa-218",
      status: "tampil",
      createdAt: 1731783600000
    },
    "story-220": {
      alias: "Anonim #220",
      isi: "Suka banget sama suasana Safe Space di sini. Rasanya tenang bisa baca cerita yang saling menguatkan satu sama lain.",
      kategori: "Lainnya",
      authorUid: "seed-siswa-220",
      status: "tampil",
      createdAt: 1731787200000
    },
    "story-219": {
      alias: "Anonim #219",
      isi: "Ada yang tahu masalah siswa kelas X-2 yang kemarin dipanggil ke ruang BK? Ceritain di sini, dong.",
      authorUid: "seed-siswa-219",
      status: "disembunyikan",
      createdAt: 1731718800000
    }
  };

  const SEED_DATA_ENABLED = global.RUANGBK_ENABLE_SEED_DATA === true;
  let activeSyncUid = "";
  let activeSyncRole = "";
  let syncGeneration = 0;
  let firebaseUnsubscribers = [];
  let storyUnsubscribers = {};
  let syncCallback = null;
  let seedAttempted = false;

  function getDb() {
    return global.RuangBKFirebase && global.RuangBKFirebase.db
      ? global.RuangBKFirebase.db
      : null;
  }

  function requireAdminContext() {
    const db = getDb();
    const session = global.RuangBKStorage && global.RuangBKStorage.getSession();
    const auth = global.RuangBKFirebase && global.RuangBKFirebase.auth;
    if (!db || !session || session.role !== "admin" || !auth || !auth.currentUser || auth.currentUser.uid !== session.uid) {
      throw new Error("Fitur ini hanya tersedia untuk Admin Sekolah yang sedang masuk.");
    }
    return { db: db, session: session, auth: auth };
  }

  function generateTemporaryPassword() {
    const cryptoApi = global.crypto;
    if (!cryptoApi || typeof cryptoApi.getRandomValues !== "function" || typeof global.Uint8Array !== "function") {
      throw new Error("Browser ini tidak menyediakan generator kata sandi yang aman.");
    }
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
    const bytes = new global.Uint8Array(24);
    cryptoApi.getRandomValues(bytes);
    return Array.prototype.map.call(bytes, function (byte) {
      return alphabet.charAt(byte % alphabet.length);
    }).join("");
  }

  function readCache(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeCache(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // Abaikan jika quota storage penuh
    }
  }

  function mapObjectToArray(obj, idField) {
    if (!obj || typeof obj !== "object") return [];
    return Object.keys(obj)
      .map(function (key) {
        const item = obj[key];
        if (!item || typeof item !== "object") return null;
        return Object.assign({ [idField || "id"]: key }, item);
      })
      .filter(Boolean)
      .sort(function (a, b) {
        return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0);
      });
  }

  function snapshotToMap(querySnapshot) {
    const map = {};
    if (!querySnapshot || typeof querySnapshot.forEach !== "function") return map;
    querySnapshot.forEach(function (doc) {
      map[doc.id] = doc.data() || {};
    });
    return map;
  }

  function notifySync() {
    if (typeof syncCallback === "function") {
      syncCallback();
    }
  }

  function clearDataCache() {
    Object.keys(STORAGE_KEYS).forEach(function (key) {
      if (key !== "SESSION") {
        localStorage.removeItem(STORAGE_KEYS[key]);
      }
    });
  }

  function detachFirebaseListeners() {
    syncGeneration += 1;
    firebaseUnsubscribers.forEach(function (unsubscribe) {
      unsubscribe();
    });
    firebaseUnsubscribers = [];
    storyUnsubscribers = {};
    activeSyncUid = "";
    activeSyncRole = "";
  }

  function listenToQuery(query, callback, label, generation) {
    const rawUnsubscribe = query.onSnapshot(
      function (snapshot) {
        if (generation === syncGeneration) callback(snapshot);
      },
      function (error) {
        if (generation === syncGeneration) {
          console.warn("[RuangBKStorage] Gagal sync " + label + ":", error && error.message);
        }
      }
    );
    let active = true;
    const unsubscribe = function () {
      if (!active) return;
      active = false;
      rawUnsubscribe();
    };
    firebaseUnsubscribers.push(unsubscribe);
    return unsubscribe;
  }

  function updateStoryListeners(db, stories, generation) {
    const storyIds = Object.keys(stories || {});
    const activeStoryIds = {};
    storyIds.forEach(function (storyId) {
      activeStoryIds[storyId] = true;
    });

    Object.keys(storyUnsubscribers).forEach(function (storyId) {
      if (activeStoryIds[storyId]) return;
      storyUnsubscribers[storyId].comments();
      storyUnsubscribers[storyId].empathy();
      storyUnsubscribers[storyId].myEmpathy();
      delete storyUnsubscribers[storyId];

      const comments = readCache(STORAGE_KEYS.COMMENTS, {});
      const empathy = readCache(STORAGE_KEYS.EMPATHY, {});
      delete comments[storyId];
      delete empathy[storyId];
      writeCache(STORAGE_KEYS.COMMENTS, comments);
      writeCache(STORAGE_KEYS.EMPATHY, empathy);
    });

    storyIds.forEach(function (storyId) {
      if (storyUnsubscribers[storyId]) return;
      const storyRef = db.collection("stories").doc(storyId);
      const commentsQuery = activeSyncRole === "guru_bk"
        ? storyRef.collection("comments")
        : storyRef.collection("comments").where("privacySafe", "==", true);
      const commentsUnsubscribe = listenToQuery(
        commentsQuery,
        function (snapshot) {
          const allComments = readCache(STORAGE_KEYS.COMMENTS, {});
          allComments[storyId] = snapshotToMap(snapshot);
          writeCache(STORAGE_KEYS.COMMENTS, allComments);
          notifySync();
        },
        "komentar cerita " + storyId,
        generation
      );
      const empathyQuery = activeSyncRole === "guru_bk"
        ? storyRef.collection("empathy")
        : storyRef.collection("empathy").where("anonymous", "==", true);
      const empathyUnsubscribe = listenToQuery(
        empathyQuery,
        function (snapshot) {
          const allEmpathy = readCache(STORAGE_KEYS.EMPATHY, {});
          const empathy = allEmpathy[storyId] || { count: 0, likedByMe: false };
          let count = 0;
          snapshot.forEach(function (doc) {
            const data = doc.data() || {};
            if (data.active !== false) count += 1;
          });
          empathy.count = count;
          allEmpathy[storyId] = empathy;
          writeCache(STORAGE_KEYS.EMPATHY, allEmpathy);
          notifySync();
        },
        "empati cerita " + storyId,
        generation
      );
      let myEmpathyUnsubscribe = function () {};
      if (activeSyncRole !== "guru_bk" && activeSyncUid) {
        myEmpathyUnsubscribe = listenToQuery(
          db.collection("users").doc(activeSyncUid).collection("storyEmpathy").doc(storyId),
          function (snapshot) {
            const allEmpathy = readCache(STORAGE_KEYS.EMPATHY, {});
            const empathy = allEmpathy[storyId] || { count: 0, likedByMe: false };
            empathy.likedByMe = Boolean(snapshot.exists);
            allEmpathy[storyId] = empathy;
            writeCache(STORAGE_KEYS.EMPATHY, allEmpathy);
            notifySync();
          },
          "empati pribadi cerita " + storyId,
          generation
        );
      }
      storyUnsubscribers[storyId] = {
        comments: commentsUnsubscribe,
        empathy: empathyUnsubscribe,
        myEmpathy: myEmpathyUnsubscribe
      };
    });
  }

  const RuangBKStorage = {
    init: function () {
      if (!localStorage.getItem(STORAGE_KEYS.MATERIALS)) {
        writeCache(STORAGE_KEYS.MATERIALS, SEED_DATA_ENABLED ? SEED_MATERIALS : {});
      }
      if (!localStorage.getItem(STORAGE_KEYS.SCHEDULES)) {
        writeCache(STORAGE_KEYS.SCHEDULES, SEED_DATA_ENABLED ? SEED_SCHEDULES : {});
      }
      if (!localStorage.getItem(STORAGE_KEYS.CONSULTATIONS)) {
        writeCache(STORAGE_KEYS.CONSULTATIONS, {});
      }
      if (!localStorage.getItem(STORAGE_KEYS.STORIES)) {
        writeCache(STORAGE_KEYS.STORIES, SEED_DATA_ENABLED ? SEED_STORIES : {});
      }
      if (!localStorage.getItem(STORAGE_KEYS.STORY_OWNERS)) {
        writeCache(STORAGE_KEYS.STORY_OWNERS, {});
      }
      if (!localStorage.getItem(STORAGE_KEYS.COMMENTS)) {
        writeCache(STORAGE_KEYS.COMMENTS, {});
      }
      if (!localStorage.getItem(STORAGE_KEYS.EMPATHY)) {
        writeCache(STORAGE_KEYS.EMPATHY, {});
      }
      if (!localStorage.getItem(STORAGE_KEYS.REPORTS)) {
        writeCache(STORAGE_KEYS.REPORTS, {});
      }
    },

    // ==========================================
    // SESSION LOKAL
    // ==========================================
    getSession: function () {
      return readCache(STORAGE_KEYS.SESSION, null);
    },

    setSession: function (user) {
      writeCache(STORAGE_KEYS.SESSION, user);
    },

    clearSession: function () {
      detachFirebaseListeners();
      localStorage.removeItem(STORAGE_KEYS.SESSION);
      clearDataCache();
    },

    // ==========================================
    // SINKRONISASI REAL-TIME & SEED DATA (FIRESTORE)
    // ==========================================
    syncFromFirebase: function (onUpdate, session) {
      if (typeof onUpdate === "function") {
        syncCallback = onUpdate;
      }
      const db = getDb();
      if (!db || !session || !session.uid) {
        throw new Error("Sesi Firebase diperlukan untuk memulai sinkronisasi.");
      }

      if (session.role === "admin") {
        detachFirebaseListeners();
        clearDataCache();
        return;
      }

      const role = session.role === "guru_bk" || session.role === "counselor" ? "guru_bk" : "siswa";
      if (activeSyncUid === session.uid && activeSyncRole === role) return;

      detachFirebaseListeners();
      clearDataCache();
      activeSyncUid = session.uid;
      activeSyncRole = role;
      const generation = syncGeneration;

      function listenToCollection(query, cacheKey, label) {
        listenToQuery(query, function (snapshot) {
          writeCache(cacheKey, snapshotToMap(snapshot));
          notifySync();
        }, label, generation);
      }

      listenToCollection(db.collection("materials"), STORAGE_KEYS.MATERIALS, "materi");
      listenToCollection(db.collection("schedules"), STORAGE_KEYS.SCHEDULES, "jadwal");

      const consultationsQuery = role === "guru_bk"
        ? db.collection("consultations")
        : db.collection("consultations").where("studentUid", "==", session.uid);
      listenToCollection(consultationsQuery, STORAGE_KEYS.CONSULTATIONS, "konsultasi");

      if (role === "guru_bk") {
        listenToCollection(db.collection("reports"), STORAGE_KEYS.REPORTS, "laporan");
      } else {
        writeCache(STORAGE_KEYS.REPORTS, {});
      }

      const storiesQuery = role === "guru_bk"
        ? db.collection("stories")
        : db.collection("stories")
          .where("status", "==", "tampil")
          .where("privacySafe", "==", true);
      const storyOwnersQuery = role === "guru_bk"
        ? db.collection("storyOwners")
        : db.collection("storyOwners").where("authorUid", "==", session.uid);
      listenToCollection(storyOwnersQuery, STORAGE_KEYS.STORY_OWNERS, "kepemilikan cerita");

      listenToQuery(storiesQuery, function (snapshot) {
        const stories = snapshotToMap(snapshot);
        writeCache(STORAGE_KEYS.STORIES, stories);
        updateStoryListeners(db, stories, generation);
        notifySync();
      }, "cerita", generation);

      writeCache(STORAGE_KEYS.COMMENTS, {});
      writeCache(STORAGE_KEYS.EMPATHY, {});
    },

    seedInitialDataIfEmpty: async function (session) {
      if (!SEED_DATA_ENABLED || !session || session.role !== "guru_bk") return;
      const db = getDb();
      if (!db || seedAttempted) return;
      seedAttempted = true;

      const seeds = [
        { path: "materials", data: SEED_MATERIALS, key: STORAGE_KEYS.MATERIALS },
        { path: "schedules", data: SEED_SCHEDULES, key: STORAGE_KEYS.SCHEDULES }
      ];

      await Promise.all(
        seeds.map(async function (item) {
          try {
            const snap = await db.collection(item.path).limit(1).get();
            if (snap.empty) {
              const batch = db.batch();
              Object.keys(item.data).forEach(function (docId) {
                const ref = db.collection(item.path).doc(docId);
                batch.set(ref, item.data[docId]);
              });
              await batch.commit();
              writeCache(item.key, item.data);
            }
          } catch (err) {
            console.warn("[RuangBKStorage] Seed " + item.path + " dilewati:", err && err.message);
          }
        })
      );
    },

    // ==========================================
    // USERS (users/{uid})
    // ==========================================
    getUser: async function (uid) {
      const db = getDb();
      if (!db || !uid) return null;
      const snap = await db.collection("users").doc(uid).get();
      return snap.exists ? snap.data() : null;
    },

    saveUser: async function (uid, profile) {
      const db = getDb();
      if (!db || !uid) throw new Error("Firebase Firestore atau UID tidak tersedia.");
      if (profile && profile.role && profile.role !== "siswa") {
        throw new Error("Peran Guru BK hanya dapat ditetapkan oleh admin.");
      }
      const jenjang = profile.jenjang || "SMA";

      const payload = {
        nama: profile.nama || "",
        role: "siswa",
        nisn: profile.nisn || "",
        jenjang: jenjang,
        asalSekolah: profile.asalSekolah || "",
        kelas: profile.kelas || "",
        ...(jenjang !== "SMP" ? { jurusan: profile.jurusan || "" } : {}),
        sekolahKelas: profile.sekolahKelas || "",
        createdAt: profile.createdAt || Date.now()
      };

      await db.collection("users").doc(uid).set(payload);
      return payload;
    },

    updateUser: async function (uid, patch) {
      const db = getDb();
      if (!db || !uid) throw new Error("Firebase Firestore atau UID tidak tersedia.");
      if (patch && Object.prototype.hasOwnProperty.call(patch, "role")) {
        throw new Error("Peran pengguna tidak dapat diubah dari aplikasi.");
      }
      await db.collection("users").doc(uid).set(patch, { merge: true });
    },

    updateUserProfile: async function (uid, payload) {
      const db = getDb();
      const session = this.getSession() || {};
      if (!db || !uid || session.uid !== uid) {
        throw new Error("Sesi pengguna tidak valid untuk memperbarui profil.");
      }
      const existing = await this.getUser(uid);
      if (!existing || (existing.role !== "siswa" && existing.role !== "guru_bk")) {
        throw new Error("Profil pengguna tidak ditemukan atau perannya tidak valid.");
      }
      const role = existing.role;
      const jenjang = session.jenjang || "SMA";

      const cleanPayload = role === "guru_bk"
        ? {
            nama: String(payload.nama || "").trim(),
            asalSekolah: String(payload.asalSekolah || "").trim(),
            ruangDefault: String(payload.ruangDefault || "").trim()
          }
        : {
            nama: String(payload.nama || "").trim(),
            asalSekolah: String(payload.asalSekolah || "").trim(),
            kelas: String(payload.kelas || "").trim(),
            ...(jenjang !== "SMP" ? { jurusan: String(payload.jurusan || "").trim() } : {})
          };

      const sekolahKelas = role === "guru_bk"
        ? (cleanPayload.asalSekolah ? "Guru BK • " + cleanPayload.asalSekolah : (session.sekolahKelas || "Guru BK"))
        : ([cleanPayload.asalSekolah, cleanPayload.kelas, cleanPayload.jurusan].filter(Boolean).join(" • ") || session.sekolahKelas || "Siswa");

      cleanPayload.sekolahKelas = sekolahKelas;

      if (db && uid) {
        await db.collection("users").doc(uid).set(cleanPayload, { merge: true });
      }

      const updatedSession = Object.assign({}, session, cleanPayload, {
        name: cleanPayload.nama || session.name || session.nama || "Pengguna",
        detail: role === "guru_bk" ? sekolahKelas : `${jenjang} • ${sekolahKelas}`
      });
      this.setSession(updatedSession);
      return updatedSession;
    },

    getCounselorAccounts: async function () {
      const context = requireAdminContext();
      const snapshot = await context.db.collection("users").where("role", "==", "guru_bk").get();
      return mapObjectToArray(snapshotToMap(snapshot), "id").sort(function (a, b) {
        return String(a.nama || "").localeCompare(String(b.nama || ""), "id");
      });
    },

    createCounselorAccount: async function (details) {
      const context = requireAdminContext();
      const name = String((details && details.nama) || "").trim();
      const email = String((details && details.email) || "").trim().toLowerCase();
      const nip = String((details && details.nip) || "").trim();
      const school = String((details && details.asalSekolah) || "").trim();
      if (!name || !school || (nip && !/^\d{1,18}$/.test(nip)) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("Nama, email valid, dan asal sekolah wajib diisi. NIP boleh kosong atau maksimal 18 digit.");
      }

      const firebaseApi = global.firebase;
      if (!firebaseApi || !Array.isArray(firebaseApi.apps) || typeof firebaseApi.initializeApp !== "function") {
        throw new Error("Firebase Authentication belum siap untuk membuat akun Guru BK.");
      }

      let secondaryApp = firebaseApi.apps.find(function (app) {
        return app.name === "SecondaryAdminHelper";
      });
      if (!secondaryApp) {
        secondaryApp = firebaseApi.initializeApp(firebaseApi.app().options, "SecondaryAdminHelper");
      }

      const secondaryAuth = secondaryApp.auth();
      const temporaryPassword = generateTemporaryPassword();
      let credential = null;
      let profileSaved = false;
      let operationError = null;
      let cleanupWarning = "";

      try {
        if (secondaryAuth.currentUser) {
          await secondaryAuth.signOut();
        }
        await secondaryAuth.setPersistence(firebaseApi.auth.Auth.Persistence.NONE);
        credential = await secondaryAuth.createUserWithEmailAndPassword(email, temporaryPassword);
        const profile = {
          nama: name,
          email: email,
          role: "guru_bk",
          nip: nip,
          asalSekolah: school,
          sekolahKelas: "Guru BK • " + school,
          ruangDefault: "Ruang BK 1",
          status: "aktif",
          createdAt: Date.now()
        };
        await context.db.collection("users").doc(credential.user.uid).set(profile);
        profileSaved = true;
      } catch (error) {
        operationError = error;
        if (credential && !profileSaved) {
          try {
            await credential.user.delete();
          } catch (rollbackError) {
            operationError = new Error(
              "Profil Guru BK gagal disimpan dan akun Auth tidak berhasil dibatalkan. Hapus akun yatim dari Firebase Console. "
              + ((rollbackError && rollbackError.message) || "")
            );
          }
        }
      }

      try {
        if (secondaryAuth.currentUser) {
          await secondaryAuth.signOut();
        }
      } catch (cleanupError) {
        if (operationError) {
          console.error("[Admin] Gagal membersihkan sesi helper:", cleanupError && cleanupError.message);
        } else {
          cleanupWarning = "Akun berhasil dibuat, tetapi sesi helper belum dapat ditutup. Tutup dan buka kembali aplikasi.";
        }
      }

      if (operationError) throw operationError;
      return {
        uid: credential.user.uid,
        nama: name,
        email: email,
        nip: nip,
        asalSekolah: school,
        temporaryPassword: temporaryPassword,
        cleanupWarning: cleanupWarning
      };
    },

    updateCounselorAccount: async function (uid, details) {
      const context = requireAdminContext();
      const name = String((details && details.nama) || "").trim();
      const nip = String((details && details.nip) || "").trim();
      const school = String((details && details.asalSekolah) || "").trim();
      if (!uid || !name || !school || (nip && !/^\d{1,18}$/.test(nip))) {
        throw new Error("Nama dan asal sekolah wajib diisi. NIP boleh kosong atau maksimal 18 digit.");
      }

      await context.db.collection("users").doc(uid).update({
        nama: name,
        nip: nip,
        asalSekolah: school,
        sekolahKelas: "Guru BK • " + school
      });
    },

    setCounselorAccountStatus: async function (uid, status) {
      const context = requireAdminContext();
      if (!uid || (status !== "aktif" && status !== "nonaktif")) {
        throw new Error("Status akun Guru BK tidak valid.");
      }
      await context.db.collection("users").doc(uid).update({ status: status });
    },

    sendCounselorPasswordReset: async function (uid) {
      const context = requireAdminContext();
      if (!uid) throw new Error("Akun Guru BK tidak valid untuk reset password.");
      const accountSnapshot = await context.db.collection("users").doc(uid).get();
      const account = accountSnapshot.exists ? accountSnapshot.data() || {} : null;
      if (!account || account.role !== "guru_bk") {
        throw new Error("Akun Guru BK tidak ditemukan.");
      }
      const normalizedEmail = String(account.email || "").trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        throw new Error("Email akun Guru BK tidak valid.");
      }
      await context.auth.sendPasswordResetEmail(normalizedEmail);
    },

    // ==========================================
    // MATERIALS (materials/{materialId})
    // ==========================================
    getMaterials: function () {
      return mapObjectToArray(readCache(STORAGE_KEYS.MATERIALS, SEED_DATA_ENABLED ? SEED_MATERIALS : {}), "id");
    },

    getArticles: function () {
      return this.getMaterials();
    },

    fetchMaterials: async function () {
      const db = getDb();
      if (!db) return this.getMaterials();
      const snap = await db.collection("materials").get();
      const val = snapshotToMap(snap);
      writeCache(STORAGE_KEYS.MATERIALS, val);
      return mapObjectToArray(val, "id");
    },

    createMaterial: async function (data) {
      const db = getDb();
      const payload = {
        judul: data.judul || "",
        kategori: data.kategori || "PANDUAN BK",
        isi: data.isi || "",
        authorUid: data.authorUid || "",
        createdAt: data.createdAt || Date.now()
      };
      const cache = readCache(STORAGE_KEYS.MATERIALS, {});
      let id = "mat-" + Date.now();
      if (db) {
        const ref = await db.collection("materials").add(payload);
        id = ref.id;
      }
      cache[id] = payload;
      writeCache(STORAGE_KEYS.MATERIALS, cache);
      return Object.assign({ id: id }, payload);
    },

    updateMaterial: async function (materialId, patch) {
      const db = getDb();
      const cache = readCache(STORAGE_KEYS.MATERIALS, {});
      if (cache[materialId]) {
        cache[materialId] = Object.assign({}, cache[materialId], patch);
        writeCache(STORAGE_KEYS.MATERIALS, cache);
      }
      if (db) {
        await db.collection("materials").doc(materialId).update(patch);
      }
    },

    deleteMaterial: async function (materialId) {
      const db = getDb();
      const cache = readCache(STORAGE_KEYS.MATERIALS, {});
      delete cache[materialId];
      writeCache(STORAGE_KEYS.MATERIALS, cache);
      if (db) {
        await db.collection("materials").doc(materialId).delete();
      }
    },

    // ==========================================
    // SCHEDULES (schedules/{scheduleId})
    // ==========================================
    getSchedules: function () {
      return mapObjectToArray(readCache(STORAGE_KEYS.SCHEDULES, SEED_DATA_ENABLED ? SEED_SCHEDULES : {}), "id");
    },

    fetchSchedules: async function () {
      const db = getDb();
      if (!db) return this.getSchedules();
      const snap = await db.collection("schedules").get();
      const val = snapshotToMap(snap);
      writeCache(STORAGE_KEYS.SCHEDULES, val);
      return mapObjectToArray(val, "id");
    },

    createSchedule: async function (data) {
      const db = getDb();
      const payload = {
        tanggal: data.tanggal || "",
        jamMulai: data.jamMulai || "",
        jamSelesai: data.jamSelesai || "",
        tempat: data.tempat || "",
        guruUid: data.guruUid || "",
        tersedia: data.tersedia !== false
      };
      const cache = readCache(STORAGE_KEYS.SCHEDULES, {});
      let id = "sch-" + Date.now();
      if (db) {
        const ref = await db.collection("schedules").add(payload);
        id = ref.id;
      }
      cache[id] = payload;
      writeCache(STORAGE_KEYS.SCHEDULES, cache);
      return Object.assign({ id: id }, payload);
    },

    updateSchedule: async function (scheduleId, patch) {
      const db = getDb();
      const cache = readCache(STORAGE_KEYS.SCHEDULES, {});
      if (cache[scheduleId]) {
        cache[scheduleId] = Object.assign({}, cache[scheduleId], patch);
        writeCache(STORAGE_KEYS.SCHEDULES, cache);
      }
      if (db) {
        await db.collection("schedules").doc(scheduleId).update(patch);
      }
    },

    deleteSchedule: async function (scheduleId) {
      const db = getDb();
      const cache = readCache(STORAGE_KEYS.SCHEDULES, {});
      delete cache[scheduleId];
      writeCache(STORAGE_KEYS.SCHEDULES, cache);
      if (db) {
        await db.collection("schedules").doc(scheduleId).delete();
      }
    },

    // ==========================================
    // CONSULTATIONS (consultations/{consultationId})
    // ==========================================
    getConsultations: function () {
      return mapObjectToArray(readCache(STORAGE_KEYS.CONSULTATIONS, {}), "id");
    },

    fetchConsultations: async function () {
      const db = getDb();
      if (!db) return this.getConsultations();
      const session = this.getSession() || {};
      if (!session.uid) throw new Error("Sesi pengguna diperlukan untuk memuat konsultasi.");
      const query = session.role === "guru_bk" || session.role === "counselor"
        ? db.collection("consultations")
        : db.collection("consultations").where("studentUid", "==", session.uid);
      const snap = await query.get();
      const val = snapshotToMap(snap);
      writeCache(STORAGE_KEYS.CONSULTATIONS, val);
      return mapObjectToArray(val, "id");
    },

    createConsultation: async function (data) {
      const db = getDb();
      const payload = {
        studentUid: data.studentUid || "",
        namaSiswa: data.namaSiswa || "",
        topik: data.topik || "",
        scheduleId: data.scheduleId || "",
        tanggal: data.tanggal || "",
        jam: data.jam || "",
        tempat: data.tempat || "",
        status: data.status || "menunggu",
        alasanPenolakan: data.alasanPenolakan || "",
        catatan: data.catatan || "",
        createdAt: data.createdAt || Date.now()
      };
      const cache = readCache(STORAGE_KEYS.CONSULTATIONS, {});
      let id = "cns-" + Date.now();
      if (db) {
        const ref = await db.collection("consultations").add(payload);
        id = ref.id;
      }
      cache[id] = payload;
      writeCache(STORAGE_KEYS.CONSULTATIONS, cache);
      return Object.assign({ id: id }, payload);
    },

    updateConsultationStatus: async function (consultationId, status, extra) {
      const db = getDb();
      const now = Date.now();
      const patch = Object.assign({
        status: status,
        statusUpdatedAt: now,
        updatedAt: now
      }, extra || {});
      const cache = readCache(STORAGE_KEYS.CONSULTATIONS, {});
      if (cache[consultationId]) {
        cache[consultationId] = Object.assign({}, cache[consultationId], patch);
        writeCache(STORAGE_KEYS.CONSULTATIONS, cache);
      }
      if (db) {
        await db.collection("consultations").doc(consultationId).update(patch);
      }
    },

    deleteConsultation: async function (consultationId) {
      const db = getDb();
      const cache = readCache(STORAGE_KEYS.CONSULTATIONS, {});
      delete cache[consultationId];
      writeCache(STORAGE_KEYS.CONSULTATIONS, cache);
      if (db) {
        await db.collection("consultations").doc(consultationId).delete();
      }
    },

    // ==========================================
    // STORIES (stories/{storyId})
    // ==========================================
    getStories: function () {
      return mapObjectToArray(readCache(STORAGE_KEYS.STORIES, SEED_DATA_ENABLED ? SEED_STORIES : {}), "id");
    },

    getPosts: function () {
      return this.getStories();
    },

    fetchStories: async function () {
      const db = getDb();
      if (!db) return this.getStories();
      const session = this.getSession() || {};
      if (!session.uid) throw new Error("Sesi pengguna diperlukan untuk memuat cerita.");
      const query = session.role === "guru_bk" || session.role === "counselor"
        ? db.collection("stories")
        : db.collection("stories")
          .where("status", "==", "tampil")
          .where("privacySafe", "==", true);
      const snap = await query.get();
      const val = snapshotToMap(snap);
      writeCache(STORAGE_KEYS.STORIES, val);
      return mapObjectToArray(val, "id");
    },

    createStory: async function (data) {
      const db = getDb();
      const session = this.getSession() || {};
      const ownerUid = data.authorUid || session.uid || "";
      const payload = {
        alias: data.alias || "Anonim #" + Math.floor(100 + Math.random() * 900),
        isi: data.isi || "",
        kategori: data.kategori || "",
        status: data.status || "tampil",
        privacySafe: true,
        createdAt: data.createdAt || Date.now()
      };
      const cache = readCache(STORAGE_KEYS.STORIES, {});
      let id;
      if (db) {
        if (!ownerUid) throw new Error("UID pengguna diperlukan untuk membuat cerita.");
        const ref = db.collection("stories").doc();
        const batch = db.batch();
        batch.set(ref, payload);
        batch.set(db.collection("storyOwners").doc(ref.id), {
          authorUid: ownerUid,
          storyId: ref.id,
          createdAt: payload.createdAt
        });
        await batch.commit();
        id = ref.id;
      } else {
        id = "story-" + Date.now();
      }
      cache[id] = payload;
      writeCache(STORAGE_KEYS.STORIES, cache);
      const owners = readCache(STORAGE_KEYS.STORY_OWNERS, {});
      owners[id] = { authorUid: ownerUid, storyId: id };
      writeCache(STORAGE_KEYS.STORY_OWNERS, owners);
      return Object.assign({ id: id }, payload);
    },

    isStoryOwner: function (storyId) {
      const session = this.getSession() || {};
      const owners = readCache(STORAGE_KEYS.STORY_OWNERS, {});
      return Boolean(session.uid && owners[storyId] && owners[storyId].authorUid === session.uid);
    },

    updateStoryStatus: async function (storyId, status) {
      const db = getDb();
      const cache = readCache(STORAGE_KEYS.STORIES, {});
      if (cache[storyId]) {
        cache[storyId].status = status;
        writeCache(STORAGE_KEYS.STORIES, cache);
      }
      if (db) {
        await db.collection("stories").doc(storyId).update({ status: status });
      }
    },

    deleteStory: async function (storyId) {
      const db = getDb();
      const storiesCache = readCache(STORAGE_KEYS.STORIES, {});
      delete storiesCache[storyId];
      writeCache(STORAGE_KEYS.STORIES, storiesCache);

      const commentsCache = readCache(STORAGE_KEYS.COMMENTS, {});
      delete commentsCache[storyId];
      writeCache(STORAGE_KEYS.COMMENTS, commentsCache);

      const empathyCache = readCache(STORAGE_KEYS.EMPATHY, {});
      delete empathyCache[storyId];
      writeCache(STORAGE_KEYS.EMPATHY, empathyCache);
      const ownerCache = readCache(STORAGE_KEYS.STORY_OWNERS, {});
      delete ownerCache[storyId];
      writeCache(STORAGE_KEYS.STORY_OWNERS, ownerCache);

      if (db) {
        const storyRef = db.collection("stories").doc(storyId);
        const ownerRef = db.collection("storyOwners").doc(storyId);
        const session = this.getSession() || {};
        const commentsQuery = session.role === "guru_bk" || session.role === "counselor"
          ? storyRef.collection("comments")
          : storyRef.collection("comments").where("privacySafe", "==", true);
        const empathyQuery = session.role === "guru_bk" || session.role === "counselor"
          ? storyRef.collection("empathy")
          : storyRef.collection("empathy").where("anonymous", "==", true);
        const [commentsSnap, empathySnap] = await Promise.all([
          commentsQuery.get(),
          empathyQuery.get()
        ]);

        const batch = db.batch();
        commentsSnap.forEach(function (doc) { batch.delete(doc.ref); });
        empathySnap.forEach(function (doc) { batch.delete(doc.ref); });
        batch.delete(ownerRef);
        batch.delete(storyRef);
        await batch.commit();
      }
    },

    // ==========================================
    // COMMENTS (stories/{storyId}/comments/{commentId})
    // ==========================================
    getComments: function (storyId) {
      const all = readCache(STORAGE_KEYS.COMMENTS, {});
      return mapObjectToArray(all[storyId] || {}, "id");
    },

    fetchComments: async function (storyId) {
      const db = getDb();
      if (!db) return this.getComments(storyId);
      const session = this.getSession() || {};
      const commentsQuery = session.role === "guru_bk" || session.role === "counselor"
        ? db.collection("stories").doc(storyId).collection("comments")
        : db.collection("stories").doc(storyId).collection("comments").where("privacySafe", "==", true);
      const snap = await commentsQuery.get();
      const val = snapshotToMap(snap);
      const all = readCache(STORAGE_KEYS.COMMENTS, {});
      all[storyId] = val;
      writeCache(STORAGE_KEYS.COMMENTS, all);
      return mapObjectToArray(val, "id");
    },

    addComment: async function (storyId, data) {
      const db = getDb();
      const payload = {
        alias: data.alias || "Anonim #" + Math.floor(100 + Math.random() * 900),
        isi: data.isi || "",
        privacySafe: true,
        createdAt: data.createdAt || Date.now()
      };
      const all = readCache(STORAGE_KEYS.COMMENTS, {});
      all[storyId] = all[storyId] || {};
      let id = "cmt-" + Date.now();
      if (db) {
        const ref = await db.collection("stories").doc(storyId).collection("comments").add(payload);
        id = ref.id;
      }
      all[storyId][id] = payload;
      writeCache(STORAGE_KEYS.COMMENTS, all);
      return Object.assign({ id: id }, payload);
    },

    deleteComment: async function (storyId, commentId) {
      const db = getDb();
      const all = readCache(STORAGE_KEYS.COMMENTS, {});
      if (all[storyId]) {
        delete all[storyId][commentId];
        writeCache(STORAGE_KEYS.COMMENTS, all);
      }
      if (db) {
        await db.collection("stories").doc(storyId).collection("comments").doc(commentId).delete();
      }
    },

    findStoryById: function (storyId) {
      const stories = readCache(STORAGE_KEYS.STORIES, SEED_DATA_ENABLED ? SEED_STORIES : {});
      if (stories && stories[storyId]) {
        return Object.assign({ id: storyId }, stories[storyId]);
      }
      return null;
    },

    findCommentById: function (commentId) {
      const all = readCache(STORAGE_KEYS.COMMENTS, {});
      const storyIds = Object.keys(all || {});
      for (let i = 0; i < storyIds.length; i += 1) {
        const sId = storyIds[i];
        if (all[sId] && all[sId][commentId]) {
          return {
            storyId: sId,
            comment: Object.assign({ id: commentId }, all[sId][commentId])
          };
        }
      }
      return null;
    },

    // ==========================================
    // EMPATHY (public anonymous counts with a private per-user reaction marker)
    // ==========================================
    getEmpathyMap: function (storyId) {
      const all = readCache(STORAGE_KEYS.EMPATHY, {});
      return all[storyId] || { count: 0, likedByMe: false };
    },

    getEmpathyCount: function (storyId) {
      return Number(this.getEmpathyMap(storyId).count) || 0;
    },

    hasEmpathy: function (storyId) {
      return Boolean(this.getEmpathyMap(storyId).likedByMe);
    },

    toggleEmpathy: async function (storyId, uid) {
      if (!uid) throw new Error("UID diperlukan untuk tanggapan empati.");
      const db = getDb();
      const all = readCache(STORAGE_KEYS.EMPATHY, {});
      const empathy = all[storyId] || { count: 0, likedByMe: false };
      empathy.count = Number(empathy.count) || 0;
      const storyRef = db && db.collection("stories").doc(storyId);
      const privateRef = db && db.collection("users").doc(uid).collection("storyEmpathy").doc(storyId);

      if (db) {
        const privateSnapshot = await privateRef.get();
        const batch = db.batch();
        if (privateSnapshot.exists) {
          const reactionId = (privateSnapshot.data() || {}).reactionId;
          if (reactionId) batch.delete(storyRef.collection("empathy").doc(reactionId));
          batch.delete(privateRef);
          await batch.commit();
          empathy.count = Math.max(0, empathy.count - 1);
          empathy.likedByMe = false;
        } else {
          const reactionRef = storyRef.collection("empathy").doc();
          const createdAt = Date.now();
          batch.set(reactionRef, {
            active: true,
            anonymous: true,
            createdAt: createdAt
          });
          batch.set(privateRef, {
            reactionId: reactionRef.id,
            createdAt: createdAt
          });
          await batch.commit();
          empathy.count += 1;
          empathy.likedByMe = true;
        }
      } else if (empathy.likedByMe) {
        empathy.count = Math.max(0, empathy.count - 1);
        empathy.likedByMe = false;
      } else {
        empathy.count += 1;
        empathy.likedByMe = true;
      }

      all[storyId] = empathy;
      writeCache(STORAGE_KEYS.EMPATHY, all);
      return empathy.likedByMe;
    },

    // ==========================================
    // REPORTS (reports/{reportId})
    // ==========================================
    getReports: function () {
      return mapObjectToArray(readCache(STORAGE_KEYS.REPORTS, {}), "id");
    },

    fetchReports: async function () {
      const db = getDb();
      if (!db) return this.getReports();
      const session = this.getSession() || {};
      if (session.role !== "guru_bk" && session.role !== "counselor") {
        writeCache(STORAGE_KEYS.REPORTS, {});
        return [];
      }
      const snap = await db.collection("reports").get();
      const val = snapshotToMap(snap);
      writeCache(STORAGE_KEYS.REPORTS, val);
      return mapObjectToArray(val, "id");
    },

    createReport: async function (data) {
      const db = getDb();
      const payload = {
        jenisKonten: data.jenisKonten === "komentar" ? "komentar" : "cerita",
        kontenId: data.kontenId || "",
        storyId: data.storyId || "",
        alasan: data.alasan || "",
        reporterUid: data.reporterUid || "",
        status: data.status || "baru",
        createdAt: data.createdAt || Date.now()
      };
      const cache = readCache(STORAGE_KEYS.REPORTS, {});
      let id = "rep-" + Date.now();
      if (db) {
        const ref = await db.collection("reports").add(payload);
        id = ref.id;
      }
      cache[id] = payload;
      writeCache(STORAGE_KEYS.REPORTS, cache);
      return Object.assign({ id: id }, payload);
    },

    updateReportStatus: async function (reportId, status) {
      const db = getDb();
      const cache = readCache(STORAGE_KEYS.REPORTS, {});
      if (cache[reportId]) {
        cache[reportId].status = status;
        writeCache(STORAGE_KEYS.REPORTS, cache);
      }
      if (db) {
        await db.collection("reports").doc(reportId).update({ status: status });
      }
    },

    markReportsReviewedByContent: async function (kontenId) {
      const db = getDb();
      const cache = readCache(STORAGE_KEYS.REPORTS, {});
      const matchingIds = Object.keys(cache || {}).filter(function (id) {
        return cache[id] && cache[id].kontenId === kontenId && cache[id].status !== "ditinjau";
      });
      matchingIds.forEach(function (id) {
        cache[id].status = "ditinjau";
      });
      writeCache(STORAGE_KEYS.REPORTS, cache);

      if (db && matchingIds.length > 0) {
        const batch = db.batch();
        matchingIds.forEach(function (id) {
          batch.update(db.collection("reports").doc(id), { status: "ditinjau" });
        });
        await batch.commit();
      }
    },

    deleteReport: async function (reportId) {
      const db = getDb();
      const cache = readCache(STORAGE_KEYS.REPORTS, {});
      delete cache[reportId];
      writeCache(STORAGE_KEYS.REPORTS, cache);
      if (db) {
        await db.collection("reports").doc(reportId).delete();
      }
    }
  };

  global.RuangBKStorage = RuangBKStorage;
}(window));
