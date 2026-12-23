document.addEventListener("DOMContentLoaded", () => {
  // ------------------------------------------------------------------------
  // 1. Dynamic Footer Year
  // ------------------------------------------------------------------------
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // ------------------------------------------------------------------------
  // 1B. 5-Day Rolling Countdown Timer (Auto-Resets Every 5 Days)
  // ------------------------------------------------------------------------
  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMins = document.getElementById("cd-mins");
  const cdSecs = document.getElementById("cd-secs");

  if (cdDays && cdHours && cdMins && cdSecs) {
    const FIVE_DAYS_SEC = 5 * 24 * 60 * 60;
    const ANCHOR_SEC = Math.floor(Date.UTC(2026, 11, 18, 6, 55, 0) / 1000);

    function renderCountdown() {
      const nowSec = Math.floor(Date.now() / 1000);
      const elapsed = (((nowSec - ANCHOR_SEC) % FIVE_DAYS_SEC) + FIVE_DAYS_SEC) % FIVE_DAYS_SEC;
      const diffSec = elapsed === 0 ? FIVE_DAYS_SEC : FIVE_DAYS_SEC - elapsed;

      const d = Math.floor(diffSec / 86400);
      const h = Math.floor((diffSec % 86400) / 3600);
      const m = Math.floor((diffSec % 3600) / 60);
      const s = diffSec % 60;

      cdDays.textContent = String(d).padStart(2, "0");
      cdHours.textContent = String(h).padStart(2, "0");
      cdMins.textContent = String(m).padStart(2, "0");
      cdSecs.textContent = String(s).padStart(2, "0");
    }

    renderCountdown();
    setInterval(renderCountdown, 1000);
  }

  // ------------------------------------------------------------------------
  // 2. Subtle Scroll-Reveal Animations (Never applied to Amity logo)
  // ------------------------------------------------------------------------
  const revealTargets = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && revealTargets.length > 0) {
    document.documentElement.classList.add("js-reveal-ready");

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = Number(el.dataset.revealDelay || 0);
          if (delay > 0) {
            el.style.transitionDelay = `${delay}ms`;
          }
          el.classList.add("is-revealed");
          observer.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add("is-revealed"));
  }

  // ------------------------------------------------------------------------
  // 3. Sticky Header Elevation & Scroll-Spy Active Nav
  // ------------------------------------------------------------------------
  const siteHeader = document.querySelector(".site-header");
  const navLinks = document.querySelectorAll(".main-nav a[data-nav]");
  const spySections = Array.from(navLinks)
    .map((link) => document.getElementById(link.dataset.nav))
    .filter(Boolean);

  function updateHeaderAndNav() {
    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", window.scrollY > 24);
    }

    const scrollMarker = window.scrollY + 140;
    let currentId = "";
    spySections.forEach((sec) => {
      if (sec.offsetTop <= scrollMarker) {
        currentId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.nav === currentId);
    });
  }

  window.addEventListener("scroll", updateHeaderAndNav, { passive: true });
  updateHeaderAndNav();

  // ------------------------------------------------------------------------
  // 4. Mobile Navigation Drawer
  // ------------------------------------------------------------------------
  const navToggle = document.querySelector(".nav-toggle");
  const mobileMenu = document.getElementById("mobile-menu");

  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", () => {
      const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!isExpanded));
      mobileMenu.hidden = isExpanded;
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.setAttribute("aria-expanded", "false");
        mobileMenu.hidden = true;
      });
    });
  }

  // ------------------------------------------------------------------------
  // 5. Toast Helper & Copy-to-Clipboard
  // ------------------------------------------------------------------------
  const toastEl = document.getElementById("copy-toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  document.querySelectorAll(".js-copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy;
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        showToast(`Copied ${text}`);
      } catch {
        showToast(`Copied: ${text}`);
      }
    });
  });

  // ------------------------------------------------------------------------
  // 6. Programme Search & Degree Filter Tabs
  // ------------------------------------------------------------------------
  const filterTabs = document.querySelectorAll(".filter-tab");
  const progCards = document.querySelectorAll(".prog-card");
  const searchInput = document.getElementById("programme-search");
  const emptyState = document.getElementById("programmes-empty");
  const resetSearchBtn = document.getElementById("reset-search-btn");
  let activeFilter = "all";

  function applyProgrammeFilters() {
    const query = (searchInput?.value || "").trim().toLowerCase();
    let visibleCount = 0;

    progCards.forEach((card) => {
      const levelMatch = activeFilter === "all" || card.dataset.level === activeFilter;
      const haystack = `${card.dataset.programme} ${card.dataset.keywords || ""} ${card.textContent}`.toLowerCase();
      const queryMatch = !query || haystack.includes(query);
      const isVisible = levelMatch && queryMatch;

      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }
  }

  function setFilterTab(filterValue) {
    activeFilter = filterValue;
    filterTabs.forEach((t) => {
      const active = t.dataset.filter === filterValue;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
    });
    applyProgrammeFilters();
  }

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      setFilterTab(tab.dataset.filter);
    });
  });

  searchInput?.addEventListener("input", applyProgrammeFilters);

  resetSearchBtn?.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    setFilterTab("all");
  });

  // ------------------------------------------------------------------------
  // 7. Expandable Card Details (Fee & Specialisations Toggle)
  // ------------------------------------------------------------------------
  document.querySelectorAll(".js-expand-specs").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".prog-card");
      if (!card) return;
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const labelSpan = btn.querySelector("span:first-child");
      const iconSpan = btn.querySelector(".spec-expand-icon");

      card.querySelectorAll(".spec-collapsible").forEach((el) => {
        el.hidden = expanded;
      });

      btn.setAttribute("aria-expanded", String(!expanded));
      if (labelSpan) {
        labelSpan.textContent = expanded ? "Show Fee & Specialisations" : "Hide Fee & Specialisations";
      }
      if (iconSpan) {
        iconSpan.textContent = expanded ? "+" : "−";
      }
    });
  });

  // ------------------------------------------------------------------------
  // 8. Footer Quick-Jump to Programme Card
  // ------------------------------------------------------------------------
  document.querySelectorAll(".js-footer-prog").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      if (searchInput) searchInput.value = "";
      setFilterTab("all");

      const targetCard = document.getElementById(link.dataset.card);
      if (!targetCard) return;

      progCards.forEach((c) => c.classList.remove("is-highlighted"));
      targetCard.scrollIntoView({ behavior: "smooth", block: "center" });
      targetCard.classList.add("is-highlighted");
      setTimeout(() => targetCard.classList.remove("is-highlighted"), 2200);
    });
  });

  // ------------------------------------------------------------------------
  // 9. Pre-Select Programme & Scroll to Form
  // ------------------------------------------------------------------------
  const programmeSelect = document.getElementById("programme");
  const fullNameInput = document.getElementById("full-name");
  const formSection = document.getElementById("counselling-form");
  const admissionForm = document.getElementById("admission-form");
  const formSuccess = document.getElementById("form-success");

  function selectProgrammeAndScroll(programmeName) {
    if (formSuccess && !formSuccess.hidden && admissionForm) {
      formSuccess.hidden = true;
      admissionForm.hidden = false;
    }
    if (programmeSelect && programmeName) {
      programmeSelect.value = programmeName;
      programmeSelect.classList.add("is-valid");
    }
    if (formSection) {
      formSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setTimeout(() => {
      fullNameInput?.focus({ preventScroll: true });
    }, 450);
  }

  document.querySelectorAll(".js-select-prog").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectProgrammeAndScroll(btn.dataset.programme);
    });
  });

  // ------------------------------------------------------------------------
  // 10. Side-by-Side Programme Comparison Tray & Modal
  // ------------------------------------------------------------------------
  const compareToggles = document.querySelectorAll(".js-compare-toggle");
  const compareTray = document.getElementById("compare-tray");
  const compareCount = document.getElementById("compare-count");
  const compareNames = document.getElementById("compare-names");
  const compareClearBtn = document.getElementById("compare-clear-btn");
  const compareOpenBtn = document.getElementById("compare-open-btn");
  const compareModal = document.getElementById("compare-modal");
  const compareCloseBtn = document.getElementById("compare-close-btn");
  const compareTableWrap = document.getElementById("compare-table-wrap");
  const floatingDock = document.querySelector(".floating-contact-dock");

  function getSelectedCards() {
    return Array.from(compareToggles)
      .filter((cb) => cb.checked)
      .map((cb) => cb.closest(".prog-card"))
      .filter(Boolean);
  }

  function updateCompareTray() {
    const selected = getSelectedCards();
    const count = selected.length;

    if (compareTray) {
      compareTray.hidden = count === 0;
    }
    if (floatingDock) {
      floatingDock.classList.toggle("is-raised", count > 0);
    }
    if (compareCount) {
      compareCount.textContent = `${count} selected`;
    }
    if (compareNames) {
      const names = selected.map((c) => c.dataset.programme);
      compareNames.textContent =
        count >= 2
          ? names.join(" vs. ")
          : `${names[0] || ""} — select at least 1 more programme to compare`;
    }
    if (compareOpenBtn) {
      compareOpenBtn.disabled = count < 2;
    }
  }

  compareToggles.forEach((cb) => {
    cb.addEventListener("change", () => {
      const selected = getSelectedCards();
      if (selected.length > 3) {
        cb.checked = false;
        showToast("You can compare up to 3 programmes at a time.");
        return;
      }
      updateCompareTray();
    });
  });

  compareClearBtn?.addEventListener("click", () => {
    compareToggles.forEach((cb) => {
      cb.checked = false;
    });
    updateCompareTray();
  });

  function closeCompareModal() {
    if (!compareModal) return;
    compareModal.hidden = true;
    document.body.style.overflow = "";
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  compareOpenBtn?.addEventListener("click", () => {
    const selected = getSelectedCards();
    if (selected.length < 2 || !compareTableWrap || !compareModal) return;

    const rows = [
      { label: "Degree Level", getter: (c) => c.querySelector(".level-badge")?.textContent.trim() || "" },
      { label: "Duration", getter: (c) => c.querySelector('[data-field="duration"]')?.textContent.trim() || "" },
      { label: "Eligibility", getter: (c) => c.querySelector('[data-field="eligibility"]')?.textContent.trim() || "" },
      { label: "Programme Fee", getter: (c) => c.querySelector('[data-field="fee"]')?.textContent.trim() || "" },
      { label: "Specialisations / USPs", getter: (c) => c.querySelector('[data-field="usps"]')?.textContent.trim() || "" }
    ];

    const headerCells = selected
      .map((c) => `<th>${escapeHtml(c.querySelector("h3")?.textContent.trim() || c.dataset.programme)}</th>`)
      .join("");

    const bodyRows = rows
      .map((r) => {
        const tds = selected.map((c) => `<td>${escapeHtml(r.getter(c))}</td>`).join("");
        return `<tr><th>${escapeHtml(r.label)}</th>${tds}</tr>`;
      })
      .join("");

    const actionCells = selected
      .map((c) => {
        const prog = escapeHtml(c.dataset.programme);
        return `<td><button type="button" class="btn btn-primary btn-sm js-compare-apply" data-programme="${prog}">Get Guidance</button></td>`;
      })
      .join("");

    compareTableWrap.innerHTML = `
      <table class="compare-table">
        <thead>
          <tr><th>Detail</th>${headerCells}</tr>
        </thead>
        <tbody>
          ${bodyRows}
          <tr><th>Next Step</th>${actionCells}</tr>
        </tbody>
      </table>
    `;

    compareTableWrap.querySelectorAll(".js-compare-apply").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeCompareModal();
        selectProgrammeAndScroll(btn.dataset.programme);
      });
    });

    compareModal.hidden = false;
    document.body.style.overflow = "hidden";
    compareCloseBtn?.focus();
  });

  compareCloseBtn?.addEventListener("click", closeCompareModal);
  compareModal?.addEventListener("click", (e) => {
    if (e.target === compareModal) closeCompareModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && compareModal && !compareModal.hidden) {
      closeCompareModal();
    }
  });

  // ------------------------------------------------------------------------
  // 11. Counselling Form Validation & Submission
  // ------------------------------------------------------------------------
  const resetFormBtn = document.getElementById("reset-form-btn");
  const successMsg = document.getElementById("form-success-message");
  const phoneInput = document.getElementById("phone");
  const emailInput = document.getElementById("email");
  const consentInput = document.getElementById("consent");

  function setFieldState(inputEl, errorElId, message) {
    const errorEl = document.getElementById(errorElId);
    if (inputEl) {
      inputEl.classList.toggle("is-invalid", Boolean(message));
      inputEl.classList.toggle("is-valid", !message && Boolean(inputEl.value?.trim()));
    }
    if (errorEl) errorEl.textContent = message || "";
  }

  function validateField(field) {
    if (!field) return true;
    if (field === fullNameInput) {
      const ok = fullNameInput.value.trim().length >= 2;
      setFieldState(fullNameInput, "error-full-name", ok ? "" : "Please enter your full name.");
      return ok;
    }
    if (field === phoneInput) {
      const digits = phoneInput.value.replace(/\D/g, "");
      const ok = digits.length >= 10 && digits.length <= 15;
      setFieldState(phoneInput, "error-phone", ok ? "" : "Please enter a valid 10–15 digit phone number.");
      return ok;
    }
    if (field === emailInput) {
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim());
      setFieldState(emailInput, "error-email", ok ? "" : "Please enter a valid email address.");
      return ok;
    }
    if (field === programmeSelect) {
      const ok = Boolean(programmeSelect.value);
      setFieldState(programmeSelect, "error-programme", ok ? "" : "Please select a programme.");
      return ok;
    }
    if (field === consentInput) {
      const ok = consentInput.checked;
      const err = document.getElementById("error-consent");
      if (err) err.textContent = ok ? "" : "Please tick the authorisation checkbox to continue.";
      return ok;
    }
    return true;
  }

  [fullNameInput, phoneInput, emailInput, programmeSelect].forEach((el) => {
    el?.addEventListener("blur", () => validateField(el));
    el?.addEventListener("input", () => {
      if (el.classList.contains("is-invalid")) validateField(el);
    });
  });

  consentInput?.addEventListener("change", () => validateField(consentInput));

  const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbysFWG68L_Wep55vvKBjLO3qHMnCVkw3f8m4LeR5A_JoPvfHyyCfHlIOlSZBOVDkRPE/exec";

  if (admissionForm) {
    admissionForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const valid = [
        validateField(fullNameInput),
        validateField(phoneInput),
        validateField(emailInput),
        validateField(programmeSelect),
        validateField(consentInput)
      ].every(Boolean);

      if (!valid) return;

      const selectedChannel =
        admissionForm.querySelector('input[name="contactChannel"]:checked')?.value || "Phone Call";

      const submitBtn = admissionForm.querySelector('button[type="submit"]');
      const submitBtnLabel = submitBtn?.querySelector("span:first-child");
      const originalBtnText = submitBtnLabel ? submitBtnLabel.textContent : "";
      const cityInput = document.getElementById("city");

      const formBody = new URLSearchParams({
        fullName: fullNameInput.value.trim(),
        phone: phoneInput.value.trim(),
        email: emailInput.value.trim(),
        programme: programmeSelect.value,
        city: cityInput ? cityInput.value.trim() : "",
        contactChannel: selectedChannel,
        consent: consentInput.checked ? "Yes" : "No",
        pageUrl: window.location.href
      });

      if (GOOGLE_SCRIPT_URL) {
        try {
          if (submitBtn) submitBtn.disabled = true;
          if (submitBtnLabel) submitBtnLabel.textContent = "Submitting...";

          const res = await fetch(GOOGLE_SCRIPT_URL, {
            method: "POST",
            body: formBody
          });

          if (res.type !== "opaque") {
            if (!res.ok) {
              throw new Error(`HTTP ${res.status}`);
            }
            const json = await res.json();
            if (json && json.status !== "success") {
              throw new Error(json.message || "Sheet write failed");
            }
          }
        } catch (err) {
          console.error("Lead submission error:", err);
          showToast("Could not submit right now. Please try Call or WhatsApp.");
          return;
        } finally {
          if (submitBtn) submitBtn.disabled = false;
          if (submitBtnLabel && originalBtnText) {
            submitBtnLabel.textContent = originalBtnText;
          }
        }
      }

      if (successMsg) {
        successMsg.textContent = `Thank you, ${fullNameInput.value.trim()}. Your enquiry for ${programmeSelect.value} (preferred channel: ${selectedChannel}) has been logged for our admission counsellors.`;
      }
      admissionForm.hidden = true;
      formSuccess.hidden = false;
    });
  }

  resetFormBtn?.addEventListener("click", () => {
    admissionForm?.reset();
    [fullNameInput, phoneInput, emailInput, programmeSelect].forEach((el) => {
      el?.classList.remove("is-valid", "is-invalid");
    });
    admissionForm.hidden = false;
    formSuccess.hidden = true;
  });

  // ------------------------------------------------------------------------
  // 12. FAQ Accordion
  // ------------------------------------------------------------------------
  document.querySelectorAll(".faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const answer = btn.nextElementSibling;
      const icon = btn.querySelector(".faq-icon");

      btn.setAttribute("aria-expanded", String(!expanded));
      if (answer) answer.hidden = expanded;
      if (icon) icon.textContent = expanded ? "+" : "−";
    });
  });
});
