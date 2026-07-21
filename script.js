document.addEventListener('DOMContentLoaded', () => {
    const menuToggle = document.querySelector('.menu-toggle');
    const navList = document.querySelector('.nav-list');
    const navLinks = document.querySelectorAll('.nav-list a');

    if (menuToggle && navList) {
        if (!navList.id) {
            navList.id = 'site-navigation';
        }
        menuToggle.setAttribute('aria-label', 'メニューを開く');
        menuToggle.setAttribute('aria-controls', navList.id);
        menuToggle.setAttribute('aria-expanded', 'false');
    }

    const closeMenu = () => {
        if (!menuToggle || !navList) {
            return;
        }

        menuToggle.classList.remove('active');
        menuToggle.classList.remove('open');
        navList.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'メニューを開く');
        document.body.classList.remove('menu-open');
    };

    if (menuToggle && navList) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            menuToggle.classList.toggle('open');
            navList.classList.toggle('active');
            const isOpen = navList.classList.contains('active');
            menuToggle.setAttribute('aria-expanded', String(isOpen));
            menuToggle.setAttribute('aria-label', isOpen ? 'メニューを閉じる' : 'メニューを開く');
            document.body.classList.toggle('menu-open', isOpen);
        });
    }

    navLinks.forEach((link) => {
        link.addEventListener('click', () => {
            closeMenu();
        });
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeMenu();
        }
    });

    const categorySelect = document.querySelector('#category');
    if (categorySelect) {
        const requestedCategory = new URLSearchParams(window.location.search).get('category');
        if (requestedCategory && Array.from(categorySelect.options).some((option) => option.value === requestedCategory)) {
            categorySelect.value = requestedCategory;
        }
    }

    const contactForm = document.querySelector('form[action="mail.php"]');
    if (contactForm) {
        contactForm.addEventListener('submit', () => {
            if (typeof window.gtag === 'function') {
                window.gtag('event', 'generate_lead', {
                    inquiry_category: categorySelect ? categorySelect.value : '未選択'
                });
            }
        });
    }

    const serviceCarousel = document.querySelector('[data-service-carousel]');
    if (serviceCarousel) {
        const track = serviceCarousel.querySelector('.service-carousel-track');
        const slides = Array.from(track.querySelectorAll('.service-card'));
        const previousButton = serviceCarousel.querySelector('[data-carousel-prev]');
        const nextButton = serviceCarousel.querySelector('[data-carousel-next]');
        const dotsContainer = serviceCarousel.querySelector('[data-carousel-dots]');
        const status = serviceCarousel.querySelector('[data-carousel-status]');
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let currentIndex = 0;
        let positionIndex = 0;
        let timer = null;
        let pointerStartX = null;
        let suppressSlideClick = false;

        slides.forEach((slide, index) => {
            slide.setAttribute('role', 'group');
            slide.setAttribute('aria-roledescription', 'slide');
            slide.setAttribute('aria-label', `${index + 1} / ${slides.length}`);
        });

        slides.forEach((slide) => {
            const clone = slide.cloneNode(true);
            clone.setAttribute('aria-hidden', 'true');
            clone.setAttribute('tabindex', '-1');
            clone.removeAttribute('role');
            clone.removeAttribute('aria-roledescription');
            clone.removeAttribute('aria-label');
            track.appendChild(clone);
        });

        const clonedSlides = Array.from(track.querySelectorAll('.service-card')).slice(slides.length);
        const slidesPerView = () => window.matchMedia('(max-width: 768px)').matches ? 1 : 2;

        const renderDots = () => {
            dotsContainer.replaceChildren();
            for (let index = 0; index < slides.length; index += 1) {
                const dot = document.createElement('button');
                dot.type = 'button';
                dot.className = 'service-carousel-dot';
                dot.setAttribute('aria-label', `${index + 1}番目の位置へ移動`);
                dot.addEventListener('click', () => {
                    currentIndex = index;
                    positionIndex = index;
                    updateCarousel(true, true);
                    restartAutoplay();
                });
                dotsContainer.appendChild(dot);
            }
        };

        const updateCarousel = (announce = false, animate = true) => {
            const firstSlide = slides[0];
            const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
            const offset = positionIndex * (firstSlide.getBoundingClientRect().width + gap);
            if (!animate) {
                track.style.transition = 'none';
            }
            track.style.transform = `translate3d(${-offset}px, 0, 0)`;
            if (!animate) {
                track.getBoundingClientRect();
                window.requestAnimationFrame(() => {
                    track.style.transition = '';
                });
            }

            const visibleCount = slidesPerView();
            slides.forEach((slide, index) => {
                const visible = index >= currentIndex && index < currentIndex + visibleCount;
                slide.setAttribute('aria-hidden', String(!visible));
                slide.tabIndex = visible ? 0 : -1;
            });
            clonedSlides.forEach((slide) => {
                slide.setAttribute('aria-hidden', 'true');
                slide.tabIndex = -1;
            });

            Array.from(dotsContainer.children).forEach((dot, index) => {
                dot.setAttribute('aria-current', String(index === currentIndex));
            });

            if (announce) {
                const visibleTitles = Array.from({ length: visibleCount }, (_, offsetIndex) =>
                    slides[(currentIndex + offsetIndex) % slides.length]
                        .querySelector('h3').textContent.trim())
                    .join('、');
                status.textContent = `${visibleTitles}を表示しています`;
            }
        };

        const moveNext = (announce = true) => {
            currentIndex = (currentIndex + 1) % slides.length;
            positionIndex += 1;
            updateCarousel(announce, true);
        };

        const movePrevious = () => {
            currentIndex = (currentIndex - 1 + slides.length) % slides.length;
            if (positionIndex === 0) {
                positionIndex = slides.length;
                updateCarousel(false, false);
                window.requestAnimationFrame(() => {
                    positionIndex = slides.length - 1;
                    updateCarousel(true, true);
                });
                return;
            }
            positionIndex -= 1;
            updateCarousel(true, true);
        };

        track.addEventListener('transitionend', (event) => {
            if (event.propertyName === 'transform' && positionIndex >= slides.length) {
                positionIndex = 0;
                updateCarousel(false, false);
            }
        });

        const stopAutoplay = () => {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        };

        const startAutoplay = () => {
            stopAutoplay();
            if (reducedMotion.matches || document.hidden) {
                return;
            }
            timer = window.setInterval(() => {
                moveNext(false);
            }, 4800);
        };

        const restartAutoplay = () => {
            startAutoplay();
        };

        previousButton.addEventListener('click', () => {
            movePrevious();
            restartAutoplay();
        });

        nextButton.addEventListener('click', () => {
            moveNext(true);
            restartAutoplay();
        });

        serviceCarousel.addEventListener('pointerenter', stopAutoplay);
        serviceCarousel.addEventListener('pointerleave', restartAutoplay);
        serviceCarousel.addEventListener('focusin', stopAutoplay);
        serviceCarousel.addEventListener('focusout', () => window.setTimeout(() => {
            if (!serviceCarousel.contains(document.activeElement)) {
                restartAutoplay();
            }
        }, 0));

        serviceCarousel.addEventListener('pointerdown', (event) => {
            pointerStartX = event.clientX;
            suppressSlideClick = false;
        });
        serviceCarousel.addEventListener('pointerup', (event) => {
            if (pointerStartX === null) {
                return;
            }
            const distance = event.clientX - pointerStartX;
            pointerStartX = null;
            if (Math.abs(distance) < 45) {
                return;
            }
            suppressSlideClick = true;
            if (distance < 0) {
                moveNext(true);
            } else {
                movePrevious();
            }
            restartAutoplay();
        });

        serviceCarousel.addEventListener('click', (event) => {
            if (suppressSlideClick && event.target.closest('.service-card')) {
                event.preventDefault();
                event.stopPropagation();
                suppressSlideClick = false;
            }
        }, true);

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                stopAutoplay();
            } else {
                restartAutoplay();
            }
        });

        window.addEventListener('resize', () => {
            positionIndex = currentIndex;
            updateCarousel(false, false);
        });

        renderDots();
        updateCarousel(false, false);
        serviceCarousel.classList.add('is-ready');
        startAutoplay();
    }

    document.addEventListener('click', (event) => {
        const link = event.target.closest('a');
        if (!link || typeof window.gtag !== 'function') {
            return;
        }

        const destination = link.getAttribute('href') || '';
        const label = link.textContent.trim().replace(/\s+/g, ' ').slice(0, 80);

        if (destination.includes('contact')) {
            window.gtag('event', 'select_contact', {
                link_text: label,
                link_url: link.href
            });
        } else if (/real-estate|construction|sumou-live-japan|tenmusu|athlete/.test(destination)) {
            window.gtag('event', 'select_service', {
                link_text: label,
                link_url: link.href
            });
        } else if (link.origin && link.origin !== window.location.origin) {
            window.gtag('event', 'click_outbound', {
                link_text: label,
                link_url: link.href
            });
        }
    });
});

const analyticsId = 'G-G1ET4ZKEGV';
window.dataLayer = window.dataLayer || [];
window.gtag = window.gtag || function gtag(){window.dataLayer.push(arguments);};
window.gtag('js', new Date());
window.gtag('config', analyticsId, { send_page_view: true });

if (!document.querySelector(`script[src*="googletagmanager.com/gtag/js?id=${analyticsId}"]`)) {
    const analyticsScript = document.createElement('script');
    analyticsScript.async = true;
    analyticsScript.src = `https://www.googletagmanager.com/gtag/js?id=${analyticsId}`;
    document.head.appendChild(analyticsScript);
}
