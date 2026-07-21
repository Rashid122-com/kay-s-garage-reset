/* ==========================================================================
   Kay's Garage Reset — Vanilla JavaScript Logic
   Includes: Header Navbar, Mobile Drawer, Scroll Reveals, Before/After Slider,
   Gallery Filter & Lightbox, FAQ Accordion, Contact Form Validation, Image Safety.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* --------------------------------------------------------------------------
     1. Sticky Navigation & Header Scroll State
     -------------------------------------------------------------------------- */
  const header = document.getElementById('header');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  function handleHeaderScroll() {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Active link update based on scroll position
    let currentSection = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120;
      const sectionHeight = section.offsetHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        currentSection = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSection}`) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', handleHeaderScroll);

  /* --------------------------------------------------------------------------
     2. Mobile Overlay Navigation Drawer
     -------------------------------------------------------------------------- */
  const mobileToggleBtn = document.getElementById('mobile-toggle-btn');
  const drawerCloseBtn = document.getElementById('drawer-close-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const drawerLinks = document.querySelectorAll('.drawer-link');

  function openDrawer() {
    mobileDrawer.classList.add('open');
    drawerBackdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    mobileDrawer.classList.remove('open');
    drawerBackdrop.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (mobileToggleBtn) mobileToggleBtn.addEventListener('click', openDrawer);
  if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeDrawer);
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawer);

  drawerLinks.forEach(link => {
    link.addEventListener('click', closeDrawer);
  });

  /* --------------------------------------------------------------------------
     3. Scroll Reveal Animations (IntersectionObserver)
     -------------------------------------------------------------------------- */
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  /* --------------------------------------------------------------------------
     4. Interactive Before & After Drag Slider
     -------------------------------------------------------------------------- */
  const baContainer = document.getElementById('ba-slider');
  const baBeforeLayer = document.getElementById('ba-before-layer');
  const baHandle = document.getElementById('ba-handle');
  const baRangeInput = document.getElementById('ba-range-input');

  function updateBeforeAfter(percent) {
    // Clamp percentage between 0 and 100
    const clamped = Math.max(0, Math.min(100, percent));
    if (baBeforeLayer) baBeforeLayer.style.width = `${clamped}%`;
    if (baHandle) baHandle.style.left = `${clamped}%`;
  }

  if (baRangeInput) {
    baRangeInput.addEventListener('input', (e) => {
      updateBeforeAfter(e.target.value);
    });
  }

  if (baContainer) {
    let isDragging = false;

    function handleMove(clientX) {
      const rect = baContainer.getBoundingClientRect();
      const x = clientX - rect.left;
      const percentage = (x / rect.width) * 100;
      updateBeforeAfter(percentage);
      if (baRangeInput) baRangeInput.value = percentage;
    }

    baContainer.addEventListener('mousedown', (e) => {
      isDragging = true;
      handleMove(e.clientX);
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      handleMove(e.clientX);
    });

    window.addEventListener('mouseup', () => {
      isDragging = false;
    });

    // Touch Support for Mobile
    baContainer.addEventListener('touchstart', (e) => {
      isDragging = true;
      if (e.touches[0]) handleMove(e.touches[0].clientX);
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (!isDragging) return;
      if (e.touches[0]) handleMove(e.touches[0].clientX);
    }, { passive: true });

    window.addEventListener('touchend', () => {
      isDragging = false;
    });
  }

  /* --------------------------------------------------------------------------
     5. Gallery Category Filtering & Lightbox Modal
     -------------------------------------------------------------------------- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let currentGalleryIndex = 0;
  let visibleGalleryItems = Array.from(galleryItems);

  // Category Filtering
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      visibleGalleryItems = [];
      galleryItems.forEach(item => {
        const itemCategory = item.getAttribute('data-category');
        if (filterValue === 'all' || itemCategory === filterValue) {
          item.classList.remove('hidden');
          visibleGalleryItems.push(item);
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });

  // Lightbox Modal Handlers
  function openLightbox(index) {
    if (visibleGalleryItems.length === 0) return;
    currentGalleryIndex = index;
    const targetItem = visibleGalleryItems[currentGalleryIndex];
    const imgSrc = targetItem.getAttribute('data-src') || targetItem.querySelector('img').src;
    const captionText = targetItem.getAttribute('data-caption') || targetItem.querySelector('h4')?.textContent || '';

    lightboxImg.src = imgSrc;
    lightboxImg.alt = captionText;
    lightboxCaption.textContent = captionText;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function prevLightboxImage() {
    if (visibleGalleryItems.length === 0) return;
    currentGalleryIndex = (currentGalleryIndex - 1 + visibleGalleryItems.length) % visibleGalleryItems.length;
    openLightbox(currentGalleryIndex);
  }

  function nextLightboxImage() {
    if (visibleGalleryItems.length === 0) return;
    currentGalleryIndex = (currentGalleryIndex + 1) % visibleGalleryItems.length;
    openLightbox(currentGalleryIndex);
  }

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const indexInVisible = visibleGalleryItems.indexOf(item);
      if (indexInVisible !== -1) {
        openLightbox(indexInVisible);
      }
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', prevLightboxImage);
  if (lightboxNext) lightboxNext.addEventListener('click', nextLightboxImage);

  // Close lightbox on backdrop click
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // Keyboard navigation for lightbox
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') prevLightboxImage();
    if (e.key === 'ArrowRight') nextLightboxImage();
  });

  /* --------------------------------------------------------------------------
     6. FAQ Accordion Logic
     -------------------------------------------------------------------------- */
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const trigger = item.querySelector('.faq-trigger');
    const content = item.querySelector('.faq-content');

    if (trigger && content) {
      trigger.addEventListener('click', () => {
        const isActive = item.classList.contains('active');

        // Close other accordion items
        faqItems.forEach(otherItem => {
          if (otherItem !== item) {
            otherItem.classList.remove('active');
            const otherTrigger = otherItem.querySelector('.faq-trigger');
            const otherContent = otherItem.querySelector('.faq-content');
            if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
            if (otherContent) otherContent.style.maxHeight = '0px';
          }
        });

        // Toggle clicked accordion item
        if (isActive) {
          item.classList.remove('active');
          trigger.setAttribute('aria-expanded', 'false');
          content.style.maxHeight = '0px';
        } else {
          item.classList.add('active');
          trigger.setAttribute('aria-expanded', 'true');
          content.style.maxHeight = content.scrollHeight + 'px';
        }
      });
    }
  });

  /* --------------------------------------------------------------------------
     7. Contact Form Validation & Submission
     -------------------------------------------------------------------------- */
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  const nameInput = document.getElementById('full-name');
  const phoneInput = document.getElementById('phone');
  const emailInput = document.getElementById('email');

  const groupName = document.getElementById('group-name');
  const groupPhone = document.getElementById('group-phone');
  const groupEmail = document.getElementById('group-email');

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function validatePhone(phone) {
    return /^[\d\s()+-]{7,20}$/.test(phone.trim());
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      // Validate Name
      if (!nameInput.value.trim()) {
        groupName.classList.add('error');
        isValid = false;
      } else {
        groupName.classList.remove('error');
      }

      // Validate Phone
      if (!validatePhone(phoneInput.value)) {
        groupPhone.classList.add('error');
        isValid = false;
      } else {
        groupPhone.classList.remove('error');
      }

      // Validate Email
      if (!validateEmail(emailInput.value)) {
        groupEmail.classList.add('error');
        isValid = false;
      } else {
        groupEmail.classList.remove('error');
      }

      // Successful Validation Action
      if (isValid) {
        if (formStatus) {
          formStatus.className = 'form-status success';
          formStatus.textContent = "Thank you! Your estimate request has been submitted. We will contact you within 2 business hours.";
        }
        contactForm.reset();

        setTimeout(() => {
          if (formStatus) formStatus.style.display = 'none';
        }, 8000);
      }
    });
  }

  /* --------------------------------------------------------------------------
     8. Image Fallback Safety Handler
     -------------------------------------------------------------------------- */
  const images = document.querySelectorAll('img');
  const fallbackUrl = 'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1200&q=80';

  images.forEach(img => {
    img.addEventListener('error', () => {
      if (img.src !== fallbackUrl) {
        img.src = fallbackUrl;
      }
    });
  });

});
