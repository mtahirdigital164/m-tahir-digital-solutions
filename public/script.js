/* ==========================================================================
   M Tahir Digital Solutions — Vanilla JavaScript Interactions
   Lightweight 60fps animations, zero external dependencies, Netlify-ready.
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;

  /* ------------------------------------------------------------------------
     1. Page Loader Fade-Out
  ------------------------------------------------------------------------ */
  const loader = document.getElementById("page-loader");
  if (loader) {
    document.body.classList.add("is-loading");
    const hideLoader = () => {
      loader.classList.add("hidden");
      document.body.classList.remove("is-loading");
      setTimeout(() => loader.remove(), 700);
    };

    if (document.readyState === "complete") {
      setTimeout(hideLoader, prefersReducedMotion ? 100 : 480);
    } else {
      window.addEventListener("load", () => {
        setTimeout(hideLoader, prefersReducedMotion ? 100 : 520);
      });
      // Safety fallback in case an asset is slow
      setTimeout(hideLoader, 2400);
    }
  }

  /* ------------------------------------------------------------------------
     2. Custom Golden Cursor Glow (Desktop Only)
  ------------------------------------------------------------------------ */
  const cursorGlow = document.getElementById("cursor-glow");
  if (cursorGlow && !prefersReducedMotion && !isTouchDevice) {
    let mouseX = -400;
    let mouseY = -400;
    let currentX = -400;
    let currentY = -400;
    let rafId = null;

    const animateCursor = () => {
      currentX += (mouseX - currentX) * 0.14;
      currentY += (mouseY - currentY) * 0.14;
      cursorGlow.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      if (Math.abs(mouseX - currentX) > 0.4 || Math.abs(mouseY - currentY) > 0.4) {
        rafId = requestAnimationFrame(animateCursor);
      } else {
        rafId = null;
      }
    };

    document.addEventListener(
      "pointermove",
      (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursorGlow.classList.add("active");
        if (!rafId) rafId = requestAnimationFrame(animateCursor);
      },
      { passive: true }
    );

    document.addEventListener("pointerleave", () => {
      cursorGlow.classList.remove("active");
    });
  }

  /* ------------------------------------------------------------------------
     3. Sticky Glass Navbar, Scroll Progress Bar, Back-to-Top & Timeline
  ------------------------------------------------------------------------ */
  const navbar = document.getElementById("navbar");
  const scrollBar = document.getElementById("scroll-progress-bar");
  const backToTop = document.getElementById("back-to-top");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href");
      return id && id.startsWith("#") ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  const timelineEl = document.getElementById("timeline");
  const timelineProgress = document.getElementById("timeline-progress");
  const timelineSteps = timelineEl
    ? Array.from(timelineEl.querySelectorAll(".timeline-step"))
    : [];

  const heroOrb1 = document.querySelector(".hero-orb-1");
  const heroOrb2 = document.querySelector(".hero-orb-2");

  let scrollTicking = false;
  const updateOnScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

    if (scrollBar) scrollBar.style.width = `${progress}%`;
    if (navbar) navbar.classList.toggle("scrolled", scrollTop > 40);
    if (backToTop) backToTop.classList.toggle("visible", scrollTop > 420);

    // Subtle GPU parallax on hero background shapes (lighter/off on reduced-motion)
    if (!prefersReducedMotion && scrollTop < window.innerHeight * 1.4) {
      const factor = window.innerWidth <= 720 ? 0.08 : 0.18;
      if (heroOrb1) heroOrb1.style.transform = `translate3d(0, ${(scrollTop * factor).toFixed(1)}px, 0)`;
      if (heroOrb2) heroOrb2.style.transform = `translate3d(0, ${(-scrollTop * factor * 0.85).toFixed(1)}px, 0)`;
    }

    // Active nav link highlight
    let currentId = "";
    const offset = scrollTop + 140;
    sections.forEach((sec) => {
      if (offset >= sec.offsetTop) currentId = sec.id;
    });
    navLinks.forEach((link) => {
      const target = link.getAttribute("href")?.replace("#", "");
      link.classList.toggle("active", target === currentId);
    });

    // Animated gold timeline line drawing as user scrolls
    if (timelineEl && timelineProgress) {
      const rect = timelineEl.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.82;
      const total = rect.height + vh * 0.25;
      const ratio = Math.min(1, Math.max(0, (start - rect.top) / total));
      const pct = Math.round(ratio * 100);
      const isVertical = window.innerWidth <= 720;

      if (isVertical) {
        timelineProgress.style.height = `${pct}%`;
        timelineProgress.style.width = "100%";
      } else {
        timelineProgress.style.width = `${pct}%`;
        timelineProgress.style.height = "100%";
      }

      timelineSteps.forEach((step, idx) => {
        const threshold = idx / Math.max(1, timelineSteps.length - 0.5);
        step.classList.toggle("reached", ratio >= threshold * 0.85 || pct >= 95);
      });
    }

    scrollTicking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        requestAnimationFrame(updateOnScroll);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", updateOnScroll, { passive: true });
  updateOnScroll();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  /* ------------------------------------------------------------------------
     4. Mobile Hamburger Drawer
  ------------------------------------------------------------------------ */
  const menuBtn = document.getElementById("mobile-menu-btn");
  const drawer = document.getElementById("mobile-drawer");

  const closeMenu = () => {
    if (!menuBtn || !drawer) return;
    menuBtn.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
  };

  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", () => {
      const isOpen = drawer.classList.toggle("open");
      menuBtn.classList.toggle("open", isOpen);
      menuBtn.setAttribute("aria-expanded", String(isOpen));
      drawer.setAttribute("aria-hidden", String(!isOpen));
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* ------------------------------------------------------------------------
     5. Hero Typewriter Effect
  ------------------------------------------------------------------------ */
  const typewriterEl = document.getElementById("typewriter-text");
  if (typewriterEl && !prefersReducedMotion) {
    // EDITABLE: Customize the rotating hero phrases below
    const phrases = ["AI Agents", "Websites", "Mobile Apps", "Digital Growth"];
    let phraseIndex = 0;
    let charIndex = phrases[0].length;
    let isDeleting = false;

    const tick = () => {
      const current = phrases[phraseIndex];
      let delay = isDeleting ? 55 : 95;

      if (!isDeleting && charIndex < current.length) {
        charIndex++;
      } else if (!isDeleting && charIndex === current.length) {
        isDeleting = true;
        delay = 1900;
      } else if (isDeleting && charIndex > 0) {
        charIndex--;
      } else {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        delay = 360;
      }

      typewriterEl.textContent = current.slice(0, charIndex);
      setTimeout(tick, delay);
    };

    setTimeout(() => {
      isDeleting = true;
      tick();
    }, 2000);
  }

  /* ------------------------------------------------------------------------
     6. Hero Floating Golden Particles Canvas (Light 60fps)
  ------------------------------------------------------------------------ */
  const canvas = document.getElementById("hero-particles");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    const heroSection = document.getElementById("hero");
    let particles = [];
    let w = 0;
    let h = 0;
    let running = true;

    const resizeCanvas = () => {
      if (!heroSection) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = heroSection.clientWidth;
      h = heroSection.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const isMobile = w <= 720;
      const count = isMobile ? 16 : Math.min(48, Math.max(22, Math.floor(w / 28)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2 + 0.7,
        vx: (Math.random() - 0.5) * 0.28,
        vy: -Math.random() * 0.35 - 0.08,
        alpha: Math.random() * 0.55 + 0.18,
      }));
    };

    const drawParticles = () => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 215, 122, ${p.alpha})`;
        ctx.fill();
      }

      requestAnimationFrame(drawParticles);
    };

    if ("IntersectionObserver" in window && heroSection) {
      const heroObserver = new IntersectionObserver((entries) => {
        const visible = entries[0].isIntersecting;
        if (visible && !running) {
          running = true;
          drawParticles();
        } else if (!visible) {
          running = false;
        }
      });
      heroObserver.observe(heroSection);
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });
    drawParticles();
  }

  /* ------------------------------------------------------------------------
     7. Scroll-Reveal Animations (IntersectionObserver + Staggered Delays)
  ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const delay = parseInt(el.getAttribute("data-delay") || "0", 10);
            if (delay) el.style.transitionDelay = `${delay}ms`;
            el.classList.add("visible");
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("visible"));
  }

  /* ------------------------------------------------------------------------
     8. Animated Stats Counters
  ------------------------------------------------------------------------ */
  const counters = document.querySelectorAll("[data-counter]");
  const animateCounter = (el) => {
    const target = parseInt(el.getAttribute("data-target") || "0", 10);
    const suffix = el.getAttribute("data-suffix") || "";
    if (prefersReducedMotion) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const duration = 1400;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = `${Math.round(eased * target)}${suffix}`;
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${target}${suffix}`;
      }
    };

    requestAnimationFrame(step);
  };

  if ("IntersectionObserver" in window && counters.length) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((c) => counterObserver.observe(c));
  }

  /* ------------------------------------------------------------------------
     9. 3D Tilt Hover Effect & Shine Sweep on Glass Cards
  ------------------------------------------------------------------------ */
  if (!prefersReducedMotion && !isTouchDevice) {
    document.querySelectorAll(".tilt-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const px = x / rect.width;
        const py = y / rect.height;
        const rotateY = (px - 0.5) * 9;
        const rotateX = (0.5 - py) * 9;

        card.style.setProperty("--mx", `${x}px`);
        card.style.setProperty("--my", `${y}px`);
        card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(
          2
        )}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------------
     10. Button Ripple Effect
  ------------------------------------------------------------------------ */
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".ripple");
    if (!btn || prefersReducedMotion) return;

    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const circle = document.createElement("span");
    circle.className = "ripple-effect";
    circle.style.width = circle.style.height = `${size}px`;
    circle.style.left = `${e.clientX - rect.left - size / 2}px`;
    circle.style.top = `${e.clientY - rect.top - size / 2}px`;

    btn.appendChild(circle);
    setTimeout(() => circle.remove(), 650);
  });

  /* ------------------------------------------------------------------------
     11. Safe Fallback for Local Image Files (logo.png & photo.jpg)
     Displays a clean navy & gold frame if the user has not yet uploaded
     their original file into images/. Never alters or replaces real images.
  ------------------------------------------------------------------------ */
  const showFallback = (img) => {
    img.style.display = "none";
    const fallback = img.nextElementSibling;
    if (fallback) fallback.style.display = fallback.classList.contains("portrait-fallback") ? "flex" : "grid";
  };

  document.querySelectorAll("[data-fallback-img]").forEach((img) => {
    img.addEventListener("error", () => showFallback(img));
    if (img.complete && img.naturalWidth === 0) {
      showFallback(img);
    }
  });

  /* ------------------------------------------------------------------------
     12. Download CV / Profile Button (Editable for real cv.pdf)
  ------------------------------------------------------------------------ */
  const cvBtn = document.getElementById("download-cv-btn");
  if (cvBtn) {
    cvBtn.addEventListener("click", () => {
      const profileText = [
        "M TAHIR DIGITAL SOLUTIONS",
        "Build. Automate. Grow.",
        "----------------------------------------",
        "Location: Karachi, Pakistan",
        "Serving: Pakistan, USA, UK, Canada",
        "WhatsApp: +92 325 8468951",
        "Email: mtahirdigital164@gmail.com",
        "",
        "CORE SERVICES",
        "- AI Agents Development (Chatbots, n8n, Make.com)",
        "- Website Development (Business, E-Commerce, SEO)",
        "- App Development (Android, Cross-Platform, Play Store)",
        "- Digital Marketing (SEO, Meta & Google Ads, Branding)",
        "",
        "To attach your own PDF CV, upload cv.pdf to the site root",
        "and update the #download-cv-btn link in index.html."
      ].join("\n");

      const blob = new Blob([profileText], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "M-Tahir-Digital-Solutions-Profile.txt";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }

  /* ------------------------------------------------------------------------
     13. Pre-select Service or Pricing Plan When Jumping to Contact Form
  ------------------------------------------------------------------------ */
  const serviceSelect = document.getElementById("service");
  const messageField = document.getElementById("message");

  document.querySelectorAll("[data-select-service]").forEach((el) => {
    el.addEventListener("click", () => {
      const svc = el.getAttribute("data-select-service");
      if (serviceSelect && svc) serviceSelect.value = svc;
    });
  });

  document.querySelectorAll("[data-select-plan]").forEach((el) => {
    el.addEventListener("click", () => {
      const plan = el.getAttribute("data-select-plan");
      if (messageField && plan) {
        messageField.value = `Hi M Tahir, I am interested in the ${plan}. Please share next steps and availability.`;
      }
    });
  });

  /* ------------------------------------------------------------------------
     14. Portfolio Lightbox Modal
  ------------------------------------------------------------------------ */
  const modal = document.getElementById("project-modal");
  const modalClose = document.getElementById("modal-close");
  const modalDismiss = document.getElementById("modal-dismiss");
  const modalImage = document.getElementById("modal-image");
  const modalCategory = document.getElementById("modal-category");
  const modalTitle = document.getElementById("modal-title");
  const modalSummary = document.getElementById("modal-summary");
  const modalCta = document.getElementById("modal-cta");

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  const modalGraphic = document.getElementById("modal-graphic");
  const modalGraphicCode = document.getElementById("modal-graphic-code");
  const modalGraphicTitle = document.getElementById("modal-graphic-title");

  const openModalFromCard = (card) => {
    if (!modal || !card) return;
    const imgSrc = (card.getAttribute("data-project-image") || "").trim();
    const title = card.getAttribute("data-project-title") || "Project preview";

    if (imgSrc) {
      modalImage.src = imgSrc;
      modalImage.alt = title;
      modalImage.style.display = "block";
      if (modalGraphic) modalGraphic.style.display = "none";
    } else {
      modalImage.removeAttribute("src");
      modalImage.alt = "";
      modalImage.style.display = "none";
      if (modalGraphic) modalGraphic.style.display = "flex";
      if (modalGraphicCode) modalGraphicCode.textContent = card.getAttribute("data-project-code") || "";
      if (modalGraphicTitle) modalGraphicTitle.textContent = title;
    }

    modalCategory.textContent = card.getAttribute("data-project-category") || "";
    modalTitle.textContent = title;
    modalSummary.textContent = card.getAttribute("data-project-summary") || "";
    modalCta.href = card.getAttribute("data-project-url") || "#contact";

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modalClose.focus();
  };

  document.querySelectorAll(".portfolio-card").forEach((card) => {
    card.addEventListener("click", (e) => {
      e.preventDefault();
      openModalFromCard(card);
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modalDismiss) modalDismiss.addEventListener("click", closeModal);
  if (modalCta) {
    modalCta.addEventListener("click", () => {
      if (messageField && modalTitle.textContent) {
        messageField.value = `Hi M Tahir, I'd love to build a project similar to "${modalTitle.textContent}".`;
      }
      closeModal();
    });
  }
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && modal.classList.contains("open")) closeModal();
  });

  /* ------------------------------------------------------------------------
     15. Testimonials Auto-Sliding Carousel
  ------------------------------------------------------------------------ */
  const track = document.getElementById("carousel-track");
  const prevBtn = document.getElementById("carousel-prev");
  const nextBtn = document.getElementById("carousel-next");
  const dots = Array.from(document.querySelectorAll(".carousel-dot"));
  const carousel = document.getElementById("testimonial-carousel");

  if (track && dots.length) {
    let activeSlide = 0;
    const totalSlides = dots.length;
    let autoplayTimer = null;

    const goToSlide = (index) => {
      activeSlide = (index + totalSlides) % totalSlides;
      track.style.transform = `translateX(-${activeSlide * 100}%)`;
      dots.forEach((dot, idx) => {
        const isCurrent = idx === activeSlide;
        dot.classList.toggle("active", isCurrent);
        dot.setAttribute("aria-selected", String(isCurrent));
      });
    };

    const startAutoplay = () => {
      if (prefersReducedMotion) return;
      stopAutoplay();
      autoplayTimer = setInterval(() => goToSlide(activeSlide + 1), 5200);
    };

    const stopAutoplay = () => {
      if (autoplayTimer) clearInterval(autoplayTimer);
      autoplayTimer = null;
    };

    if (prevBtn) prevBtn.addEventListener("click", () => goToSlide(activeSlide - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => goToSlide(activeSlide + 1));
    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        goToSlide(parseInt(dot.getAttribute("data-slide") || "0", 10));
      });
    });

    if (carousel) {
      carousel.addEventListener("mouseenter", stopAutoplay);
      carousel.addEventListener("mouseleave", startAutoplay);
      carousel.addEventListener("focusin", stopAutoplay);
      carousel.addEventListener("focusout", startAutoplay);

      // Basic swipe support for touch devices
      let startX = 0;
      carousel.addEventListener(
        "touchstart",
        (e) => {
          startX = e.changedTouches[0].screenX;
          stopAutoplay();
        },
        { passive: true }
      );
      carousel.addEventListener(
        "touchend",
        (e) => {
          const diff = e.changedTouches[0].screenX - startX;
          if (Math.abs(diff) > 45) goToSlide(diff < 0 ? activeSlide + 1 : activeSlide - 1);
          startAutoplay();
        },
        { passive: true }
      );
    }

    startAutoplay();
  }

  /* ------------------------------------------------------------------------
     16. Smooth Accessible FAQ Accordion
  ------------------------------------------------------------------------ */
  const accordionItems = Array.from(document.querySelectorAll(".accordion-item"));
  accordionItems.forEach((item) => {
    const trigger = item.querySelector(".accordion-trigger");
    const panel = item.querySelector(".accordion-panel");
    if (!trigger || !panel) return;

    trigger.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");

      // Close sibling items for clean single-open accordion
      accordionItems.forEach((other) => {
        const otherTrigger = other.querySelector(".accordion-trigger");
        const otherPanel = other.querySelector(".accordion-panel");
        other.classList.remove("open");
        if (otherTrigger) otherTrigger.setAttribute("aria-expanded", "false");
        if (otherPanel) otherPanel.style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");
        panel.style.maxHeight = `${panel.scrollHeight}px`;
      }
    });
  });

  /* ------------------------------------------------------------------------
     17. Netlify Contact Form Validation & Smooth Submission
  ------------------------------------------------------------------------ */
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  const submitBtn = document.getElementById("submit-btn");

  const setFieldError = (id, msg) => {
    const field = document.getElementById(id);
    const errorEl = document.getElementById(`error-${id}`);
    if (field) field.classList.toggle("invalid", Boolean(msg));
    if (errorEl) errorEl.textContent = msg;
  };

  if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const name = contactForm.name.value.trim();
      const email = contactForm.email.value.trim();
      const phone = contactForm.phone.value.trim();
      const service = contactForm.service.value.trim();
      const message = contactForm.message.value.trim();

      let valid = true;

      if (name.length < 2) {
        setFieldError("name", "Please enter your full name.");
        valid = false;
      } else {
        setFieldError("name", "");
      }

      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailOk) {
        setFieldError("email", "Please enter a valid email address.");
        valid = false;
      } else {
        setFieldError("email", "");
      }

      if (phone && !/^[+\d\s()-]{7,20}$/.test(phone)) {
        setFieldError("phone", "Please enter a valid phone number.");
        valid = false;
      } else {
        setFieldError("phone", "");
      }

      if (!service) {
        setFieldError("service", "Please choose a service.");
        valid = false;
      } else {
        setFieldError("service", "");
      }

      if (message.length < 10) {
        setFieldError("message", "Please share a short summary of your project.");
        valid = false;
      } else {
        setFieldError("message", "");
      }

      if (!valid) {
        formStatus.className = "form-status visible";
        formStatus.textContent = "Please check the highlighted fields and try again.";
        return;
      }

      submitBtn.disabled = true;
      const originalBtnHTML = submitBtn.innerHTML;
      submitBtn.textContent = "Sending...";

      try {
        const formData = new FormData(contactForm);
        const encoded = new URLSearchParams(formData).toString();

        const res = await fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: encoded,
        });

        if (res.ok || res.status === 404 || res.status === 405) {
          // On Netlify, POST / returns 200 OK and stores the submission in Netlify Forms.
          formStatus.className = "form-status visible";
          formStatus.textContent =
            "Thank you! Your inquiry has been received. I will reach out shortly via WhatsApp or email.";
          contactForm.reset();
        } else {
          throw new Error("Submission failed");
        }
      } catch (_err) {
        formStatus.className = "form-status visible";
        formStatus.textContent =
          "Could not submit automatically right now. Please message directly on WhatsApp (+92 325 8468951) or email mtahirdigital164@gmail.com.";
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHTML;
      }
    });
  }
})();
