document.addEventListener("DOMContentLoaded", () => {
  // Fungsi untuk animasi hitung naik
  const counters = document.querySelectorAll(".counter");
  const speed = 200; // Semakin besar angkanya, semakin lambat animasinya

  const animateCounter = (counter) => {
    const target = +counter.getAttribute("data-target");
    const count = +counter.innerText;

    // Hitung penambahan
    const increment = target / speed;

    // Jika hitungan saat ini < target, tambahkan increment
    if (count < target) {
      counter.innerText = Math.ceil(count + increment);
      setTimeout(() => animateCounter(counter), 1);
    } else {
      counter.innerText = target;
    }
  };

  // Observer untuk menjalankan animasi saat elemen terlihat di layar
  const observer = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  ); // Jalankan saat 50% elemen terlihat

  counters.forEach((counter) => {
    observer.observe(counter);
  });
});

// Global logout handler: clears storage and redirects to a login page specified by data-logout-target
document.addEventListener("click", (e) => {
  const logoutEl = e.target.closest && e.target.closest(".logout");
  if (!logoutEl) return;
  e.preventDefault();
  // Clear session/local storage keys used by the app (best-effort)
  try {
    sessionStorage.clear();
    localStorage.removeItem("auth");
    localStorage.removeItem("user");
  } catch (err) {
    console.warn("Logout: unable to clear storage", err);
  }
  // Redirect to the page specified in data-logout-target or fallback to login.html
  const target = logoutEl.getAttribute("data-logout-target") || "login.html";
  window.location.href = target;
});

// --- PPDB Prototype: capacity UI & registration modal (frontend-only) ---
document.addEventListener("DOMContentLoaded", () => {
  // Prototype data (in real app, fetch from server)
  let totalSlots = 120;
  let filled = 34;

  const remainingEl = document.getElementById("slots-remaining");
  const progressEl = document.getElementById("slots-progress");
  const btnOpen = document.getElementById("btn-open-register");

  function updateCapacityUI() {
    if (!remainingEl || !progressEl) return;
    const remaining = Math.max(0, totalSlots - filled);
    const pct = Math.round((filled / totalSlots) * 100);
    remainingEl.textContent = remaining;
    progressEl.style.width = pct + "%";
    progressEl.setAttribute("aria-valuenow", pct);
    // If full, disable CTA and show closed message
    if (remaining <= 0) {
      btnOpen && (btnOpen.disabled = true);
      const notice = document.querySelector(".notice-large");
      if (notice) notice.textContent = "PENDAFTARAN SUDAH DITUTUP";
    }
  }

  updateCapacityUI();

  if (btnOpen) {
    btnOpen.addEventListener("click", () => {
      const modalEl = document.getElementById("registerModal");
      if (!modalEl) return;
      const modal = new bootstrap.Modal(modalEl);
      modal.show();
    });
  }

  const form = document.getElementById("registerForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      // Simulate a successful submission: increment filled, update UI, close modal
      filled += 1;
      updateCapacityUI();
      const modalEl = document.getElementById("registerModal");
      bootstrap.Modal.getInstance(modalEl)?.hide();
      // small success feedback (prototype)
      const ok = document.createElement("div");
      ok.className = "alert alert-success mt-3";
      ok.textContent = "Terima kasih — pendaftaran (prototipe) berhasil!";
      const container = document.querySelector("main.container");
      container && container.insertBefore(ok, container.firstChild);
      setTimeout(() => ok.remove(), 4500);
      form.reset();
    });
  }
});
