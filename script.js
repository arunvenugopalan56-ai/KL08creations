/**
 * KL 08 CREATIONS — CINEMATIC ENGINE v3
 * ─────────────────────────────────────
 * All enhancements apply ONLY to project sections and footer.
 * Header + Hero code is preserved 100% from the original.
 *
 * Features added:
 *  • Word-index CSS variable injection (stagger delays)
 *  • Premium custom cursor: dot · ring · label · trail (3 dots)
 *  • Cursor inertia (lerp 0.12)
 *  • Cursor states: default / state-view / state-open / state-link
 *  • Cursor hide/show based on cinematic-zone hover
 *  • Glare position tracking via --glare-x / --glare-y
 *  • is-hovered class on project sections
 *  • Scroll velocity tracking → kinetic title skew + image stretch
 *  • Cinematic section opening: Phase 1 dark → Phase 2 image reveal
 *  • Section light sweep (fires once per section)
 *  • Parallax waits for cinematic reveal to complete
 *  • Phone number digit-by-digit reveal with brightness flash
 *  • Footer opening sequence stagger
 *  • All original parallax, tilt, IntersectionObserver code intact
 */

document.addEventListener('DOMContentLoaded', () => {

    // =========================================================================
    // 1. DOM REFERENCES & DEVICE DETECTION
    // =========================================================================
    const header          = document.getElementById('site-header');
    const menuToggle      = document.getElementById('menu-toggle');
    const menuClose       = document.getElementById('menu-close');
    const mobileOverlay   = document.getElementById('mobile-overlay');
    const mobileLinks     = document.querySelectorAll('.mobile-link, .mobile-cta');

    const heroSection     = document.getElementById('hero');
    const heroBgImage     = document.getElementById('hero-bg-image');
    const heroContent     = document.getElementById('hero-content');
    const heroBottomBar   = document.getElementById('hero-bottom-bar');

    const projectSections = document.querySelectorAll('.project-section');
    const indicatorItems  = document.querySelectorAll('.indicator-item');
    const finalFooter     = document.getElementById('footer');

    const cursorEl        = document.getElementById('custom-cursor');
    const cursorDot       = cursorEl ? cursorEl.querySelector('.cursor-dot')    : null;
    const cursorRing      = cursorEl ? cursorEl.querySelector('.cursor-ring')   : null;
    const cursorLabel     = cursorEl ? cursorEl.querySelector('.cursor-label')  : null;
    const cursorLabelText = cursorEl ? cursorEl.querySelector('.cursor-label-text')  : null;
    const cursorLabelArrow= cursorEl ? cursorEl.querySelector('.cursor-label-arrow') : null;
    const trailDots       = cursorEl ? cursorEl.querySelectorAll('.cursor-trail') : [];

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile        = () => window.innerWidth <= 1024;
    const isTouchDevice   = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    const enableMouseEffects = !isMobile() && !isTouchDevice && !prefersReducedMotion;

    // =========================================================================
    // 2. WORD-INDEX CSS VARIABLE INJECTION
    //    Sets --word-index on every .word and .kinetic-line .word
    //    so CSS transition-delay stagger works properly.
    // =========================================================================
    document.querySelectorAll('.kinetic-title .title-mask .word').forEach((word, i) => {
        word.style.setProperty('--word-index', i);
    });
    document.querySelectorAll('.kinetic-line .word').forEach((word, i) => {
        word.style.setProperty('--word-index', i);
    });

    // =========================================================================
    // 3. HEADER SCROLL BEHAVIOR (ORIGINAL — UNTOUCHED)
    // =========================================================================
    function handleScrollHeader() {
        const scrollY = window.scrollY || window.pageYOffset;
        if (scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }

    window.addEventListener('scroll', handleScrollHeader, { passive: true });
    handleScrollHeader();

    // =========================================================================
    // 4. MOBILE NAVIGATION (ORIGINAL — UNTOUCHED)
    // =========================================================================
    function openMobileMenu() {
        mobileOverlay.classList.add('active');
        mobileOverlay.setAttribute('aria-hidden', 'false');
        menuToggle.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    }

    function closeMobileMenu() {
        mobileOverlay.classList.remove('active');
        mobileOverlay.setAttribute('aria-hidden', 'true');
        menuToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }

    if (menuToggle) menuToggle.addEventListener('click', openMobileMenu);
    if (menuClose)  menuClose.addEventListener('click', closeMobileMenu);

    mobileLinks.forEach(link => link.addEventListener('click', closeMobileMenu));

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileOverlay.classList.contains('active')) {
            closeMobileMenu();
        }
    });

    // =========================================================================
    // 5. HERO SCROLL TRANSFORM (ORIGINAL — UNTOUCHED)
    // =========================================================================
    let mouseX = 0, mouseY = 0;
    let targetMouseX = 0, targetMouseY = 0;

    function handleHeroScroll() {
        if (!heroSection) return;

        const scrollY      = window.scrollY || window.pageYOffset;
        const heroHeight   = heroSection.offsetHeight;

        if (scrollY <= heroHeight) {
            const scrollProgress       = scrollY / heroHeight;
            const bgScale              = 1.08 + (scrollProgress * 0.17);
            const contentTranslateY    = scrollProgress * 120;
            const contentOpacity       = Math.max(0, 1 - (scrollProgress * 1.5));
            const bottomBarOpacity     = Math.max(0, 1 - (scrollProgress * 2.2));

            if (heroBgImage) {
                heroBgImage.style.transform = `scale(${bgScale}) translate3d(${mouseX * 0.03}px, ${mouseY * 0.03}px, 0)`;
            }
            if (heroContent) {
                heroContent.style.transform = `translate3d(${-mouseX * 0.02}px, ${contentTranslateY + (-mouseY * 0.02)}px, 0)`;
                heroContent.style.opacity   = contentOpacity;
            }
            if (heroBottomBar) {
                heroBottomBar.style.opacity = bottomBarOpacity;
            }
        }
    }

    window.addEventListener('scroll', handleHeroScroll, { passive: true });

    // =========================================================================
    // 6. HERO MOUSE PARALLAX (ORIGINAL — UNTOUCHED)
    // =========================================================================
    if (enableMouseEffects) {
        window.addEventListener('mousemove', (e) => {
            targetMouseX = (e.clientX - window.innerWidth  / 2);
            targetMouseY = (e.clientY - window.innerHeight / 2);
        }, { passive: true });

        function animateHeroMouseParallax() {
            mouseX += (targetMouseX - mouseX) * 0.05;
            mouseY += (targetMouseY - mouseY) * 0.05;
            handleHeroScroll();
            requestAnimationFrame(animateHeroMouseParallax);
        }

        requestAnimationFrame(animateHeroMouseParallax);
    }

    // =========================================================================
    // 7. PROJECT SECTION STATE INITIALIZATION (ORIGINAL — UNTOUCHED)
    // =========================================================================
    const sectionStates = new Map();
    let activeSectionId = 'sec-01';
    let scrollTicking   = false;
    let rafId           = null;

    projectSections.forEach(section => {
        const bgImage       = section.querySelector('.project-bg-image');
        const bgWrapper     = section.querySelector('.project-bg-wrapper');
        const content       = section.querySelector('.project-content-container');
        const meta          = section.querySelector('.project-meta-wrap');
        const tiltContainer = section.querySelector('.project-tilt-container');
        const glare         = section.querySelector('.project-glare');
        const kineticTitle  = section.querySelector('.kinetic-title');

        if (!enableMouseEffects) section.classList.add('no-tilt');

        sectionStates.set(section.id, {
            section,
            bgImage,
            bgWrapper,
            content,
            meta,
            tiltContainer,
            glare,
            kineticTitle,
            tiltX: 0,
            tiltY: 0,
            targetTiltX: 0,
            targetTiltY: 0,
            mouseDepthX: 0,
            mouseDepthY: 0,
            targetDepthX: 0,
            targetDepthY: 0,
            isHovered: false,
            scrollProgress: 0,
            revealTimestamp: null  // set when is-visible is first applied
        });
    });

    // =========================================================================
    // 8. SCROLL VELOCITY TRACKING
    //    Computes velocity each frame; used to skew kinetic titles & stretch images.
    // =========================================================================
    let lastScrollY       = window.scrollY;
    let currentVelocity   = 0;
    let smoothedVelocity  = 0;

    function updateScrollVelocity() {
        const currentY     = window.scrollY;
        currentVelocity    = currentY - lastScrollY;
        smoothedVelocity  += (currentVelocity - smoothedVelocity) * 0.2;
        lastScrollY        = currentY;
    }

    // =========================================================================
    // 9. PROJECT SCROLL PARALLAX + VELOCITY KINETIC EFFECT
    // =========================================================================
    function updateProjectScrollParallax() {
        updateScrollVelocity();

        const viewportHeight = window.innerHeight;

        // Velocity-driven values — clamped to subtle range
        const velClamp  = Math.max(-25, Math.min(25, smoothedVelocity));
        const velSkewDeg= velClamp * 0.06;   // max ±1.5deg
        const velX      = velClamp * 0.08;   // tiny horizontal drift
        const velY      = velClamp * 0.12;   // tiny vertical drift

        sectionStates.forEach(state => {
            const rect         = state.section.getBoundingClientRect();
            const sectionHeight= state.section.offsetHeight;

            const rawProgress  = (viewportHeight - rect.top) / (viewportHeight + sectionHeight);
            const progress     = Math.max(0, Math.min(1, rawProgress));
            state.scrollProgress = progress;

            // ── Parallax begins AFTER cinematic reveal (is-visible + 1.8s delay)
            // During opening phase, JS does not fight with CSS transition.
            // Once revealed, use scroll-based scale starting from 1.03.
            const isRevealed   = state.section.classList.contains('is-visible');

            // Image parallax
            const parallaxY    = (progress - 0.5) * 80;
            // After reveal: gently oscillate from 1.03 to ~1.07 with scroll
            const scrollScale  = 1.03 + (Math.abs(progress - 0.5) * 0.06);
            // Before reveal: keep at 1.12 so CSS opening transition looks correct
            const entryScale   = 1.12;
            const scale        = isRevealed ? scrollScale : entryScale;

            const tiltX    = state.tiltX;
            const tiltY    = state.tiltY;
            const depthX   = enableMouseEffects ? state.mouseDepthX * 0.05 : 0;
            const depthY   = enableMouseEffects ? state.mouseDepthY * 0.05 : 0;

            if (state.tiltContainer) {
                state.tiltContainer.style.transform =
                    `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
            }

            if (state.bgImage) {
                // Only take over transform AFTER cinematic opening (1.9s) to avoid
                // fighting the CSS reveal transition. During opening JS keeps the
                // image at scale(1.12) so the CSS start state is never disrupted.
                const REVEAL_COOLDOWN = 1900; // ms
                const nowMs = performance.now();
                const sinceReveal = state.revealTimestamp
                    ? nowMs - state.revealTimestamp
                    : 0;

                if (isRevealed && sinceReveal >= REVEAL_COOLDOWN) {
                    // Velocity adds a subtle vertical stretch via scaleY
                    const velStretch = 1 + Math.abs(smoothedVelocity) * 0.0004;
                    state.bgImage.style.transform =
                        `translate3d(${depthX}px, ${parallaxY + depthY}px, 0) scale(${scale}) scaleY(${velStretch})`;
                } else if (!isRevealed) {
                    // Keep CSS initial state intact — do NOT set inline transform
                    state.bgImage.style.transform = '';
                }
                // During cooldown: inline style is already cleared from the
                // "not revealed" branch before reveal, so CSS transition plays freely
            }

            // Content parallax
            const contentY      = (progress - 0.5) * -30;
            const contentDepthX = enableMouseEffects ? state.mouseDepthX * 0.10 : 0;
            const contentDepthY = enableMouseEffects ? state.mouseDepthY * 0.10 : 0;

            if (state.content) {
                state.content.style.transform =
                    `translate3d(${contentDepthX}px, ${contentY + contentDepthY}px, 0)`;
            }

            const metaDepthX = enableMouseEffects ? state.mouseDepthX * 0.15 : 0;
            const metaDepthY = enableMouseEffects ? state.mouseDepthY * 0.15 : 0;

            if (state.meta) {
                state.meta.style.transform =
                    `translate3d(${metaDepthX}px, ${metaDepthY}px, 0)`;
            }

            // ── Kinetic Title Velocity Skew ─────────────────────────────────
            if (state.kineticTitle && !prefersReducedMotion) {
                const absVel = Math.abs(velClamp);
                if (absVel > 0.5) {
                    state.kineticTitle.classList.add('velocity-active');
                    state.kineticTitle.style.setProperty('--vel-x', `${velX}px`);
                    state.kineticTitle.style.setProperty('--vel-y', `${velY}px`);
                    state.kineticTitle.style.setProperty('--vel-skew', `${velSkewDeg}deg`);
                } else {
                    state.kineticTitle.classList.remove('velocity-active');
                }
            }
        });

        scrollTicking = false;
    }

    function onScrollProjects() {
        if (!scrollTicking) {
            scrollTicking = true;
            requestAnimationFrame(updateProjectScrollParallax);
        }
    }

    window.addEventListener('scroll', onScrollProjects, { passive: true });
    updateProjectScrollParallax();

    // =========================================================================
    // 10. 3D TILT, MOUSE DEPTH PARALLAX, GLARE & is-hovered (Desktop only)
    // =========================================================================
    if (enableMouseEffects) {

        function animateProjectMouseEffects() {
            sectionStates.forEach(state => {
                state.tiltX       += (state.targetTiltX    - state.tiltX)       * 0.08;
                state.tiltY       += (state.targetTiltY    - state.tiltY)       * 0.08;
                state.mouseDepthX += (state.targetDepthX   - state.mouseDepthX) * 0.06;
                state.mouseDepthY += (state.targetDepthY   - state.mouseDepthY) * 0.06;
            });

            updateProjectScrollParallax();
            rafId = requestAnimationFrame(animateProjectMouseEffects);
        }

        projectSections.forEach(section => {
            const state = sectionStates.get(section.id);

            section.addEventListener('mouseenter', () => {
                state.isHovered = true;
                section.classList.add('is-hovered');
            });

            section.addEventListener('mousemove', (e) => {
                const rect    = section.getBoundingClientRect();
                const centerX = rect.left + rect.width  / 2;
                const centerY = rect.top  + rect.height / 2;
                const normX   = (e.clientX - centerX) / (rect.width  / 2);
                const normY   = (e.clientY - centerY) / (rect.height / 2);

                state.targetTiltY  =  normX * 4;
                state.targetTiltX  = -normY * 4;
                state.targetDepthX =  normX * 15;
                state.targetDepthY =  normY * 15;

                // ── Glare: update CSS variable position ─────────────────────
                if (state.glare) {
                    const glareX = ((e.clientX - rect.left) / rect.width)  * 100;
                    const glareY = ((e.clientY - rect.top)  / rect.height) * 100;
                    state.glare.style.setProperty('--glare-x', `${glareX}%`);
                    state.glare.style.setProperty('--glare-y', `${glareY}%`);
                    // Re-apply gradient so the CSS var is picked up
                    state.glare.style.background = `radial-gradient(
                        circle at ${glareX}% ${glareY}%,
                        rgba(255,255,255,0.16),
                        transparent 40%
                    )`;
                }
            });

            section.addEventListener('mouseleave', () => {
                state.isHovered    = false;
                state.targetTiltX  = 0;
                state.targetTiltY  = 0;
                state.targetDepthX = 0;
                state.targetDepthY = 0;
                section.classList.remove('is-hovered');
            });
        });

        rafId = requestAnimationFrame(animateProjectMouseEffects);
    }

    // =========================================================================
    // 11. INTERSECTIONOBSERVER — Cinematic Reveal & Section Visibility
    // =========================================================================

    // Track which sections have already been revealed (play once only)
    const revealedSections = new Set();

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !revealedSections.has(entry.target)) {
                revealedSections.add(entry.target);
                entry.target.classList.add('is-visible');

                // Record reveal timestamp so parallax can wait for CSS transition
                const sectionState = sectionStates.get(entry.target.id);
                if (sectionState) {
                    sectionState.revealTimestamp = performance.now();
                }

                // ── Cinematic light sweep (fires once per section) ────────────
                if (!prefersReducedMotion) {
                    const sweep = entry.target.querySelector('.section-light-sweep');
                    if (sweep) {
                        // Delay sweep to start after image begins revealing (~600ms)
                        setTimeout(() => {
                            sweep.classList.add('sweep-active');
                        }, 600);
                    }
                }

                // ── Footer-specific opening sequence ─────────────────────────
                if (entry.target.id === 'footer') {
                    if (!prefersReducedMotion) {
                        triggerPhoneReveal();
                    } else {
                        // Reduced motion: show phone number immediately
                        const phoneEl = document.getElementById('footer-phone');
                        if (phoneEl && !phoneEl.classList.contains('digits-built')) {
                            buildPhoneDigits(phoneEl);
                            phoneEl.classList.add('digits-revealed');
                        }
                    }
                }
            }
        });
    }, {
        threshold: 0.25,
        rootMargin: '0px 0px -5% 0px'
    });

    projectSections.forEach(section => revealObserver.observe(section));
    if (finalFooter) revealObserver.observe(finalFooter);

    // =========================================================================
    // 12. PROJECT INDICATOR — ACTIVE SECTION TRACKING (ORIGINAL)
    // =========================================================================
    function setActiveIndicator(sectionId) {
        if (activeSectionId === sectionId) return;
        activeSectionId = sectionId;

        indicatorItems.forEach(item => {
            const target = item.getAttribute('data-target');
            item.classList.toggle('active', target === sectionId);
        });
    }

    const indicatorObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) setActiveIndicator(entry.target.id);
        });
    }, {
        threshold: 0.5,
        rootMargin: '-10% 0px -10% 0px'
    });

    projectSections.forEach(section => indicatorObserver.observe(section));

    indicatorItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetId      = item.getAttribute('data-target');
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: prefersReducedMotion ? 'auto' : 'smooth'
                });
            }
        });
    });

    // =========================================================================
    // 13. PREMIUM CUSTOM CURSOR SYSTEM
    //     – Magnetic inertia (lerp 0.12)
    //     – Trail with position history
    //     – State switching: default / state-view / state-open / state-link
    //     – Hides outside cinematic zones
    //     – Disabled on mobile / touch / reduced-motion
    // =========================================================================
    if (enableMouseEffects && cursorEl) {

        let curX = -200, curY = -200;  // current interpolated position
        let rawX =  0,   rawY =  0;   // raw mouse position
        let cursorVisible = false;

        // Trail: ring buffer of previous positions
        const TRAIL_COUNT   = trailDots.length;  // 3
        const TRAIL_HISTORY = [];
        const TRAIL_LAGS    = [0.06, 0.045, 0.03]; // each dot lags more

        for (let i = 0; i < TRAIL_COUNT; i++) {
            TRAIL_HISTORY.push({ x: -200, y: -200 });
        }

        // Track mouse globally
        document.addEventListener('mousemove', (e) => {
            rawX = e.clientX;
            rawY = e.clientY;

            if (!cursorVisible) {
                cursorVisible = true;
            }
        }, { passive: true });

        // Hide cursor when mouse leaves window
        document.addEventListener('mouseleave', () => {
            cursorEl.classList.add('is-hidden');
        });
        document.addEventListener('mouseenter', () => {
            cursorEl.classList.remove('is-hidden');
        });

        // ── Cinematic zone detection ─────────────────────────────────────────
        const cinematicZones = document.querySelectorAll('.cinematic-zone');

        cinematicZones.forEach(zone => {
            zone.addEventListener('mouseenter', () => {
                cursorEl.classList.remove('is-hidden');
            });
        });

        // Detect which zone we're in to show/hide cursor
        document.addEventListener('mousemove', (e) => {
            let insideZone = false;
            cinematicZones.forEach(zone => {
                const r = zone.getBoundingClientRect();
                if (e.clientX >= r.left && e.clientX <= r.right &&
                    e.clientY >= r.top  && e.clientY <= r.bottom) {
                    insideZone = true;
                }
            });
            if (insideZone) {
                cursorEl.classList.remove('is-hidden');
            } else {
                cursorEl.classList.add('is-hidden');
            }
        }, { passive: true });

        // ── Cursor State Machine ─────────────────────────────────────────────
        const STATE_CLASSES = ['state-view', 'state-open', 'state-link'];

        function setCursorState(state) {
            STATE_CLASSES.forEach(c => cursorEl.classList.remove(c));
            if (state) cursorEl.classList.add(state);

            // Update label text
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
                        cursorLabelArrow.textContent  = '→';
                        cursorLabelText.style.display = 'none';
                        break;
                    default:
                        cursorLabelText.textContent  = '';
                        cursorLabelArrow.textContent = '';
                        cursorLabelText.style.display = '';
                        break;
                }
            }
        }

        // Project image backgrounds → VIEW
        projectSections.forEach(section => {
            const bgWrapper = section.querySelector('.project-bg-wrapper');
            if (bgWrapper) {
                bgWrapper.addEventListener('mouseenter', () => setCursorState('state-view'));
                bgWrapper.addEventListener('mouseleave', () => setCursorState(null));
            }

            // Also set state-view when hovering anywhere in section
            section.addEventListener('mouseenter', () => setCursorState('state-view'));
            section.addEventListener('mouseleave', () => setCursorState(null));
        });

        // CTA buttons → OPEN
        document.querySelectorAll('.cursor-hover-cta, .final-cta-button').forEach(el => {
            el.addEventListener('mouseenter', () => setCursorState('state-open'));
            el.addEventListener('mouseleave', () => setCursorState(null));
        });

        // Explore links & nav links → LINK
        document.querySelectorAll('.cursor-hover-link, .project-explore-link').forEach(el => {
            el.addEventListener('mouseenter', () => setCursorState('state-link'));
            el.addEventListener('mouseleave', () => setCursorState(null));
        });

        // ── Main Cursor Animation Loop ───────────────────────────────────────
        function animateCursor() {
            // Lerp main cursor
            curX += (rawX - curX) * 0.12;
            curY += (rawY - curY) * 0.12;

            // Position main elements
            if (cursorDot) {
                cursorDot.style.left = `${curX}px`;
                cursorDot.style.top  = `${curY}px`;
            }
            if (cursorRing) {
                cursorRing.style.left = `${curX}px`;
                cursorRing.style.top  = `${curY}px`;
            }
            if (cursorLabel) {
                cursorLabel.style.left = `${curX}px`;
                cursorLabel.style.top  = `${curY}px`;
            }

            // Trail dots — each lags behind the previous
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
    // 14. RESIZE HANDLER (ORIGINAL)
    // =========================================================================
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            updateProjectScrollParallax();
        }, 150);
    }, { passive: true });

    // =========================================================================
    // 15. FOOTER "08" — CINEMATIC REVEAL + SCROLL PARALLAX
    //
    //   Phase 1 — IntersectionObserver:
    //     When .final-footer-container enters viewport, add .is-revealed to
    //     #footer-bg-number → CSS transition does the heavy lifting
    //     (opacity 0→1, blur 14→0, scale 0.75→1, translateY 90→0)
    //
    //   Phase 2 — rAF parallax:
    //     On each frame, read scroll position and apply a small horizontal
    //     drift via translate3d so the number moves slower than the content,
    //     creating a depth illusion.
    //     Mobile (≤768px): parallax suppressed, only vertical settled reveal.
    //     Reduced-motion: entire JS block is skipped.
    // =========================================================================
    (function initFooterNumber() {
        if (prefersReducedMotion) return;

        const bgNumber  = document.getElementById('footer-bg-number');
        if (!bgNumber) return;

        const footer = document.getElementById('footer');
        if (!footer) return;

        // ── Phase 1: IntersectionObserver reveal ────────────────────────────
        const numRevealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    bgNumber.classList.add('is-revealed');
                    // Once revealed keep it — no un-reveal on scroll back
                }
            });
        }, {
            // Trigger when 15% of the footer is visible
            threshold: 0.15,
            rootMargin: '0px 0px 0px 0px'
        });

        numRevealObserver.observe(footer);

        // ── Phase 2: Scroll-linked horizontal parallax ──────────────────────
        // Only run on non-mobile devices (window width > 768px at init;
        // we also re-check on each frame via a cheap flag).
        let numParallaxRafId = null;
        let numScrollY       = window.scrollY;
        let numSmoothedX     = 0;   // current interpolated horizontal offset
        let numTargetX       = 0;   // target horizontal offset

        // Parallax speed multiplier — lower = slower = more depth
        const PARALLAX_SPEED = 0.018;
        // Max horizontal drift in px
        const MAX_DRIFT_PX   = 28;
        // Lerp factor — how quickly it catches the target
        const LERP_FACTOR    = 0.055;

        function updateFooterNumberParallax() {
            // Bail on mobile or if number not yet in DOM
            if (window.innerWidth <= 768) {
                // Reset any previous transform so mobile looks clean
                bgNumber.style.transform = '';
                numParallaxRafId = requestAnimationFrame(updateFooterNumberParallax);
                return;
            }

            numScrollY    = window.scrollY;
            const footerRect = footer.getBoundingClientRect();
            const vh         = window.innerHeight;

            // Progress: 0 = footer top at viewport bottom, 1 = footer bottom at viewport top
            const rawProgress = (vh - footerRect.top) / (vh + footerRect.height);
            const progress    = Math.max(0, Math.min(1, rawProgress));

            // Map progress [0→1] to a horizontal drift [+MAX→-MAX]
            // At progress 0: drift right; at 0.5: centered; at 1: drift left
            numTargetX = (0.5 - progress) * MAX_DRIFT_PX * 2 * PARALLAX_SPEED * 100;
            numTargetX = Math.max(-MAX_DRIFT_PX, Math.min(MAX_DRIFT_PX, numTargetX));

            // Lerp toward target
            numSmoothedX += (numTargetX - numSmoothedX) * LERP_FACTOR;

            // Apply via translate3d only (no top/left manipulation)
            // If .is-revealed CSS already applied the base transform,
            // this inline style takes precedence and adds the horizontal offset
            // on top of the settled vertical (0px).
            if (bgNumber.classList.contains('is-revealed')) {
                bgNumber.style.transform =
                    `translate3d(${numSmoothedX.toFixed(2)}px, 0, 0) scale(1)`;
            }
            // If not yet revealed, don't override the CSS initial state

            numParallaxRafId = requestAnimationFrame(updateFooterNumberParallax);
        }

        // Start the parallax loop
        numParallaxRafId = requestAnimationFrame(updateFooterNumberParallax);

    })();

    // =========================================================================
    // 16. PHONE NUMBER — DIGIT-BY-DIGIT CINEMATIC REVEAL
    // =========================================================================

    /**
     * buildPhoneDigits(el)
     * Replaces the plain fallback text with individual <span class="phone-digit"> elements.
     * Spaces get an additional .is-space class and a small gap char.
     * Sets --digit-index on each span so CSS stagger works.
     */
    function buildPhoneDigits(el) {
        if (!el || el.classList.contains('digits-built')) return;

        const chars = '+918113988796';
        // Formatted display: +91 81139 88796
        const display = '+91 81139 88796';

        // Clear existing content, keep accessibility via aria-label (already set in HTML)
        el.innerHTML = '';

        let digitIndex = 0;
        display.split('').forEach(char => {
            const span = document.createElement('span');
            span.classList.add('phone-digit');

            if (char === ' ') {
                span.classList.add('is-space');
                // Use non-breaking thin space for visual spacing
                span.textContent = '\u00A0';
                span.style.setProperty('--digit-index', digitIndex);
            } else {
                span.textContent = char;
                span.style.setProperty('--digit-index', digitIndex);
            }

            el.appendChild(span);
            digitIndex++;
        });

        el.classList.add('digits-built');
    }

    /**
     * triggerPhoneReveal()
     * Called when the footer becomes visible.
     * 1. Builds digit spans if not already done.
     * 2. Waits for footer CTA / heading to animate first (≈ 850ms).
     * 3. Adds .digits-revealed to start CSS stagger.
     * 4. Triggers brightness flash per digit with staggered setTimeout.
     */
    function triggerPhoneReveal() {
        const phoneEl = document.getElementById('footer-phone');
        if (!phoneEl) return;

        // Build spans first
        buildPhoneDigits(phoneEl);

        // Delay phone reveal to come AFTER the heading and CTA animate (sequential feel)
        const PHONE_BASE_DELAY = 950; // ms after footer becomes visible
        const CHAR_DELAY       = 70;  // ms between each character

        setTimeout(() => {
            // Add revealed class → CSS transition-delay per --digit-index handles stagger
            phoneEl.classList.add('digits-revealed');

            // Brightness flash per digit — each fires as the digit arrives
            const digits = phoneEl.querySelectorAll('.phone-digit');
            digits.forEach((digit, i) => {
                const delay = i * CHAR_DELAY + 200; // +200 so flash comes after appear
                setTimeout(() => {
                    digit.classList.add('flashing');
                    // Remove after animation to avoid any conflict with hover state
                    setTimeout(() => {
                        digit.classList.remove('flashing');
                    }, 550);
                }, delay);
            });

        }, PHONE_BASE_DELAY);
    }

    // Pre-build digits immediately (hidden) so layout doesn't shift on reveal
    (function preloadPhoneDigits() {
        const phoneEl = document.getElementById('footer-phone');
        if (phoneEl && !prefersReducedMotion) {
            buildPhoneDigits(phoneEl);
        }
    })();

});

/* =================================
   LAUNCH COUNTDOWN
================================= */

// CHANGE THIS DATE
const launchDate = new Date(
    "2026-12-31T23:59:59"
).getTime();


const countdownDays =
    document.getElementById("countdownDays");

const countdownHours =
    document.getElementById("countdownHours");

const countdownMinutes =
    document.getElementById("countdownMinutes");

const countdownSeconds =
    document.getElementById("countdownSeconds");


function updateCountdown() {

    const now = new Date().getTime();

    const distance = launchDate - now;


    if (distance <= 0) {

        document.getElementById(
            "launchCountdown"
        ).innerHTML = `
            <div class="countdown-finished">
                COMING SOON
            </div>
        `;

        clearInterval(countdownInterval);

        return;
    }


    const days = Math.floor(
        distance / (1000 * 60 * 60 * 24)
    );

    const hours = Math.floor(
        (distance % (1000 * 60 * 60 * 24)) /
        (1000 * 60 * 60)
    );

    const minutes = Math.floor(
        (distance % (1000 * 60 * 60)) /
        (1000 * 60)
    );

    const seconds = Math.floor(
        (distance % (1000 * 60)) /
        1000
    );


    updateCountdownNumber(
        countdownDays,
        days
    );

    updateCountdownNumber(
        countdownHours,
        hours
    );

    updateCountdownNumber(
        countdownMinutes,
        minutes
    );

    updateCountdownNumber(
        countdownSeconds,
        seconds
    );
}


function updateCountdownNumber(
    element,
    value
) {

    const newValue =
        String(value).padStart(2, "0");


    if (element.textContent !== newValue) {

        element.textContent = newValue;

        element.classList.remove(
            "countdown-number-change"
        );

        void element.offsetWidth;

        element.classList.add(
            "countdown-number-change"
        );
    }
}


updateCountdown();


const countdownInterval =
    setInterval(
        updateCountdown,
        1000
    );