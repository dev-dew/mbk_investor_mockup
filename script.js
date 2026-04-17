const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");
const siteHeader = document.querySelector(".site-header");
const mobileNavPanel = document.querySelector(".mobile-nav-panel");
const mobileSiteNav = document.querySelector(".mobile-site-nav");
const form = document.querySelector(".lead-form");
const galleryTabs = [...document.querySelectorAll(".gallery-tab")];
const galleryItems = [...document.querySelectorAll(".gallery-item")];
const lightbox = document.querySelector(".lightbox");
const lightboxImage = document.querySelector(".lightbox__image");
const lightboxCaption = document.querySelector(".lightbox__caption");
const lightboxClose = document.querySelector(".lightbox__close");
const lightboxBackdrop = document.querySelector(".lightbox__backdrop");
const lightboxPrev = document.querySelector(".lightbox__nav--prev");
const lightboxNext = document.querySelector(".lightbox__nav--next");
const standaloneLightboxTriggers = [...document.querySelectorAll(".js-lightbox-trigger")];
let activeGalleryCategory = "exterior";
let activeGalleryItems = [];
let activeLightboxIndex = 0;

if (navToggle && mobileNavPanel) {
  navToggle.addEventListener("click", () => {
    const expanded = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!expanded));
    mobileNavPanel.classList.toggle("is-open");
  });

  mobileSiteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navToggle.setAttribute("aria-expanded", "false");
      mobileNavPanel.classList.remove("is-open");
    });
  });
}

if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const submitButton = form.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;

    submitButton.textContent = "Registered";
    submitButton.disabled = true;

    setTimeout(() => {
      submitButton.textContent = originalText;
      submitButton.disabled = false;
      form.reset();
    }, 1500);
  });
}

const applyGalleryFilter = (category) => {
  activeGalleryCategory = category;

  galleryTabs.forEach((tab) => {
    const isActive = tab.dataset.galleryFilter === category;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });

  galleryItems.forEach((item) => {
    const shouldShow = item.dataset.galleryCategory === category;
    item.classList.toggle("is-hidden", !shouldShow);
  });

  activeGalleryItems = galleryItems.filter(
    (item) => item.dataset.galleryCategory === category
  );
};

const openLightbox = (index) => {
  if (!lightbox || !activeGalleryItems.length) {
    return;
  }

  activeLightboxIndex = index;
  const currentItem = activeGalleryItems[activeLightboxIndex];
  const img = currentItem.querySelector("img");

  lightboxImage.src = currentItem.dataset.lightboxSrc;
  lightboxImage.alt = img ? img.alt : "";
  lightboxCaption.textContent = currentItem.dataset.lightboxTitle || "";
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
};

const openStandaloneLightbox = (src, title, alt) => {
  if (!lightbox || !lightboxImage) {
    return;
  }

  activeGalleryItems = [];
  lightboxImage.src = src;
  lightboxImage.alt = alt || "";
  lightboxCaption.textContent = title || "";
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
};

const closeLightbox = () => {
  if (!lightbox) {
    return;
  }

  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
};

const stepLightbox = (direction) => {
  if (!activeGalleryItems.length) {
    return;
  }

  activeLightboxIndex =
    (activeLightboxIndex + direction + activeGalleryItems.length) %
    activeGalleryItems.length;
  openLightbox(activeLightboxIndex);
};

if (galleryTabs.length && galleryItems.length) {
  galleryTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      applyGalleryFilter(tab.dataset.galleryFilter);
    });
  });

  applyGalleryFilter(activeGalleryCategory);

  galleryItems.forEach((item) => {
    item.addEventListener("click", () => {
      if (item.classList.contains("is-hidden")) {
        return;
      }

      const currentCategoryItems = galleryItems.filter(
        (galleryItem) => galleryItem.dataset.galleryCategory === activeGalleryCategory
      );
      activeGalleryItems = currentCategoryItems;
      openLightbox(currentCategoryItems.indexOf(item));
    });
  });
}

if (lightbox && lightboxClose && lightboxBackdrop && lightboxPrev && lightboxNext) {
  lightboxClose.addEventListener("click", closeLightbox);
  lightboxBackdrop.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", () => stepLightbox(-1));
  lightboxNext.addEventListener("click", () => stepLightbox(1));

  document.addEventListener("keydown", (event) => {
    if (!lightbox.classList.contains("is-open")) {
      return;
    }

    if (event.key === "Escape") {
      closeLightbox();
    }

    if (event.key === "ArrowLeft") {
      stepLightbox(-1);
    }

    if (event.key === "ArrowRight") {
      stepLightbox(1);
    }
  });
}

if (standaloneLightboxTriggers.length) {
  standaloneLightboxTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      openStandaloneLightbox(
        trigger.dataset.lightboxSrc,
        trigger.dataset.lightboxTitle,
        trigger.dataset.lightboxAlt
      );
    });
  });
}

const syncHeaderScrollState = () => {
  if (!siteHeader) {
    return;
  }

  siteHeader.classList.toggle("is-scrolled", window.scrollY > 12);
};

syncHeaderScrollState();
window.addEventListener("scroll", syncHeaderScrollState, { passive: true });

// Gallery pagination: show N items per page for each bootstrap tab-pane in #galleryTabContent
(function galleryPagination() {
  const ITEMS_PER_PAGE = 8;
  const tabPanes = Array.from(document.querySelectorAll('#galleryTabContent .tab-pane'));

  function setupPane(pane) {
    const items = Array.from(pane.querySelectorAll('a[data-fancybox]'));
    if (!items.length) return;

    const totalPages = Math.max(1, Math.ceil(items.length / ITEMS_PER_PAGE));

    // create pager area
    let pager = pane.querySelector('.gallery-pagination');
    if (!pager) {
      pager = document.createElement('div');
      pager.className = 'gallery-pagination';
      pane.appendChild(pager);
    }

    function render(page) {
      const start = (page - 1) * ITEMS_PER_PAGE;
      const end = page * ITEMS_PER_PAGE;
      items.forEach((it, i) => {
        it.style.display = i >= start && i < end ? '' : 'none';
        // also ensure parent image element shows/hides cleanly
        const img = it.querySelector('img');
        if (img) img.style.display = i >= start && i < end ? '' : 'none';
      });

      // build pager controls
      pager.innerHTML = '';
      if (totalPages <= 1) return;

      const prev = document.createElement('button');
      prev.className = 'pg-btn pg-prev';
      prev.textContent = 'Prev';
      prev.disabled = page === 1;
      prev.addEventListener('click', () => render(page - 1));
      pager.appendChild(prev);

      for (let p = 1; p <= totalPages; p++) {
        const btn = document.createElement('button');
        btn.className = 'pg-btn pg-number' + (p === page ? ' active' : '');
        btn.textContent = String(p);
        btn.addEventListener('click', () => render(p));
        pager.appendChild(btn);
      }

      const next = document.createElement('button');
      next.className = 'pg-btn pg-next';
      next.textContent = 'Next';
      next.disabled = page === totalPages;
      next.addEventListener('click', () => render(page + 1));
      pager.appendChild(next);
    }

    // initial render
    render(1);
  }

  // initialize all panes
  tabPanes.forEach(setupPane);

  // when user switches tab, ensure pager exists and shows first page
  if (window.jQuery) {
    window.jQuery('#galleryTab a').on('shown.bs.tab', function (e) {
      const href = e.target.getAttribute('href');
      const pane = document.querySelector(href);
      if (pane) setupPane(pane);
    });
  } else {
    // fallback: listen for clicks on tab links
    document.querySelectorAll('#galleryTab a').forEach(a => {
      a.addEventListener('click', () => {
        const href = a.getAttribute('href');
        const pane = document.querySelector(href);
        if (pane) setupPane(pane);
      });
    });
  }
})();
