(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

    /* ----------------------------------------------------------------------
       1. Mobile Navigation Drawer
       ---------------------------------------------------------------------- */
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle && navLinks) {
        const closeMenu = () => {
            menuToggle.setAttribute('aria-expanded', 'false');
            navLinks.classList.remove('is-open');
            document.body.style.overflow = '';
        };

        menuToggle.addEventListener('click', () => {
            const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
            menuToggle.setAttribute('aria-expanded', String(!expanded));
            navLinks.classList.toggle('is-open', !expanded);
            document.body.style.overflow = !expanded ? 'hidden' : '';
        });

        navLinks.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', closeMenu);
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navLinks.classList.contains('is-open')) {
                closeMenu();
                menuToggle.focus();
            }
        });
    }

    /* ----------------------------------------------------------------------
       2. Section Reveal (IntersectionObserver + Anchor Jump Safe)
       ---------------------------------------------------------------------- */
    const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
    const revealPassedElements = () => {
        const triggerY = window.innerHeight * 0.96;
        revealEls.forEach((el) => {
            if (!el.classList.contains('is-visible') && el.getBoundingClientRect().top <= triggerY) {
                el.classList.add('is-visible');
            }
        });
    };

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealEls.forEach((el) => el.classList.add('is-visible'));
    } else {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
        );
        revealEls.forEach((el) => observer.observe(el));
        window.addEventListener('hashchange', () => setTimeout(revealPassedElements, 120), { passive: true });
        window.addEventListener('scroll', revealPassedElements, { passive: true });
        revealPassedElements();
    }

    /* ----------------------------------------------------------------------
       3. Pointer-Reactive Mascot Eyes & Subtle Tilt
       ---------------------------------------------------------------------- */
    if (!prefersReducedMotion && !isCoarsePointer) {
        const mascots = document.querySelectorAll('.mascot-anchor');
        let rafPending = false;
        let pointerX = 0;
        let pointerY = 0;

        const updateMascots = () => {
            rafPending = false;
            mascots.forEach((mascot) => {
                const rect = mascot.getBoundingClientRect();
                const cx = rect.left + rect.width / 2;
                const cy = rect.top + rect.height / 2;
                const dx = Math.max(-1, Math.min(1, (pointerX - cx) / 360));
                const dy = Math.max(-1, Math.min(1, (pointerY - cy) / 360));

                const eyes = mascot.querySelector('.mascot-eyes');
                if (eyes) {
                    eyes.style.transform = `translate(${dx * 4}px, ${dy * 3}px)`;
                }
            });
        };

        window.addEventListener(
            'pointermove',
            (e) => {
                pointerX = e.clientX;
                pointerY = e.clientY;
                if (!rafPending) {
                    rafPending = true;
                    requestAnimationFrame(updateMascots);
                }
            },
            { passive: true }
        );
    }

    /* ----------------------------------------------------------------------
       4. Scroll-Linked Parallax for Decorative Stickers
       ---------------------------------------------------------------------- */
    if (!prefersReducedMotion && !isCoarsePointer) {
        const parallaxEls = document.querySelectorAll('[data-parallax]');
        let scrollRaf = false;

        const updateParallax = () => {
            scrollRaf = false;
            const viewH = window.innerHeight;
            parallaxEls.forEach((el) => {
                const speed = parseFloat(el.dataset.parallax || '0');
                const rect = el.getBoundingClientRect();
                const offset = (rect.top - viewH / 2) * speed;
                el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
            });
        };

        window.addEventListener(
            'scroll',
            () => {
                if (!scrollRaf) {
                    scrollRaf = true;
                    requestAnimationFrame(updateParallax);
                }
            },
            { passive: true }
        );
    }

    /* ----------------------------------------------------------------------
       5. Project Detail Dialog
       ---------------------------------------------------------------------- */
    const PROJECTS = {
        arjun: {
            index: '01 / PORTFOLIO',
            title: 'Arjun Portfolio',
            desc: 'A high-performance portfolio website built for a creative professional.',
            img: './assets/project-arjun.png',
            alt: 'Arjun Portfolio preview',
            tags: ['HTML5', 'CSS3', 'JavaScript'],
            liveUrl: 'https://sreenish-hub.github.io/Arjun-portfolio/',
            statusNote: 'Note: This GitHub Pages URL currently returns HTTP 404 and needs to be re-published or updated.'
        },
        luxora: {
            index: '02 / AI LANDING PAGE',
            title: 'Luxora AI',
            desc: 'Modern landing page for an AI enterprise solution, featuring glassmorphism UI.',
            img: './assets/project-luxora.png',
            alt: 'Luxora AI landing page preview',
            tags: ['HTML5', 'CSS3', 'Glassmorphism'],
            liveUrl: 'https://sreenish-hub.github.io/luxora-ai-landing-page/',
            statusNote: 'Note: This GitHub Pages URL currently returns HTTP 404 and needs to be re-published or updated.'
        },
        throughglass: {
            index: '03 / DIGITAL STOREFRONT',
            title: 'ThroughGlass',
            desc: 'Cinematic digital storefront for photographers, designed for visual impact and smooth user flow.',
            img: './assets/project-throughglass.png',
            alt: 'ThroughGlass storefront preview',
            tags: ['React', 'CSS3', 'UI Design'],
            liveUrl: 'https://throughglass.vercel.app/',
            statusNote: ''
        },
        powerfit: {
            index: '04 / FITNESS LANDING PAGE',
            title: 'PowerFit',
            desc: 'High-performance gym landing page with bold visuals and conversion-focused layout.',
            img: './assets/project-powerfit.jpg',
            alt: 'PowerFit gym landing page preview',
            tags: ['HTML5', 'CSS3', 'Responsive'],
            liveUrl: 'https://sreenish-hub.github.io/PowerFit/',
            statusNote: 'Note: This GitHub Pages URL currently returns HTTP 404 and needs to be re-published or updated.'
        }
    };

    const dialog = document.getElementById('project-dialog');
    const dialogClose = dialog?.querySelector('.dialog-close');
    const dialogIndex = document.getElementById('dialog-index');
    const dialogTitle = document.getElementById('dialog-title');
    const dialogDesc = document.getElementById('dialog-desc');
    const dialogImg = document.getElementById('dialog-img');
    const dialogTags = document.getElementById('dialog-tags');
    const dialogStatusNote = document.getElementById('dialog-status-note');
    const dialogLiveLink = document.getElementById('dialog-live-link');

    document.querySelectorAll('.js-open-project').forEach((btn) => {
        btn.addEventListener('click', () => {
            const data = PROJECTS[btn.dataset.projectId];
            if (!data || !dialog) return;

            dialogIndex.textContent = data.index;
            dialogTitle.textContent = data.title;
            dialogDesc.textContent = data.desc;
            dialogImg.src = data.img;
            dialogImg.alt = data.alt;
            dialogLiveLink.href = data.liveUrl;

            dialogTags.innerHTML = '';
            data.tags.forEach((tag) => {
                const span = document.createElement('span');
                span.textContent = tag;
                dialogTags.appendChild(span);
            });

            if (data.statusNote) {
                dialogStatusNote.textContent = data.statusNote;
                dialogStatusNote.hidden = false;
            } else {
                dialogStatusNote.hidden = true;
            }

            dialog.showModal();
        });
    });

    dialogClose?.addEventListener('click', () => dialog?.close());
    dialog?.addEventListener('click', (e) => {
        if (e.target === dialog) dialog.close();
    });
})();
