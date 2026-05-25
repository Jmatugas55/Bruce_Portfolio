"use strict";

class LoadingScreen {
  constructor() {
    this.loadingScreen = document.getElementById("loadingScreen");
    this.siteWrapper = document.getElementById("siteWrapper");
  }

  init() {
    if (!this.loadingScreen || !this.siteWrapper) {
      return;
    }

    document.body.classList.add("no-scroll");

    window.addEventListener("load", () => {
      window.setTimeout(() => {
        this.loadingScreen.classList.add("is-hidden");
        this.siteWrapper.classList.add("is-ready");
        document.body.classList.remove("no-scroll");
      }, 900);
    });
  }
}

class TypingAnimation {
  constructor(element, words) {
    this.element = element;
    this.words = words;
    this.wordIndex = 0;
    this.characterIndex = 0;
    this.isDeleting = false;
    this.typeSpeed = 80;
    this.eraseSpeed = 45;
    this.pauseTime = 1300;
  }

  init() {
    if (!this.element || !Array.isArray(this.words) || this.words.length === 0) {
      return;
    }

    this.type();
  }

  type() {
    const currentWord = this.words[this.wordIndex];
    const visibleText = currentWord.substring(0, this.characterIndex);
    this.element.textContent = visibleText;

    if (!this.isDeleting && this.characterIndex < currentWord.length) {
      this.characterIndex += 1;
      window.setTimeout(() => this.type(), this.typeSpeed);
      return;
    }

    if (!this.isDeleting && this.characterIndex === currentWord.length) {
      this.isDeleting = true;
      window.setTimeout(() => this.type(), this.pauseTime);
      return;
    }

    if (this.isDeleting && this.characterIndex > 0) {
      this.characterIndex -= 1;
      window.setTimeout(() => this.type(), this.eraseSpeed);
      return;
    }

    this.isDeleting = false;
    this.wordIndex = (this.wordIndex + 1) % this.words.length;
    window.setTimeout(() => this.type(), 250);
  }
}

class NavigationManager {
  constructor() {
    this.header = document.getElementById("siteHeader");
    this.menuToggle = document.getElementById("menuToggle");
    this.navMenu = document.getElementById("navMenu");
    this.navLinks = document.querySelectorAll(".nav-link");
    this.sections = document.querySelectorAll("main section[id]");
  }

  init() {
    this.bindMenuToggle();
    this.bindNavLinks();
    this.handleScrollState();
    window.addEventListener("scroll", () => this.handleScrollState(), { passive: true });
  }

  bindMenuToggle() {
    if (!this.menuToggle || !this.navMenu) {
      return;
    }

    this.menuToggle.addEventListener("click", () => {
      const isOpen = this.navMenu.classList.toggle("is-open");
      this.menuToggle.classList.toggle("is-open", isOpen);
      this.menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  bindNavLinks() {
    this.navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        this.closeMobileMenu();
      });
    });
  }

  closeMobileMenu() {
    if (!this.menuToggle || !this.navMenu) {
      return;
    }

    this.navMenu.classList.remove("is-open");
    this.menuToggle.classList.remove("is-open");
    this.menuToggle.setAttribute("aria-expanded", "false");
  }

  handleScrollState() {
    if (this.header) {
      this.header.classList.toggle("is-scrolled", window.scrollY > 20);
    }

    this.updateActiveLink();
  }

  updateActiveLink() {
    if (!this.sections.length || !this.navLinks.length) {
      return;
    }

    let currentSectionId = "home";

    this.sections.forEach((section) => {
      const sectionTop = section.offsetTop - 120;

      if (window.scrollY >= sectionTop) {
        currentSectionId = section.getAttribute("id");
      }
    });

    this.navLinks.forEach((link) => {
      const linkTarget = link.getAttribute("href");
      link.classList.toggle("active", linkTarget === `#${currentSectionId}`);
    });
  }
}

class ScrollRevealManager {
  constructor() {
    this.revealElements = document.querySelectorAll(".reveal");
  }

  init() {
    if (!this.revealElements.length) {
      return;
    }

    if (!("IntersectionObserver" in window)) {
      this.revealElements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    this.revealElements.forEach((element) => observer.observe(element));
  }
}

class SkillProgressManager {
  constructor() {
    this.skillsSection = document.getElementById("skills");
    this.progressBars = document.querySelectorAll(".progress-bar");
    this.hasAnimated = false;
  }

  init() {
    if (!this.skillsSection || !this.progressBars.length) {
      return;
    }

    if (!("IntersectionObserver" in window)) {
      this.animateBars();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !this.hasAnimated) {
            this.animateBars();
            observer.unobserve(this.skillsSection);
          }
        });
      },
      { threshold: 0.3 }
    );

    observer.observe(this.skillsSection);
  }

  animateBars() {
    this.progressBars.forEach((bar) => {
      const progressValue = Number.parseInt(bar.dataset.progress, 10);
      const safeProgress = Number.isFinite(progressValue) ? Math.min(Math.max(progressValue, 0), 100) : 0;
      bar.style.width = `${safeProgress}%`;
    });

    this.hasAnimated = true;
  }
}

class ContactFormManager {
  constructor() {
    this.form = document.getElementById("contactForm");
    this.messageBox = document.getElementById("formMessage");
  }

  init() {
    if (!this.form || !this.messageBox) {
      return;
    }

    this.form.addEventListener("submit", (event) => this.handleSubmit(event));
  }

  handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(this.form);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const message = String(formData.get("message") || "").trim();
    const validationMessage = this.validateForm(name, email, message);

    if (validationMessage) {
      this.showMessage(validationMessage, "error");
      return;
    }

    this.showMessage("Thank you. Your message has been validated successfully.", "success");
    this.form.reset();
  }

  validateForm(name, email, message) {
    if (!name) {
      return "Please enter your name.";
    }

    if (!email) {
      return "Please enter your email address.";
    }

    if (!this.isValidEmail(email)) {
      return "Please enter a valid email address.";
    }

    if (!message) {
      return "Please enter your message.";
    }

    return "";
  }

  isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  showMessage(message, type) {
    this.messageBox.textContent = message;
    this.messageBox.classList.remove("is-success", "is-error");
    this.messageBox.classList.add(type === "success" ? "is-success" : "is-error");
  }
}

class BackToTopManager {
  constructor() {
    this.button = document.getElementById("backToTop");
  }

  init() {
    if (!this.button) {
      return;
    }

    this.toggleVisibility();
    window.addEventListener("scroll", () => this.toggleVisibility(), { passive: true });
    this.button.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  toggleVisibility() {
    this.button.classList.toggle("is-visible", window.scrollY > 500);
  }
}

class ThemeManager {
  constructor() {
    this.toggleButton = document.getElementById("themeToggle");
    this.storageKey = "portfolio-theme";
  }

  init() {
    const savedTheme = localStorage.getItem(this.storageKey);
    const preferredTheme = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    const activeTheme = savedTheme || preferredTheme;

    this.applyTheme(activeTheme);

    if (!this.toggleButton) {
      return;
    }

    this.toggleButton.addEventListener("click", () => {
      const nextTheme = document.body.dataset.theme === "dark" ? "light" : "dark";
      this.applyTheme(nextTheme);
      localStorage.setItem(this.storageKey, nextTheme);
    });
  }

  applyTheme(theme) {
    const safeTheme = theme === "light" ? "light" : "dark";
    document.body.dataset.theme = safeTheme;

    if (this.toggleButton) {
      const isLight = safeTheme === "light";
      this.toggleButton.setAttribute("aria-pressed", String(isLight));
      this.toggleButton.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
      this.toggleButton.title = isLight ? "Switch to dark theme" : "Switch to light theme";
    }
  }
}

class PortfolioApp {
  constructor() {
    this.themeManager = new ThemeManager();
    this.loadingScreen = new LoadingScreen();
    this.typingAnimation = new TypingAnimation(document.getElementById("typingText"), [
      "BSIT-1C Student",
      "Future IT Professional",
      "Web Development Learner",
      "Creative Beginner Developer"
    ]);
    this.navigationManager = new NavigationManager();
    this.scrollRevealManager = new ScrollRevealManager();
    this.skillProgressManager = new SkillProgressManager();
    this.contactFormManager = new ContactFormManager();
    this.backToTopManager = new BackToTopManager();
  }

  init() {
    this.themeManager.init();
    this.setCurrentYear();
    this.handleMissingProfileImage();
    this.loadingScreen.init();
    this.typingAnimation.init();
    this.navigationManager.init();
    this.scrollRevealManager.init();
    this.skillProgressManager.init();
    this.contactFormManager.init();
    this.backToTopManager.init();
  }

  setCurrentYear() {
    const currentYearElement = document.getElementById("currentYear");

    if (currentYearElement) {
      currentYearElement.textContent = new Date().getFullYear();
    }
  }

  handleMissingProfileImage() {
    const profileImage = document.querySelector(".profile-image");

    if (!profileImage) {
      return;
    }

    profileImage.addEventListener("error", () => {
      profileImage.style.display = "none";
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const app = new PortfolioApp();
  app.init();
});
