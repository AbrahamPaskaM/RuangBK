// Logo yang diunggah pengguna.
const APP_LOGO_SVG = '<img src="./assets/images/logo.png" class="app-logo-img" alt="Logo RuangBK">';

// Ikon SVG Mata (Tampil / Sembunyi Password)
const ICON_EYE_OFF = `
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"></path>
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path>
    <line x1="1" y1="1" x2="23" y2="23"></line>
  </svg>
`;

const ICON_EYE_ON = `
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
    <circle cx="12" cy="12" r="3"></circle>
  </svg>
`;

function getFirebaseAuth() {
  if (!window.RuangBKFirebase || !window.RuangBKFirebase.auth) {
    throw new Error("Firebase Authentication belum terinisialisasi.");
  }
  return window.RuangBKFirebase.auth;
}

function formatFirebaseAuthError(error) {
  const code = error && error.code ? error.code : "";
  switch (code) {
    case "auth/email-already-in-use":
      return "Email sudah terdaftar. Silakan masuk dengan akun tersebut.";
    case "auth/invalid-email":
      return "Format email tidak valid.";
    case "auth/weak-password":
      return "Password terlalu lemah (minimal 6 karakter).";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Email atau password tidak sesuai.";
    case "auth/too-many-requests":
      return "Terlalu banyak percobaan. Coba beberapa saat lagi.";
    case "auth/network-request-failed":
      return "Koneksi internet bermasalah. Periksa jaringan Anda.";
    default:
      return (error && error.message) || "Terjadi kesalahan autentikasi.";
  }
}

function buildSessionFromProfile(uid, email, profile) {
  const safeProfile = profile || {};
  const role = safeProfile.role === "admin"
    ? "admin"
    : safeProfile.role === "guru_bk" ? "guru_bk" : "siswa";
  const nama = safeProfile.nama || email || "Pengguna";
  const jenjang = safeProfile.jenjang || "SMA";
  const sekolahKelas = safeProfile.sekolahKelas
    || (role === "admin" ? "Admin Sekolah" : role === "guru_bk" ? "Guru BK" : "Siswa");

  return {
    uid: uid,
    email: email || "",
    nama: nama,
    name: nama,
    role: role,
    status: safeProfile.status || "aktif",
    jenjang: jenjang,
    asalSekolah: safeProfile.asalSekolah || "",
    kelas: safeProfile.kelas || "",
    jurusan: safeProfile.jurusan || "",
    ruangDefault: safeProfile.ruangDefault || "",
    sekolahKelas: sekolahKelas,
    nisn: safeProfile.nisn || "",
    nip: safeProfile.nip || "",
    detail: role === "admin"
      ? "Admin Sekolah"
      : role === "guru_bk" ? sekolahKelas : `${jenjang} • ${sekolahKelas}`
  };
}

function validateStudentRegistration(form) {
  if (!form.nama || !form.email) return "Nama dan email wajib diisi.";
  if (!["SMP", "SMA", "SMK"].includes(form.jenjang)) {
    return "Pilih jenjang pendidikan (SMP, SMA, atau SMK).";
  }
  if (!/^\d{10}$/.test(form.nisn)) return "NISN harus terdiri dari 10 angka.";
  if (form.password.length < 8) return "Password minimal 8 karakter.";
  return "";
}

function bindPasswordToggle(toggleBtnId, inputId) {
  const toggleBtn = document.getElementById(toggleBtnId);
  const passInput = document.getElementById(inputId);
  if (!toggleBtn || !passInput) return;

  toggleBtn.addEventListener("click", function () {
    const isPassword = passInput.type === "password";
    passInput.type = isPassword ? "text" : "password";
    toggleBtn.innerHTML = isPassword ? ICON_EYE_ON : ICON_EYE_OFF;
    toggleBtn.setAttribute("aria-label", isPassword ? "Sembunyikan password" : "Tampilkan password");
  });
}

// ==========================================
// SCREEN 01: LOGIN
// ==========================================
function renderLoginScreen(roleInput) {
  const loginRole = roleInput === "guru_bk" ? "guru_bk" : "siswa";
  const isTeacherLogin = loginRole === "guru_bk";
  const appScreen = document.getElementById("app-screen");

  appScreen.innerHTML = `
    <div class="auth-screen${isTeacherLogin ? " auth-screen-teacher" : ""}">
      <header class="auth-hero">
        <div class="brand-center-row">
          ${APP_LOGO_SVG}
          <h1>RuangBK</h1>
        </div>
        <p>${isTeacherLogin ? "Portal Guru Bimbingan & Konseling" : "Layanan Bimbingan & Konseling<br />Digital Sekolah"}</p>
      </header>

      <section class="auth-body">
        <div class="card-box">
          <div class="card-header-center">
            <h2>${isTeacherLogin ? "Masuk sebagai Guru BK" : "Selamat datang kembali"}</h2>
            <p>${isTeacherLogin ? "Gunakan akun resmi yang diberikan sekolah" : "Ruang aman untuk tumbuh bersama"}</p>
          </div>

          <form id="login-form" class="form-stack">
            <input
              type="email"
              id="login-identity"
              class="input-box"
              placeholder="${isTeacherLogin ? "Email akun Guru BK" : "Email"}"
              required
            />

            <div class="password-wrapper">
              <input
                type="password"
                id="login-password"
                class="input-box"
                placeholder="Password"
                required
              />
              <button type="button" class="btn-toggle-pass" id="toggle-login-pass" aria-label="Tampilkan password">
                ${ICON_EYE_OFF}
              </button>
            </div>

            <p id="login-error-msg" class="auth-error-msg" role="alert" hidden></p>

            <button type="submit" id="btn-login-submit" class="btn-pill btn-blue">${isTeacherLogin ? "Masuk ke Portal Guru" : "Masuk"}</button>
          </form>

          ${isTeacherLogin
            ? `<p class="register-info-note">Akun Guru BK hanya dapat dibuat atau diaktifkan oleh admin sekolah.</p>
              <div class="auth-link-row">Bukan Guru BK? <a href="#" id="switch-login-role">Masuk sebagai Siswa</a></div>`
            : `<div class="auth-link-row">Belum punya akun? <a href="#" id="go-to-register">Daftar sebagai Siswa</a></div>
              <div class="auth-link-row">Guru BK? <a href="#" id="switch-login-role">Masuk khusus Guru BK</a></div>`
          }
        </div>

        <footer class="auth-footer">
          Berceritalah selagi bisa.
        </footer>
      </section>
    </div>
  `;

  // Toggle Show/Hide Password
  bindPasswordToggle("toggle-login-pass", "login-password");

  const registerLink = document.getElementById("go-to-register");
  if (registerLink) {
    registerLink.addEventListener("click", function (e) {
      e.preventDefault();
      renderRegisterScreen();
    });
  }

  document.getElementById("switch-login-role").addEventListener("click", function (e) {
    e.preventDefault();
    renderLoginScreen(isTeacherLogin ? "siswa" : "guru_bk");
  });

  // Submit Login Firebase Auth
  const loginIdentityInput = document.getElementById("login-identity");
  const loginPasswordInput = document.getElementById("login-password");
  const loginErrorEl = document.getElementById("login-error-msg");

  const clearLoginError = function () {
    if (loginErrorEl) {
      loginErrorEl.textContent = "";
      loginErrorEl.hidden = true;
    }
  };
  loginIdentityInput.addEventListener("input", clearLoginError);
  loginPasswordInput.addEventListener("input", clearLoginError);

  document.getElementById("login-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    clearLoginError();
    const email = loginIdentityInput.value.trim().toLowerCase();
    const password = loginPasswordInput.value;
    const submitBtn = document.getElementById("btn-login-submit");

    if (!email || !password) {
      const msg = "Email dan password wajib diisi.";
      if (loginErrorEl) {
        loginErrorEl.textContent = msg;
        loginErrorEl.hidden = false;
      }
      showToast(msg);
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Memproses...";
    window.RuangBKLoginPending = true;

    try {
      const auth = getFirebaseAuth();
      const cred = await auth.signInWithEmailAndPassword(email, password);
      const profile = await RuangBKStorage.getUser(cred.user.uid);
      if (!profile || !["admin", "guru_bk", "siswa"].includes(profile.role)) {
        await auth.signOut();
        RuangBKStorage.clearSession();
        throw new Error("Profil akun tidak ditemukan atau perannya tidak valid. Hubungi admin sekolah.");
      }
      const actualRole = profile.role;

      if (actualRole === "guru_bk" && profile.status === "nonaktif") {
        await auth.signOut();
        RuangBKStorage.clearSession();
        throw new Error("Akun Guru BK Anda sedang dinonaktifkan oleh Admin Sekolah.");
      }

      const allowedInTeacherPortal = actualRole === "admin" || actualRole === "guru_bk";
      if ((loginRole === "guru_bk" && !allowedInTeacherPortal)
        || (loginRole === "siswa" && actualRole !== "siswa")) {
        await auth.signOut();
        RuangBKStorage.clearSession();
        throw new Error(isTeacherLogin
          ? "Akun ini bukan akun Guru BK. Gunakan mode masuk Siswa."
          : actualRole === "admin"
            ? "Akun Admin Sekolah harus masuk melalui portal Guru BK."
            : "Akun Guru BK harus masuk melalui mode khusus Guru BK.");
      }

      const session = buildSessionFromProfile(cred.user.uid, cred.user.email, profile);

      RuangBKStorage.setSession(session);
      showToast(`Selamat datang, ${session.nama}.`);
      navigateTo(session.role === "admin"
        ? "admin-dashboard"
        : session.role === "guru_bk" ? "counselor-dashboard" : "student-dashboard");
    } catch (error) {
      const msg = formatFirebaseAuthError(error);
      if (loginErrorEl) {
        loginErrorEl.textContent = msg;
        loginErrorEl.hidden = false;
      }
      showToast(msg);
    } finally {
      window.RuangBKLoginPending = false;
      if (document.getElementById("btn-login-submit")) {
        submitBtn.disabled = false;
        submitBtn.textContent = isTeacherLogin ? "Masuk ke Portal Guru" : "Masuk";
      }
    }
  });
}

// ==========================================
// SCREEN 01B: DAFTAR AKUN SISWA (REGISTER)
// ==========================================
function renderRegisterScreen() {
  const appScreen = document.getElementById("app-screen");

  appScreen.innerHTML = `
    <div class="auth-screen">
      <header class="auth-hero register-hero">
        <div class="hero-top-bar">
          <button type="button" class="btn-back-circle" id="back-to-login" aria-label="Kembali">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
          </button>
        </div>
        <h1>Daftar Akun</h1>
        <p>Khusus siswa SMP, SMA, dan SMK</p>
      </header>

      <section class="auth-body">
        <div class="card-box register-card">
          <div class="card-header-center">
            <h2>Mulai langkah barumu</h2>
            <p>Ruang aman untuk tumbuh bersama</p>
          </div>

          <form id="register-form" class="form-stack">
            <input type="text" id="reg-name" class="input-box" placeholder="Nama Lengkap" required />
            <input type="text" id="reg-nisn" class="input-box" placeholder="NISN (10 digit)" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" required />
            <select id="reg-jenjang" class="input-box" required>
              <option value="">Pilih Jenjang (SMP / SMA / SMK)</option>
              <option value="SMP">SMP</option>
              <option value="SMA">SMA</option>
              <option value="SMK">SMK</option>
            </select>
            <input type="email" id="reg-email" class="input-box" placeholder="Email" required />
            <div class="password-wrapper">
              <input type="password" id="reg-password" class="input-box" placeholder="Password (min. 8 karakter)" minlength="8" required />
              <button type="button" class="btn-toggle-pass" id="toggle-reg-pass" aria-label="Tampilkan password">
                ${ICON_EYE_OFF}
              </button>
            </div>

            <button type="submit" id="btn-register-submit" class="btn-pill btn-blue">Daftar Sekarang</button>
          </form>

          <p class="register-info-note">
            Pendaftaran mandiri hanya tersedia untuk siswa. Akun Guru BK dibuat atau diaktifkan oleh admin sekolah.
          </p>

          <div class="register-bottom-link">
            Sudah punya akun? <a href="#" id="link-to-login">Masuk</a>
          </div>
        </div>
      </section>
    </div>
  `;

  bindPasswordToggle("toggle-reg-pass", "reg-password");

  const goBack = function (e) {
    e.preventDefault();
    renderLoginScreen();
  };
  document.getElementById("back-to-login").addEventListener("click", goBack);
  document.getElementById("link-to-login").addEventListener("click", goBack);

  document.getElementById("register-form").addEventListener("submit", async function (e) {
    e.preventDefault();

    const nama = document.getElementById("reg-name").value.trim();
    const nisn = document.getElementById("reg-nisn").value.trim();
    const jenjang = document.getElementById("reg-jenjang").value;
    const email = document.getElementById("reg-email").value.trim().toLowerCase();
    const password = document.getElementById("reg-password").value;
    const submitBtn = document.getElementById("btn-register-submit");

    const validationError = validateStudentRegistration({
      nama: nama,
      email: email,
      jenjang: jenjang,
      nisn: nisn,
      password: password
    });
    if (validationError) {
      showToast(validationError);
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Mendaftarkan...";
    window.RuangBKLoginPending = true;

    try {
      const auth = getFirebaseAuth();
      const cred = await auth.createUserWithEmailAndPassword(email, password);
      const profile = await RuangBKStorage.saveUser(cred.user.uid, {
        nama: nama,
        role: "siswa",
        jenjang: jenjang,
        sekolahKelas: "",
        nisn: nisn,
        createdAt: Date.now()
      });

      const session = buildSessionFromProfile(cred.user.uid, cred.user.email, profile);
      RuangBKStorage.setSession(session);
      showToast("Akun berhasil dibuat. Selamat datang!");
      navigateTo("student-dashboard");
    } catch (error) {
      showToast(formatFirebaseAuthError(error));
    } finally {
      window.RuangBKLoginPending = false;
      if (document.getElementById("btn-register-submit")) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Daftar Sekarang";
      }
    }
  });
}

window.buildSessionFromProfile = buildSessionFromProfile;
window.RuangBKAuth = window.RuangBKAuth || {};
window.RuangBKAuth.validateStudentRegistration = validateStudentRegistration;
window.renderLoginScreen = renderLoginScreen;
window.renderRegisterScreen = renderRegisterScreen;
