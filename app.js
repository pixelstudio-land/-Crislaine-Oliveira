(() => {
  'use strict';

  /**
   * Canal único oficial de conversão (Crislaine Oliveira — Colombo/PR)
   * Telefone visível no briefing: (41) 99711-5596 -> E.164: 5541997115596
   */
  const WHATSAPP_NUMBER = '5541997115596';
  const DEFAULT_MESSAGE = 'Olá Crislaine! Vim pelo site e gostaria de agendar um horário.';

  function buildWhatsAppUrl(text = DEFAULT_MESSAGE) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  }

  /**
   * Disparo preparado para Meta Pixel (Lead / Contact) e Google Tag Manager (dataLayer)
   */
  function trackConversionEvent(source, eventName = 'Lead') {
    const payload = {
      event: 'whatsapp_lead',
      conversion_type: eventName,
      cta_source: source,
      specialist: 'Crislaine Oliveira'
    };

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(payload);

    if (typeof window.fbq === 'function') {
      window.fbq('track', 'Lead', { content_name: source });
      window.fbq('track', 'Contact', { content_name: source });
    }

    if (typeof window.gtag === 'function') {
      window.gtag('event', 'generate_lead', {
        event_category: 'WhatsApp',
        event_label: source
      });
    }

    document.dispatchEvent(new CustomEvent('crislaine:whatsapp_click', { detail: payload }));
  }

  function initWhatsAppTracking() {
    document.querySelectorAll('[data-wa-cta]').forEach((link) => {
      const source = link.getAttribute('data-wa-cta') || 'unknown';
      if (!link.getAttribute('href') || link.getAttribute('href') === '#') {
        link.setAttribute('href', buildWhatsAppUrl());
      }
      link.addEventListener('click', () => {
        trackConversionEvent(source, link.getAttribute('data-track-event') || 'Lead');
      });
    });
  }

  function initScrollReveal() {
    const cards = Array.from(document.querySelectorAll('.curl-card'));
    if (!cards.length || !('IntersectionObserver' in window)) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    cards.forEach((card) => card.classList.add('reveal-pending'));

    const observer = new IntersectionObserver(
      (entries) => {
        let batch = 0;
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const card = entry.target;
          card.style.transitionDelay = `${Math.min(batch * 60, 240)}ms`;
          card.classList.remove('reveal-pending');
          observer.unobserve(card);
          batch += 1;
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );

    cards.forEach((card) => observer.observe(card));
  }

  function initFloatingButton() {
    const floatBtn = document.getElementById('floating-whatsapp');
    const heroSection = document.getElementById('hero');
    const closingBanner = document.getElementById('encerramento');

    if (!floatBtn || !heroSection || !closingBanner || !('IntersectionObserver' in window)) return;

    let heroInView = true;
    let closingInView = false;

    const syncVisibility = () => {
      floatBtn.classList.toggle('is-visible', !heroInView && !closingInView);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === heroSection) heroInView = entry.isIntersecting;
          if (entry.target === closingBanner) closingInView = entry.isIntersecting;
        });
        syncVisibility();
      },
      { threshold: 0.12 }
    );

    observer.observe(heroSection);
    observer.observe(closingBanner);
  }

  function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightbox-img');
    const lbCat = document.getElementById('lightbox-cat');
    const lbTitle = document.getElementById('lightbox-title');
    const lbDesc = document.getElementById('lightbox-desc');
    const lbWa = document.getElementById('lightbox-wa');

    if (!lightbox || !lbImg || !lbCat || !lbTitle || !lbDesc || !lbWa) return;

    let lastTrigger = null;

    function openLightbox(trigger) {
      lastTrigger = trigger;
      const src = trigger.getAttribute('data-lightbox-img');
      const cat = trigger.getAttribute('data-lightbox-cat') || '';
      const title = trigger.getAttribute('data-lightbox-title') || '';
      const desc = trigger.getAttribute('data-lightbox-desc') || '';
      const customWaText = trigger.getAttribute('data-lightbox-wa-text');
      const innerImg = trigger.querySelector('img');

      lbImg.src = src;
      lbImg.alt = innerImg ? innerImg.alt : title;
      lbCat.textContent = cat;
      lbTitle.textContent = title;
      lbDesc.textContent = desc;
      lbWa.setAttribute(
        'href',
        buildWhatsAppUrl(
          customWaText || `Olá Crislaine! Vi o resultado "${title}" no seu site e gostaria de agendar um horário.`
        )
      );

      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      const closeBtn = lightbox.querySelector('.lightbox-close');
      if (closeBtn) closeBtn.focus();
    }

    function closeLightbox() {
      if (lightbox.hidden) return;
      lightbox.hidden = true;
      lbImg.src = '';
      document.body.style.overflow = '';
      if (lastTrigger) lastTrigger.focus();
    }

    document.querySelectorAll('[data-lightbox-img]').forEach((trigger) => {
      trigger.addEventListener('click', () => openLightbox(trigger));
    });

    lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !lightbox.hidden) {
        closeLightbox();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initWhatsAppTracking();
    initScrollReveal();
    initFloatingButton();
    initLightbox();
  });
})();
