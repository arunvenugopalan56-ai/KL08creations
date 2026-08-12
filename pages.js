/**
 * KL 08 CREATIONS — INNER PAGES ENGINE
 * Handles: work.html, services.html, about.html, contact.html
 *
 * Systems:
 *  1. Device detection
 *  2. Page transition overlay
 *  3. Header scroll behaviour
 *  4. Mobile navigation
 *  5. Active nav link
 *  6. Page hero reveal (kinetic words + image)
 *  7. IntersectionObserver — section reveals
 *  8. Scroll parallax (requestAnimationFrame)
 *  9. Work page — 3D tilt + glare (desktop)
 * 10. About page — process steps reveal
 * 11. Scroll velocity kinetic skew
 * 12. Custom cursor system
 * 13. Phone digit-by-digit reveal
 * 14. Contact form handler
 * 15. Resize handler
 */

document.addEventListener('DOMContentLoaded', () => {

    // =========================================================================
    // 1. DEVICE DETECTION
    // =========================================================================
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile       = () => window.innerWidth <= 1024;
    const isTouchDevice  = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    const enableMouse    = !isMobile() && !isTouchDevice && !prefersReducedMotion;

    // =========================================================================
    // 2. PAGE TRANSITION OVERLAY
    // =========================================================================
    let overlay = document.getElementById('page-transition-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'page-transition-overlay';
        document.body.appendChild(overlay);
    }

    // On page load: overlay starts covering (slide-in, already in place via CSS transform(0))
    // We remove it to reveal the new page
    overlay.style.transform = 'translateY(0%)';
    overlay.style.transition = 'none';

    // Small timeout to let browser paint first frame, then slide out
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            overlay.style.transition = 'transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)';
            overlay.style.transform  = 'translateY(-105%)';
        });
    });

    // Intercept nav link clicks for cinematic transition
    document.querySelectorAll('a[href]').forEach(link => {
        const href = link.getAttribute('href');
        // Only intercept same-origin .html pages
        if (!href || href.startsWith('mailto:') || href.startsWith('tel:') ||
            href.startsWith('http') || href.startsWith('#') || href.startsWith('javascript')) {
            return;
        }

        link.addEventListener('click', (e) => {
            if (e.ctrlKey || e.metaKey || e.shiftKey) return;
            e.preventDefault();

            // Slide overlay IN (cover)
            overlay.style.transition = 'transform 0.55s cubic-bezier(0.76, 0, 0.24, 1)';
            overlay.style.transform  = 'translateY(0%)';

            setTimeout(() => {
                window.location.href = href;
            }, 580);
        });
    });

    // =========================================================================
    // 3. HEADER SCROLL BEHAVIOUR
    // =========================================================================
    const header = document.getElementById('site-header');

    function handleHeaderScroll() {
        if (!header) return;
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }

    window.addEventListener('scroll', handleHeaderScroll, { passive: true });
    handleHeaderScroll();

    // =========================================================================
    // 4. MOBILE NAVIGATION
    // =========================================================================
    const menuToggle    = document.getElementById('menu-toggle');
    const menuClose     = document.getElementById('menu-close');
    const mobileOverlay = document.getElementById('mobile-overlay');
    const mobileLinks   = document.querySelectorAll('.mobile-link, .mobile-cta');

    function openMobileMenu() {
        if (!mobileOverlay) return;
        mobileOverlay.classList.add('active');
        mobileOverlay.setAttribute('aria-hidden', 'false');
        if (menuToggle) menuToggle.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    }

    function closeMobileMenu() {
        if (!mobileOverlay) return;
        mobileOverlay.classList.remove('active');
        mobileOverlay.setAttribute('aria-hidden', 'true');
        if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }

    if (menuToggle) menuToggle.addEventListener('click', openMobileMenu);
    if (menuClose)  menuClose.addEventListener('click', closeMobileMenu);

    mobileLinks.forEach(link => {
        // Don't intercept mail/tel from mobile nav
        link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && mobileOverlay && mobileOverlay.classList.contains('active')) {
            closeMobileMenu();
        }
    });

    // =========================================================================
    // 5. ACTIVE NAV LINK
    // =========================================================================
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link, .mobile-link').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage) {
            link.classList.add('active');
        }
    });

    // =========================================================================
    // 6. PAGE HERO KINETIC WORD REVEAL + IMAGE REVEAL
    // =========================================================================
    // Inject --word-idx on all kinetic words
    document.querySelectorAll('.hero-word-inner').forEach((word, i) => {
        if (!word.style.getPropertyValue('--word-idx')) {
            word.style.setProperty('--word-idx', i);
        }
    });

    document.querySelectorAll('.kinetic-word').forEach((word, i) => {
        if (!word.style.getPropertyValue('--word-idx')) {
            word.style.setProperty('--word-idx', i);
        }
    });

    document.querySelectorAll('.reveal-up').forEach((el, i) => {
        if (!el.style.getPropertyValue('--reveal-idx')) {
            el.style.setProperty('--reveal-idx', i);
        }
    });

    // Trigger hero reveal after overlay slides out
    const HERO_DELAY = prefersReducedMotion ? 50 : 700;

    setTimeout(() => {
        document.body.classList.add('page-ready');

        // Image reveal
        const heroBgImg = document.querySelector('.page-hero-bg-image');
        if (heroBgImg) {
            heroBgImg.classList.add('is-visible');
        }
    }, HERO_DELAY);

    // =========================================================================
    // 7. INTERSECTION OBSERVER — SECTION REVEALS
    // =========================================================================
    const revealedSet = new Set();

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !revealedSet.has(entry.target)) {
                revealedSet.add(entry.target);
                entry.target.classList.add('is-visible');

                // Light sweep for work sections
                if (!prefersReducedMotion) {
                    const sweep = entry.target.querySelector('.work-light-sweep');
                    if (sweep) {
                        setTimeout(() => sweep.classList.add('sweep-active'), 600);
                    }
                }

                // Footer phone reveal
                if (entry.target.classList.contains('page-footer')) {
                    if (!prefersReducedMotion) {
                        triggerPageFooterPhoneReveal();
                    } else {
                        const phoneEl = document.getElementById('page-footer-phone');
                        if (phoneEl) buildPhoneDigits(phoneEl);
                    }
                }

                // About philosophy — trigger hero words there
                if (entry.target.classList.contains('about-philosophy')) {
                    entry.target.querySelectorAll('.hero-word-inner').forEach((w, i) => {
                        w.style.setProperty('--word-idx', i);
                    });
                    // Force page-ready state for philosophy words
                    setTimeout(() => {
                        entry.target.querySelectorAll('.hero-word-inner').forEach(w => {
                            w.style.opacity = '1';
                            w.style.transform = 'translateY(0)';
                        });
                    }, 200);
                }

                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.18,
        rootMargin: '0px 0px -4% 0px'
    });

    const revealTargets = document.querySelectorAll(
        '.work-section, .service-section, .about-section, .about-philosophy, ' +
        '.about-location-wrap, .contact-info-section, .contact-form-section, ' +
        '.services-intro, .page-footer'
    );

    revealTargets.forEach(el => revealObserver.observe(el));

    // About section label/title/body reveal (children with reveal-up)
    const aboutSections = document.querySelectorAll('.about-section');
    aboutSections.forEach(section => {
        const items = section.querySelectorAll('.about-section-label, .about-section-title, .about-section-body');
        items.forEach((item, i) => {
            item.classList.add('reveal-up');
            item.style.setProperty('--reveal-idx', i);
        });
    });

    // =========================================================================
    // 8. SCROLL PARALLAX — requestAnimationFrame
    // =========================================================================
    function updateParallax() {
        document.querySelectorAll('.parallax-img').forEach(img => {
            const wrap = img.closest('.parallax-wrap') || img.parentElement;
            if (!wrap) return;
            const rect    = wrap.getBoundingClientRect();
            const viewH   = window.innerHeight;
            const progress = (viewH - rect.top) / (viewH + rect.height);
            const clamped  = Math.max(0, Math.min(1, progress));
            const offset   = (clamped - 0.5) * 80;

            // Don't fight hero image reveal transition
            if (img.classList.contains('page-hero-bg-image') &&
                !img.classList.contains('is-visible')) {
                return;
            }

            img.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0) scale(1.15)`;
        });

        // About location parallax
        const locImg = document.querySelector('.about-location-img');
        if (locImg) {
            const wrap  = locImg.closest('.about-location-wrap');
            if (wrap) {
                const rect    = wrap.getBoundingClientRect();
                const viewH   = window.innerHeight;
                const progress = (viewH - rect.top) / (viewH + rect.height);
                const clamped  = Math.max(0, Math.min(1, progress));
                const offset   = (clamped - 0.5) * 100;
                locImg.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0) scale(1.15)`;
            }
        }

        requestAnimationFrame(updateParallax);
    }

    requestAnimationFrame(updateParallax);

    // =========================================================================
    // 9. WORK PAGE — 3D TILT + GLARE (desktop only)
    // =========================================================================
    if (enableMouse) {
        const workSections = document.querySelectorAll('.work-section');
        const workStates   = new Map();

        workSections.forEach(section => {
            workStates.set(section.id, {
                section,
                tiltContainer: section.querySelector('.work-tilt-container'),
                glare:         section.querySelector('.work-glare'),
                title:         section.querySelector('.work-title'),
                tiltX: 0, tiltY: 0,
                targetTiltX: 0, targetTiltY: 0,
                isHovered: false
            });

            section.addEventListener('mouseenter', () => {
                const state = workStates.get(section.id);
                state.isHovered = true;
                section.classList.add('is-hovered');
            });

            section.addEventListener('mousemove', e => {
                const state  = workStates.get(section.id);
                const rect   = section.getBoundingClientRect();
                const cx     = rect.left + rect.width  / 2;
                const cy     = rect.top  + rect.height / 2;
                const normX  = (e.clientX - cx) / (rect.width  / 2);
                const normY  = (e.clientY - cy) / (rect.height / 2);

                state.targetTiltY =  normX * 4;
                state.targetTiltX = -normY * 4;

                // Glare
                if (state.glare) {
                    const gx = ((e.clientX - rect.left) / rect.width)  * 100;
                    const gy = ((e.clientY - rect.top)  / rect.height) * 100;
                    state.glare.style.background = `radial-gradient(
                        circle at ${gx}% ${gy}%,
                        rgba(255,255,255,0.12),
                        transparent 40%
                    )`;
                }
            });

            section.addEventListener('mouseleave', () => {
                const state = workStates.get(section.id);
                state.isHovered   = false;
                state.targetTiltX = 0;
                state.targetTiltY = 0;
                section.classList.remove('is-hovered');
            });
        });

        function animateWorkTilt() {
            workStates.forEach(state => {
                state.tiltX += (state.targetTiltX - state.tiltX) * 0.08;
                state.tiltY += (state.targetTiltY - state.tiltY) * 0.08;

                if (state.tiltContainer) {
                    state.tiltContainer.style.transform =
                        `rotateX(${state.tiltX.toFixed(3)}deg) rotateY(${state.tiltY.toFixed(3)}deg)`;
                }
            });

            requestAnimationFrame(animateWorkTilt);
        }

        requestAnimationFrame(animateWorkTilt);
    }

    // =========================================================================
    // 10. ABOUT PAGE — PROCESS STEPS REVEAL
    // =========================================================================
    const processSteps = document.querySelectorAll('.process-step');
    const processConnectors = document.querySelectorAll('.process-connector');

    processSteps.forEach((step, i) => {
        if (!step.style.getPropertyValue('--step-idx')) {
            step.style.setProperty('--step-idx', i);
        }
    });

    processConnectors.forEach((conn, i) => {
        if (!conn.style.getPropertyValue('--step-idx')) {
            conn.style.setProperty('--step-idx', i);
        }
    });

    const stepObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                stepObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    processSteps.forEach(step => stepObserver.observe(step));
    processConnectors.forEach(conn => stepObserver.observe(conn));

    // =========================================================================
    // 11. SCROLL VELOCITY — KINETIC SKEW
    // =========================================================================
    let lastScrollY_kinetic = window.scrollY;
    let velocity            = 0;
    let smoothVel           = 0;

    window.addEventListener('scroll', () => {
        velocity = window.scrollY - lastScrollY_kinetic;
        lastScrollY_kinetic = window.scrollY;
    }, { passive: true });

    function updateKinetic() {
        smoothVel += (velocity - smoothVel) * 0.2;
        velocity  *= 0.85;

        const skew = Math.max(-1.8, Math.min(1.8, smoothVel * 0.06));

        document.querySelectorAll('.kinetic-title-scroll').forEach(el => {
            if (Math.abs(smoothVel) > 0.5) {
                el.style.transform = `skewY(${skew.toFixed(3)}deg)`;
            } else {
                el.style.transform = '';
            }
        });

        requestAnimationFrame(updateKinetic);
    }

    requestAnimationFrame(updateKinetic);

    // =========================================================================
    // 12. CUSTOM CURSOR SYSTEM
    // =========================================================================
    const cursorEl        = document.getElementById('custom-cursor');
    const cursorDot       = cursorEl?.querySelector('.cursor-dot');
    const cursorRing      = cursorEl?.querySelector('.cursor-ring');
    const cursorLabel     = cursorEl?.querySelector('.cursor-label');
    const cursorLabelText = cursorEl?.querySelector('.cursor-label-text');
    const cursorLabelArrow= cursorEl?.querySelector('.cursor-label-arrow');
    const trailDots       = cursorEl?.querySelectorAll('.cursor-trail') || [];

    if (enableMouse && cursorEl) {
        let curX = -200, curY = -200;
        let rawX =   0,  rawY =   0;

        const TRAIL_COUNT   = trailDots.length;
        const TRAIL_HISTORY = [];
        const TRAIL_LAGS    = [0.06, 0.045, 0.03];

        for (let i = 0; i < TRAIL_COUNT; i++) {
            TRAIL_HISTORY.push({ x: -200, y: -200 });
        }

        document.addEventListener('mousemove', e => {
            rawX = e.clientX;
            rawY = e.clientY;
        }, { passive: true });

        document.addEventListener('mouseleave', () => cursorEl.classList.add('is-hidden'));
        document.addEventListener('mouseenter', () => cursorEl.classList.remove('is-hidden'));

        // Zone detection
        document.addEventListener('mousemove', e => {
            let inside = false;
            document.querySelectorAll('.cinematic-zone-inner').forEach(zone => {
                const r = zone.getBoundingClientRect();
                if (e.clientX >= r.left && e.clientX <= r.right &&
                    e.clientY >= r.top  && e.clientY <= r.bottom) {
                    inside = true;
                }
            });
            cursorEl.classList.toggle('is-hidden', !inside);
        }, { passive: true });

        // State machine
        const STATE_CLASSES = ['state-view', 'state-open', 'state-link'];

        function setCursorState(state) {
            STATE_CLASSES.forEach(c => cursorEl.classList.remove(c));
            if (state) cursorEl.classList.add(state);

            if (cursorLabelText && cursorLabelArrow) {
                switch (state) {
                    case 'state-view':
                        cursorLabelText.textContent  = 'VIEW';
                        cursorLabelArrow.textContent = '→';
                        cursorLabelText.style.display = '';
                        break;
                    case 'state-open':
                        cursorLabelText.textContent  = 'OPEN';
                        cursorLabelArrow.textContent = '→';
                        cursorLabelText.style.display = '';
                        break;
                    case 'state-link':
                        cursorLabelArrow.textContent = '→';
                        cursorLabelText.style.display = 'none';
                        break;
                    default:
                        cursorLabelText.textContent  = '';
                        cursorLabelArrow.textContent = '';
                        cursorLabelText.style.display = '';
                }
            }
        }

        document.querySelectorAll('.work-section, .service-section').forEach(sec => {
            sec.addEventListener('mouseenter', () => setCursorState('state-view'));
            sec.addEventListener('mouseleave', () => setCursorState(null));
        });

        document.querySelectorAll('.final-cta-button, .form-submit-btn').forEach(el => {
            el.addEventListener('mouseenter', () => setCursorState('state-open'));
            el.addEventListener('mouseleave', () => setCursorState(null));
        });

        document.querySelectorAll('.work-link, .service-link, .nav-link').forEach(el => {
            el.addEventListener('mouseenter', () => setCursorState('state-link'));
            el.addEventListener('mouseleave', () => setCursorState(null));
        });

        // Animation loop
        function animateCursor() {
            curX += (rawX - curX) * 0.12;
            curY += (rawY - curY) * 0.12;

            if (cursorDot)  { cursorDot.style.left  = `${curX}px`; cursorDot.style.top  = `${curY}px`; }
            if (cursorRing) { cursorRing.style.left = `${curX}px`; cursorRing.style.top = `${curY}px`; }
            if (cursorLabel){ cursorLabel.style.left = `${curX}px`; cursorLabel.style.top = `${curY}px`; }

            let prevX = curX, prevY = curY;
            trailDots.forEach((dot, i) => {
                const lag = TRAIL_LAGS[i];
                TRAIL_HISTORY[i].x += (prevX - TRAIL_HISTORY[i].x) * lag;
                TRAIL_HISTORY[i].y += (prevY - TRAIL_HISTORY[i].y) * lag;
                dot.style.left = `${TRAIL_HISTORY[i].x}px`;
                dot.style.top  = `${TRAIL_HISTORY[i].y}px`;
                prevX = TRAIL_HISTORY[i].x;
                prevY = TRAIL_HISTORY[i].y;
            });

            requestAnimationFrame(animateCursor);
        }

        requestAnimationFrame(animateCursor);
    }

    // =========================================================================
    // 13. PHONE DIGIT-BY-DIGIT REVEAL (Footer)
    // =========================================================================
    function buildPhoneDigits(el) {
        if (!el || el.classList.contains('digits-built')) return;

        const display = '+91 81139 88796';
        el.innerHTML = '';

        let idx = 0;
        display.split('').forEach(char => {
            const span = document.createElement('span');
            span.classList.add('phone-digit');
            if (char === ' ') {
                span.classList.add('is-space');
                span.textContent = '\u00A0';
            } else {
                span.textContent = char;
            }
            span.style.setProperty('--digit-index', idx);
            el.appendChild(span);
            idx++;
        });

        el.classList.add('digits-built');

        // Mark parent footer so CSS hides .phone-fallback
        const footer = el.closest('.page-footer');
        if (footer) footer.classList.add('digits-built');
    }

    function triggerPageFooterPhoneReveal() {
        const phoneEl = document.getElementById('page-footer-phone');
        if (!phoneEl) return;

        buildPhoneDigits(phoneEl);

        const PHONE_DELAY = 600;
        const CHAR_DELAY  = 60;

        setTimeout(() => {
            // Reveal is triggered by parent .is-visible + .phone-digit CSS
            const digits = phoneEl.querySelectorAll('.phone-digit');
            digits.forEach((digit, i) => {
                const delay = i * CHAR_DELAY + 180;
                setTimeout(() => {
                    digit.classList.add('flashing');
                    setTimeout(() => digit.classList.remove('flashing'), 500);
                }, delay);
            });
        }, PHONE_DELAY);
    }

    // Pre-build immediately
    if (!prefersReducedMotion) {
        const phoneEl = document.getElementById('page-footer-phone');
        if (phoneEl) buildPhoneDigits(phoneEl);
    }

    // =========================================================================
    // 14. CONTACT FORM HANDLER
    // =========================================================================
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        const submitBtn = document.getElementById('form-submit-btn');

        contactForm.addEventListener('submit', e => {
            e.preventDefault();

            if (submitBtn) {
                const origHTML   = submitBtn.innerHTML;
                submitBtn.innerHTML = '<span>SENT</span><span class="cta-arrow">&#10003;</span>';
                submitBtn.style.opacity = '0.7';
                submitBtn.disabled = true;

                setTimeout(() => {
                    submitBtn.innerHTML = origHTML;
                    submitBtn.style.opacity = '';
                    submitBtn.disabled = false;
                    contactForm.reset();

                    // Reset select to placeholder
                    const sel = contactForm.querySelector('.form-select');
                    if (sel) sel.selectedIndex = 0;
                }, 3200);
            }
        });

        // Select color update
        const projectSelect = contactForm.querySelector('.form-select');
        if (projectSelect) {
            projectSelect.addEventListener('change', () => {
                projectSelect.classList.toggle('has-value', projectSelect.value !== '');
            });
        }
    }

    // =========================================================================
    // 15. RESIZE HANDLER
    // =========================================================================
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            // Re-check mobile state for cursor
            if (enableMouse !== (!isMobile() && !isTouchDevice && !prefersReducedMotion)) {
                // Device class changed — no dynamic reconfiguration needed
            }
        }, 150);
    }, { passive: true });

});
