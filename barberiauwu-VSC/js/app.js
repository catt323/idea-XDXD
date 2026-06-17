"use strict";

const mobileToggle = document.querySelector("#mobile-toggle");
const mobileMenu = document.querySelector("#mobile-menu");
const mobileLinks = document.querySelectorAll("#mobile-menu a");
const searchForm = document.querySelector("#service-search");
const searchInput = document.querySelector("#search-input");
const searchFeedback = document.querySelector("#search-feedback");
const serviceCards = [...document.querySelectorAll(".service-card")];
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll("main section[id]");
const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightbox-image");
const lightboxClose = document.querySelector("#lightbox-close");
const galleryItems = document.querySelectorAll(".gallery-item");

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function setMobileMenu(open) {
  mobileMenu.hidden = !open;
  mobileToggle.setAttribute("aria-expanded", String(open));
  mobileToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  document.body.classList.toggle("menu-open", open);

  const icon = mobileToggle.querySelector("svg");
  if (icon) {
    icon.outerHTML = `<i data-lucide="${open ? "x" : "menu"}" aria-hidden="true"></i>`;
    refreshIcons();
  }
}

mobileToggle.addEventListener("click", () => {
  const isOpen = mobileToggle.getAttribute("aria-expanded") === "true";
  setMobileMenu(!isOpen);
});

mobileLinks.forEach((link) => {
  link.addEventListener("click", () => setMobileMenu(false));
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 760) {
    setMobileMenu(false);
  }
});

function normalizeText(text) {
  return text
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function filterServices(query) {
  const normalizedQuery = normalizeText(query);
  let visibleCount = 0;

  serviceCards.forEach((card) => {
    const searchableText = normalizeText(`${card.dataset.search} ${card.textContent}`);
    const matches = !normalizedQuery || searchableText.includes(normalizedQuery);

    card.classList.toggle("is-hidden", !matches);
    card.classList.toggle("is-highlighted", Boolean(normalizedQuery && matches));

    if (matches) visibleCount += 1;
  });

  if (!normalizedQuery) {
    searchFeedback.textContent = "";
    return;
  }

  searchFeedback.textContent = visibleCount
    ? `${visibleCount} servicio${visibleCount === 1 ? " encontrado" : "s encontrados"}.`
    : "No encontramos ese servicio. Prueba con: corte, barba o tratamiento.";

  document.querySelector("#servicios").scrollIntoView({ behavior: "smooth" });
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  filterServices(searchInput.value);
});

searchInput.addEventListener("input", () => {
  if (!searchInput.value.trim()) {
    filterServices("");
  }
});

function setFieldError(field, message) {
  const errorElement = document.querySelector(`#${field.id.replace("contact-", "")}-error`);
  field.setAttribute("aria-invalid", message ? "true" : "false");
  errorElement.textContent = message;
}

function validateForm() {
  const name = document.querySelector("#contact-name");
  const email = document.querySelector("#contact-email");
  const service = document.querySelector("#contact-service");
  const message = document.querySelector("#contact-message");
  let isValid = true;

  setFieldError(name, "");
  setFieldError(email, "");
  setFieldError(service, "");
  setFieldError(message, "");

  if (name.value.trim().length < 2) {
    setFieldError(name, "Ingresa un nombre de al menos 2 caracteres.");
    isValid = false;
  }

  if (!email.validity.valid) {
    setFieldError(email, "Ingresa un correo electrónico válido.");
    isValid = false;
  }

  if (!service.value) {
    setFieldError(service, "Selecciona el servicio que necesitas.");
    isValid = false;
  }

  if (message.value.trim().length < 10) {
    setFieldError(message, "Escribe un mensaje de al menos 10 caracteres.");
    isValid = false;
  }

  return isValid;
}

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formStatus.className = "form-status";

  if (!validateForm()) {
    formStatus.textContent = "Revisa los campos marcados antes de continuar.";
    formStatus.classList.add("is-error");
    return;
  }

  formStatus.textContent = "Mensaje preparado correctamente. En una web real, aquí se conectaría el formulario con un servidor o servicio de correo.";
  formStatus.classList.add("is-success");
  contactForm.reset();
});

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      navLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${entry.target.id}`;
        link.classList.toggle("is-active", isActive);
      });
    });
  },
  { rootMargin: "-30% 0px -60% 0px", threshold: 0 }
);

sections.forEach((section) => sectionObserver.observe(section));

function openLightbox(item) {
  const previewImage = item.querySelector("img");
  lightboxImage.src = item.dataset.fullImage;
  lightboxImage.alt = previewImage.alt;
  lightbox.showModal();
  document.body.classList.add("lightbox-open");
}

function closeLightbox() {
  lightbox.close();
  lightboxImage.src = "";
  document.body.classList.remove("lightbox-open");
}

galleryItems.forEach((item) => {
  item.addEventListener("click", () => openLightbox(item));
});

lightboxClose.addEventListener("click", closeLightbox);

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

lightbox.addEventListener("cancel", () => {
  document.body.classList.remove("lightbox-open");
  lightboxImage.src = "";
});

document.querySelector("#current-year").textContent = new Date().getFullYear();

window.addEventListener("DOMContentLoaded", refreshIcons);
