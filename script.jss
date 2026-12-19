document.documentElement.classList.add("js-ready");

document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const header = document.getElementById("siteHeader");
  const scrollProgress = document.getElementById("scrollProgress");
  const hero = document.querySelector(".hero");
  const themeToggle = document.getElementById("themeToggle");
  const menuToggle = document.getElementById("menuToggle");
  const navLinksWrap = document.getElementById("navLinksWrap");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const navIndicator = document.getElementById("navIndicator");
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const yearNow = document.getElementById("yearNow");

  if (yearNow) {
    yearNow.textContent = String(new Date().getFullYear());
  }

  /* 1. Theme Toggle (Light / Dark) */
  const applyTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Aktifkan mode terang" : "Aktifkan mode gelap"
      );
    }
  };

  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem("portfolio-theme");
  } catch {
    savedTheme = null;
  }

  const prefersDark =
    window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(savedTheme || (prefersDark ? "dark" : "light"));

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      try {
        localStorage.setItem("portfolio-theme", nextTheme);
      } catch {
        // Abaikan jika penyimpanan lokal dibatasi browser
      }
    });
  }

  /* 2. Hero Entrance */
  requestAnimationFrame(() => {
    if (hero) hero.classList.add("is-loaded");
  });

  /* 3. Mobile Menu Toggle */
  const closeMenu = () => {
    if (!navLinksWrap || !menuToggle) return;
    navLinksWrap.classList.remove("is-open");
    menuToggle.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  };

  if (menuToggle && navLinksWrap) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinksWrap.classList.toggle("is-open");
      menuToggle.classList.toggle("is-open", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  /* 4. Sliding Navigation Indicator & Scroll Tracking */
  const moveNavIndicator = (targetLink) => {
    if (!navIndicator || !navLinksWrap || !targetLink) return;
    if (window.innerWidth <= 820) {
      navIndicator.style.opacity = "0";
      return;
    }
    const wrapRect = navLinksWrap.getBoundingClientRect();
    const linkRect = targetLink.getBoundingClientRect();
    navIndicator.style.width = `${linkRect.width}px`;
    navIndicator.style.transform = `translateX(${linkRect.left - wrapRect.left}px)`;
    navIndicator.style.opacity = "1";
  };

  const setActiveNav = (id) => {
    let activeLink = null;
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-active", isMatch);
      if (isMatch) activeLink = link;
    });
    if (activeLink) moveNavIndicator(activeLink);
  };

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const id = link.getAttribute("href").replace("#", "");
      setActiveNav(id);
      closeMenu();
    });
  });

  /* 5. Scroll Progress Bar + Header Border + Active Section */
  let ticking = false;
  const handleScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

    if (scrollProgress) {
      scrollProgress.style.transform = `scaleX(${progress})`;
    }
    if (header) {
      header.classList.toggle("is-scrolled", scrollTop > 12);
    }

    const probeY = scrollTop + window.innerHeight * 0.32;
    let currentId = sections[0]?.id;
    sections.forEach((sec) => {
      if (probeY >= sec.offsetTop) {
        currentId = sec.id;
      }
    });
    if (currentId) setActiveNav(currentId);

    ticking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        requestAnimationFrame(handleScroll);
        ticking = true;
      }
    },
    { passive: true }
  );

  /* 6. Reveal on Scroll, Staggered Entrance & Skill Bars */
  const animatedEls = document.querySelectorAll(".reveal, .stagger-item, .skill-item");

  document.querySelectorAll(".projects-grid, .timeline").forEach((group) => {
    group.querySelectorAll(".stagger-item").forEach((item, index) => {
      item.style.transitionDelay = `${index * 0.08}s`;
    });
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    animatedEls.forEach((el) => observer.observe(el));
  } else {
    animatedEls.forEach((el) => el.classList.add("in-view"));
  }

  /* 7. Sliding Filter Indicator & Project Filtering */
  const filterBar = document.getElementById("filterBar");
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const filterIndicator = document.getElementById("filterIndicator");
  const projectCards = Array.from(document.querySelectorAll(".project-card"));

  const moveFilterIndicator = (btn) => {
    if (!filterIndicator || !filterBar || !btn) return;
    const barRect = filterBar.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    filterIndicator.style.width = `${btnRect.width}px`;
    filterIndicator.style.transform = `translateX(${btnRect.left - barRect.left}px)`;
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;

      filterBtns.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle("is-active", isCurrent);
        b.setAttribute("aria-pressed", String(isCurrent));
      });
      moveFilterIndicator(btn);

      let visibleIndex = 0;
      projectCards.forEach((card) => {
        const match = filter === "semua" || card.dataset.category === filter;
        card.hidden = !match;
        if (match) {
          card.classList.remove("in-view");
          card.style.transitionDelay = `${visibleIndex * 0.06}s`;
          visibleIndex += 1;
          void card.offsetWidth;
          card.classList.add("in-view");
        }
      });
    });
  });

  /* 8. Project Detail Modal */
  const projectDetails = {
    p1: {
      category: "WEB / 01",
      title: "Website Portofolio Pribadi",
      desc: "Dirancang sebagai tugas portofolio dengan struktur rapi, tata letak responsif untuk desktop maupun ponsel, dukungan mode terang/gelap, dan animasi transisi ringan.",
      tags: ["HTML5", "CSS3", "JavaScript", "Responsif"],
      note: "Catatan: Detail proyek ini adalah data contoh dan dapat diubah sesuai karya tugas Anda."
    },
    p2: {
      category: "WEB / 02",
      title: "Simulasi Kuis Cerdas Cermat",
      desc: "Konsep aplikasi latihan soal pilihan ganda bertema cerdas cermat dengan timer per pertanyaan, penanda jawaban benar atau salah, serta rekap skor di akhir sesi.",
      tags: ["HTML5", "CSS3", "JavaScript", "DOM"],
      note: "Catatan: Proyek contoh yang dapat dikembangkan lebih lanjut untuk portofolio."
    },
    p3: {
      category: "AKADEMIK / 03",
      title: "Catatan Materi Ilmu Komputer",
      desc: "Kumpulan ringkasan konsep dasar perkuliahan Ilmu Komputer yang disusun dalam halaman web bersih sehingga nyaman dibaca ulang menjelang ujian.",
      tags: ["HTML5", "CSS3", "Tipografi"],
      note: "Catatan: Dapat diisi tautan catatan kuliah atau repositori GitHub milik Anda."
    },
    p4: {
      category: "AKADEMIK / 04",
      title: "Kalkulator Nilai & IPK",
      desc: "Halaman utilitas untuk menghitung rata-rata bobot nilai mata kuliah dan estimasi IPK semester dengan validasi input di sisi klien.",
      tags: ["HTML5", "CSS3", "JavaScript", "Logika"],
      note: "Catatan: Contoh proyek praktikum dasar pemrograman web."
    }
  };

  const modal = document.getElementById("projectModal");
  const modalClose = document.getElementById("modalClose");
  const modalCategory = document.getElementById("modalCategory");
  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalTags = document.getElementById("modalTags");
  const modalNote = document.getElementById("modalNote");
  let lastFocusedEl = null;

  const openModal = (id) => {
    const data = projectDetails[id];
    if (!modal || !data) return;
    lastFocusedEl = document.activeElement;
    modalCategory.textContent = data.category;
    modalTitle.textContent = data.title;
    modalDesc.textContent = data.desc;
    modalNote.textContent = data.note;
    modalTags.innerHTML = "";
    data.tags.forEach((tagText) => {
      const span = document.createElement("span");
      span.className = "tag";
      span.textContent = tagText;
      modalTags.appendChild(span);
    });
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    if (modalClose) modalClose.focus();
  };

  const closeModal = () => {
    if (!modal || !modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  };

  document.querySelectorAll(".btn-detail").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.dataset.projectId));
  });

  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeMenu();
    }
  });

  /* 9. Subtle 3D Tilt Card with Soft Glare */
  const tiltCard = document.getElementById("tiltCard");
  const finePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  const reducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (tiltCard && finePointer && !reducedMotion) {
    tiltCard.addEventListener("pointermove", (e) => {
      const rect = tiltCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotateY = (x - 0.5) * 10;
      const rotateX = (0.5 - y) * 10;

      tiltCard.style.setProperty("--rx", `${rotateX.toFixed(2)}deg`);
      tiltCard.style.setProperty("--ry", `${rotateY.toFixed(2)}deg`);
      tiltCard.style.setProperty("--glare-x", `${(x * 100).toFixed(1)}%`);
      tiltCard.style.setProperty("--glare-y", `${(y * 100).toFixed(1)}%`);
      tiltCard.style.setProperty("--glare-opacity", "1");
    });

    tiltCard.addEventListener("pointerleave", () => {
      tiltCard.style.setProperty("--rx", "0deg");
      tiltCard.style.setProperty("--ry", "0deg");
      tiltCard.style.setProperty("--glare-opacity", "0");
    });
  }

  /* 10. Magnetic CTA Buttons */
  if (finePointer && !reducedMotion) {
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const offsetX = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
        const offsetY = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
        btn.style.transform = `translate(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px)`;
      });

      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "translate(0, 0)";
      });
    });
  }

  /* 11. Copy Instagram Handle */
  const copyIgBtn = document.getElementById("copyIgBtn");
  if (copyIgBtn) {
    copyIgBtn.addEventListener("click", async () => {
      const handle = copyIgBtn.dataset.handle || "@hanifatul.hikmah";
      let copied = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(handle);
          copied = true;
        } catch {
          copied = false;
        }
      }

      if (!copied) {
        const temp = document.createElement("textarea");
        temp.value = handle;
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        try {
          copied = document.execCommand("copy");
        } catch {
          copied = false;
        }
        document.body.removeChild(temp);
      }

      if (copied) {
        copyIgBtn.textContent = "Tersalin";
        setTimeout(() => {
          copyIgBtn.textContent = "Salin";
        }, 1800);
      }
    });
  }

  /* 12. Contact Form Validation (Front-end Demo) */
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("senderName").value.trim();
      const contact = document.getElementById("senderContact").value.trim();
      const message = document.getElementById("senderMessage").value.trim();

      if (!name || !contact || !message) {
        formStatus.textContent = "Mohon lengkapi nama, kontak, dan pesan terlebih dahulu.";
        formStatus.classList.add("is-error");
        return;
      }

      formStatus.classList.remove("is-error");
      formStatus.textContent = `Terima kasih, ${name}. Pesan sudah tervalidasi (simulasi form statis tanpa backend).`;
      contactForm.reset();
    });
  }

  /* Initial Indicator Positioning & Resize Sync */
  const syncIndicators = () => {
    const activeNav = document.querySelector(".nav-link.is-active") || navLinks[0];
    const activeFilter = document.querySelector(".filter-btn.is-active") || filterBtns[0];
    if (activeNav) moveNavIndicator(activeNav);
    if (activeFilter) moveFilterIndicator(activeFilter);
  };

  window.addEventListener("resize", () => {
    syncIndicators();
    if (window.innerWidth > 820) closeMenu();
  });

  window.addEventListener("load", syncIndicators);
  syncIndicators();
  handleScroll();
});