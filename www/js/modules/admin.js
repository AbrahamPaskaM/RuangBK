(function (global) {
  "use strict";

  let counselorAccounts = [];
  let selectedCounselorId = "";
  let accountsRequest = 0;

  function escapeHtml(value) {
    return String(value || "").replace(/[&<>"']/g, function (character) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[character];
    });
  }

  function showMessage(elementId, message, isError) {
    const element = document.getElementById(elementId);
    if (!element) return;
    element.textContent = message;
    element.classList.toggle("is-error", Boolean(isError));
    element.hidden = !message;
  }

  function resetCounselorForm() {
    const form = document.getElementById("admin-counselor-form");
    if (!form) return;
    form.reset();
    selectedCounselorId = "";
    document.getElementById("admin-counselor-email").disabled = false;
    document.getElementById("admin-form-title").textContent = "Daftarkan Guru BK";
    document.getElementById("admin-form-submit").textContent = "Buat akun Guru BK";
    document.getElementById("admin-form-cancel").hidden = true;
    showMessage("admin-form-message", "", false);
  }

  function renderCounselorRows() {
    const list = document.getElementById("admin-account-list");
    const count = document.getElementById("admin-account-count");
    const activeCount = document.getElementById("admin-active-count");
    const inactiveCount = document.getElementById("admin-inactive-count");
    if (!list || !count || !activeCount || !inactiveCount) return;

    count.textContent = String(counselorAccounts.length);
    activeCount.textContent = String(counselorAccounts.filter(function (account) {
      return account.status !== "nonaktif";
    }).length);
    inactiveCount.textContent = String(counselorAccounts.filter(function (account) {
      return account.status === "nonaktif";
    }).length);
    if (counselorAccounts.length === 0) {
      list.innerHTML = '<div class="admin-empty">Belum ada akun Guru BK terdaftar.</div>';
      return;
    }

    list.innerHTML = counselorAccounts.map(function (account) {
      const active = account.status !== "nonaktif";
      const name = escapeHtml(account.nama || "Tanpa nama");
      const email = escapeHtml(account.email || "Email belum tercatat");
      const school = escapeHtml(account.asalSekolah || "Asal sekolah belum tercatat");
      const uid = escapeHtml(account.id || "");
      return `
        <article class="admin-account-row">
          <div class="admin-account-person">
            <div class="admin-account-avatar" aria-hidden="true">${escapeHtml((account.nama || "G").trim().charAt(0).toUpperCase())}</div>
            <div class="admin-account-details">
              <h3>${name}</h3>
              <p>${email}</p>
              <span>${school} · NIP ${escapeHtml(account.nip || "-")}</span>
            </div>
          </div>
          <div class="admin-account-actions">
            <span class="admin-status ${active ? "is-active" : "is-inactive"}">${active ? "Aktif" : "Nonaktif"}</span>
            <button type="button" class="admin-link-button" data-admin-action="edit" data-admin-uid="${uid}">Edit</button>
            <button type="button" class="admin-link-button admin-toggle-status ${active ? "will-deactivate" : "will-activate"}" data-admin-action="toggle-status" data-admin-uid="${uid}">${active ? "Nonaktifkan" : "Aktifkan"}</button>
            <button type="button" class="admin-link-button" data-admin-action="reset-password" data-admin-uid="${uid}">Kirim reset password</button>
          </div>
        </article>`;
    }).join("");
  }

  function renderAdminShell(activeRoute, contentHtml) {
    const session = global.RuangBKStorage.getSession();
    const initials = escapeHtml((session.nama || session.email || "A").trim().charAt(0).toUpperCase());
    const adminContent = document.getElementById("app-screen");
    const bottomNav = document.getElementById("bottom-nav-container");
    const adminRoutes = [
      { id: "admin-dashboard", label: "Kelola Guru BK", icon: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>' },
      { id: "profile", label: "Profil Saya", icon: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>' }
    ];

    adminContent.innerHTML = `
      <div class="student-shell admin-shell">
        <aside class="student-sidebar" aria-label="Menu Admin Sekolah">
          <div class="sidebar-waves" aria-hidden="true">
            <svg viewBox="0 0 280 240" preserveAspectRatio="none">
              <path d="M0 110C70 70 150 150 280 95V240H0V110Z" fill="rgba(59, 130, 246, 0.25)"/>
              <path d="M0 155C95 120 185 190 280 140V240H0V155Z" fill="rgba(96, 165, 250, 0.18)"/>
            </svg>
          </div>
          <a class="student-brand" href="#" onclick="event.preventDefault(); navigateTo('admin-dashboard');">
            <img src="./assets/images/logo.png" class="student-brand-logo" alt="Logo RuangBK" />
            <span>RuangBK</span>
          </a>
          <nav class="student-menu">
            ${adminRoutes.map(function (route) {
              return `<button type="button" class="${activeRoute === route.id ? "active" : ""}" onclick="navigateTo('${route.id}')"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${route.icon}</svg><span>${route.label}</span></button>`;
            }).join("")}
          </nav>
          <div class="student-side-note">
            <img src="./assets/images/logo.png" class="student-side-note-logo" alt="RuangBK" />
            <p><b>Admin Space</b><small>Pengelolaan akun sekolah</small></p>
          </div>
        </aside>
        <main class="student-main admin-main">${contentHtml}</main>
      </div>`;

    bottomNav.innerHTML = `
      <nav class="floating-bottom-nav admin-floating-nav" aria-label="Navigasi Admin">
        ${adminRoutes.map(function (route) {
          const icon = route.icon;
          return `<button type="button" class="nav-item-btn admin-nav-item ${activeRoute === route.id ? "active" : ""}" onclick="navigateTo('${route.id}')" aria-label="${route.label}"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg><span>${route.label}</span></button>`;
        }).join("")}
      </nav>`;
  }

  function renderAdminProfile() {
    const session = global.RuangBKStorage.getSession();
    if (!session || session.role !== "admin") {
      global.navigateTo("login");
      return;
    }

    renderAdminShell("profile", `
      <section class="admin-page admin-profile-page" aria-labelledby="admin-profile-title">
        <header class="admin-header">
          <div class="admin-header-actions">
            <button type="button" class="admin-theme-button" onclick="setAppTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark')">Ganti tema</button>
            <button type="button" class="admin-logout-button" onclick="handleLogout()">Keluar</button>
          </div>
        </header>
        <main class="admin-content">
          <div class="admin-profile-card admin-card">
            <div class="admin-profile-avatar" aria-hidden="true">${escapeHtml((session.nama || session.email || "A").trim().charAt(0).toUpperCase())}</div>
            <p class="admin-eyebrow">ADMIN SEKOLAH</p>
            <h1 id="admin-profile-title">${escapeHtml(session.nama || "Admin Sekolah")}</h1>
            <p>${escapeHtml(session.email || "-")}</p>
            <span class="admin-status is-active">Aktif</span>
            <button type="button" class="admin-primary-button" onclick="navigateTo('admin-dashboard')">Kembali ke Kelola Guru BK</button>
          </div>
        </main>
      </section>`);
  }

  async function loadCounselorAccounts() {
    const requestId = ++accountsRequest;
    const list = document.getElementById("admin-account-list");
    if (list) list.innerHTML = '<div class="admin-empty">Memuat akun Guru BK...</div>';

    try {
      const accounts = await global.RuangBKStorage.getCounselorAccounts();
      if (requestId !== accountsRequest || !document.getElementById("admin-account-list")) return;
      counselorAccounts = accounts;
      renderCounselorRows();
    } catch (error) {
      if (requestId !== accountsRequest) return;
      showMessage("admin-list-message", error.message || "Daftar akun Guru BK gagal dimuat.", true);
      if (list) list.innerHTML = '<div class="admin-empty">Daftar akun tidak dapat dimuat.</div>';
    }
  }

  function renderAdminDashboard() {
    const session = global.RuangBKStorage.getSession();
    if (!session || session.role !== "admin") {
      global.navigateTo(session && session.role === "guru_bk"
        ? "counselor-dashboard"
        : session && session.role === "siswa" ? "student-dashboard" : "login");
      return;
    }

    renderAdminShell("admin-dashboard", `
      <section class="admin-page" aria-labelledby="admin-title">
        <header class="admin-header">
          <div class="admin-header-actions">
            <button type="button" class="admin-theme-button" onclick="setAppTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark')">Ganti tema</button>
            <button type="button" class="admin-logout-button" onclick="handleLogout()">Keluar</button>
          </div>
        </header>

        <div class="admin-content">
          <div class="admin-welcome">
            <div class="admin-welcome-top">
              <div class="admin-welcome-copy">
              <p class="admin-eyebrow">PENGELOLAAN AKUN SEKOLAH</p>
              <h1 id="admin-title">Kelola Guru BK</h1>
              <p>Daftarkan dan kelola akun Guru BK.</p>
              </div>
              <a class="admin-profile-link" href="#" onclick="event.preventDefault(); navigateTo('profile');">
                <span class="admin-profile-avatar" aria-hidden="true">${escapeHtml((session.nama || session.email || "A").trim().charAt(0).toUpperCase())}</span>
                <span><strong>Admin Sekolah</strong><small>Profil Saya</small></span>
              </a>
            </div>
            <div class="admin-summary-grid" aria-label="Ringkasan akun Guru BK">
              <article class="admin-summary-card">
                <span>Total Akun</span>
                <strong id="admin-account-count">0</strong>
              </article>
              <article class="admin-summary-card">
                <span>Aktif</span>
                <strong id="admin-active-count">0</strong>
              </article>
              <article class="admin-summary-card">
                <span>Nonaktif</span>
                <strong id="admin-inactive-count">0</strong>
              </article>
            </div>
          </div>

          <div class="admin-layout">
            <section class="admin-card admin-list-card" aria-labelledby="admin-list-title">
              <div class="admin-card-heading">
                <div>
                  <h2 id="admin-list-title">Akun Guru BK</h2>
                  <p>Kelola akses guru BK yang terdaftar di sekolah.</p>
                </div>
                <button type="button" class="admin-refresh-button" id="admin-refresh">Muat ulang</button>
              </div>
              <div id="admin-list-message" class="admin-message" role="alert" hidden></div>
              <div id="admin-account-list" class="admin-account-list" aria-live="polite"></div>
            </section>

            <section class="admin-card admin-form-card" aria-labelledby="admin-form-title">
              <div class="admin-card-heading">
                <div>
                  <h2 id="admin-form-title">Daftarkan Guru BK</h2>
                  <p>Akun menggunakan email dan password sementara.</p>
                </div>
              </div>
              <form id="admin-counselor-form" class="admin-form" novalidate>
                <label for="admin-counselor-name">Nama lengkap</label>
                <input id="admin-counselor-name" class="admin-input" name="nama" autocomplete="name" placeholder="Contoh: Ratna Sari, S.Pd" required />
                <label for="admin-counselor-email">Email akun</label>
                <input id="admin-counselor-email" class="admin-input" name="email" type="email" autocomplete="email" placeholder="guru@sekolah.sch.id" required />
                <label for="admin-counselor-nip">NIP <span class="admin-optional-label">(opsional)</span></label>
                <input id="admin-counselor-nip" class="admin-input" name="nip" type="text" inputmode="numeric" maxlength="18" autocomplete="off" placeholder="Opsional, 18 digit angka" />
                <label for="admin-counselor-school">Asal sekolah</label>
                <input id="admin-counselor-school" class="admin-input" name="asalSekolah" placeholder="Contoh: SMAN 1 Surakarta" required />
                <p class="admin-form-note">Sampaikan password sementara kepada guru melalui jalur pribadi yang aman. Guru dapat mengatur password baru melalui email reset.</p>
                <div id="admin-form-message" class="admin-message" role="alert" hidden></div>
                <div id="admin-password-result" class="admin-password-result" hidden></div>
                <div class="admin-form-actions">
                  <button type="button" class="admin-secondary-button" id="admin-form-cancel" hidden>Batal edit</button>
                  <button type="submit" class="admin-primary-button" id="admin-form-submit">Buat akun Guru BK</button>
                </div>
              </form>
            </section>
          </div>
          <p class="admin-footnote">Admin tidak dapat membuat atau mengubah akun admin dari aplikasi. Penetapan admin dilakukan melalui Firebase Console.</p>
        </div>
      </section>`);

    const form = document.getElementById("admin-counselor-form");
    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      const submit = document.getElementById("admin-form-submit");
      const details = {
        nama: document.getElementById("admin-counselor-name").value,
        email: document.getElementById("admin-counselor-email").value,
        nip: document.getElementById("admin-counselor-nip").value.replace(/\D/g, "").slice(0, 18),
        asalSekolah: document.getElementById("admin-counselor-school").value
      };
      submit.disabled = true;
      showMessage("admin-form-message", "", false);
      document.getElementById("admin-password-result").hidden = true;

      try {
        if (selectedCounselorId) {
          await global.RuangBKStorage.updateCounselorAccount(selectedCounselorId, details);
          global.showToast("Data Guru BK berhasil diperbarui.");
          resetCounselorForm();
        } else {
          const created = await global.RuangBKStorage.createCounselorAccount(details);
          const passwordResult = document.getElementById("admin-password-result");
          passwordResult.innerHTML = `
            <strong>Akun berhasil dibuat</strong>
            <span>Email: ${escapeHtml(created.email)}</span>
            <code>${escapeHtml(created.temporaryPassword)}</code>
            <button type="button" class="admin-copy-button" id="admin-copy-password">Salin password sementara</button>
            <small>Password ini hanya ditampilkan sekarang. Simpan dan sampaikan melalui jalur pribadi yang aman.${created.cleanupWarning ? " " + escapeHtml(created.cleanupWarning) : ""}</small>`;
          passwordResult.hidden = false;
          form.reset();
          global.showToast("Akun Guru BK berhasil dibuat.");
          const copyButton = document.getElementById("admin-copy-password");
          copyButton.addEventListener("click", async function () {
            try {
              await navigator.clipboard.writeText(created.temporaryPassword);
              global.showToast("Password sementara disalin.");
            } catch (error) {
              global.showToast("Gagal menyalin password. Silakan salin secara manual.");
            }
          });
        }
        await loadCounselorAccounts();
      } catch (error) {
        showMessage("admin-form-message", error.message || "Perubahan akun Guru BK gagal disimpan.", true);
      } finally {
        submit.disabled = false;
      }
    });

    document.getElementById("admin-form-cancel").addEventListener("click", resetCounselorForm);
    document.getElementById("admin-counselor-nip").addEventListener("input", function (event) {
      event.target.value = event.target.value.replace(/\D/g, "").slice(0, 18);
    });
    document.getElementById("admin-refresh").addEventListener("click", function () {
      showMessage("admin-list-message", "", false);
      loadCounselorAccounts();
    });
    document.getElementById("admin-account-list").addEventListener("click", async function (event) {
      const button = event.target.closest("[data-admin-action]");
      if (!button) return;
      const account = counselorAccounts.find(function (item) {
        return item.id === button.getAttribute("data-admin-uid");
      });
      if (!account) return;

      const action = button.getAttribute("data-admin-action");
      if (action === "edit") {
        selectedCounselorId = account.id;
        document.getElementById("admin-counselor-name").value = account.nama || "";
        document.getElementById("admin-counselor-email").value = account.email || "";
        document.getElementById("admin-counselor-email").disabled = true;
        document.getElementById("admin-counselor-nip").value = account.nip || "";
        document.getElementById("admin-counselor-school").value = account.asalSekolah || "";
        document.getElementById("admin-form-title").textContent = "Edit data Guru BK";
        document.getElementById("admin-form-submit").textContent = "Simpan perubahan";
        document.getElementById("admin-form-cancel").hidden = false;
        document.getElementById("admin-counselor-name").focus();
        return;
      }

      button.disabled = true;
      try {
        if (action === "toggle-status") {
          const nextStatus = account.status === "nonaktif" ? "aktif" : "nonaktif";
          await global.RuangBKStorage.setCounselorAccountStatus(account.id, nextStatus);
          global.showToast(nextStatus === "aktif" ? "Akun Guru BK diaktifkan." : "Akun Guru BK dinonaktifkan.");
        } else if (action === "reset-password") {
          await global.RuangBKStorage.sendCounselorPasswordReset(account.id);
          global.showToast("Email reset password dikirim ke " + account.email + ".");
        }
        await loadCounselorAccounts();
      } catch (error) {
        global.showToast(error.message || "Permintaan akun Guru BK gagal diproses.");
      } finally {
        button.disabled = false;
      }
    });

    loadCounselorAccounts();
  }

  global.renderAdminDashboard = renderAdminDashboard;
  global.renderAdminProfile = renderAdminProfile;
}(window));
