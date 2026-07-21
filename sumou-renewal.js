document.addEventListener('DOMContentLoaded', () => {
    const hero = document.querySelector('.slr-hero');
    if (!hero) return;

    const header = document.querySelector('.slr-header');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let headerUpdateQueued = false;

    const updateHeader = () => {
        const headerHeight = header ? header.getBoundingClientRect().height : 0;
        const heroBottom = hero.offsetTop + hero.offsetHeight;
        if (header) {
            header.classList.toggle('is-scrolled', window.scrollY >= heroBottom - headerHeight);
        }
        headerUpdateQueued = false;
    };

    window.addEventListener('scroll', () => {
        if (headerUpdateQueued) return;
        headerUpdateQueued = true;
        window.requestAnimationFrame(updateHeader);
    }, { passive: true });
    window.addEventListener('resize', updateHeader);
    updateHeader();

    const automaticSlider = (root, slideSelector, interval) => {
        if (!root) return;
        const slides = Array.from(root.querySelectorAll(slideSelector));
        if (slides.length < 2) return;

        let currentIndex = 0;
        let timer = null;

        const showSlide = (index) => {
            currentIndex = (index + slides.length) % slides.length;
            slides.forEach((slide, slideIndex) => {
                const active = slideIndex === currentIndex;
                slide.classList.toggle('is-active', active);
                slide.setAttribute('aria-hidden', String(!active));
            });
        };

        const stop = () => {
            if (timer !== null) window.clearInterval(timer);
            timer = null;
        };

        const start = () => {
            stop();
            if (reducedMotion.matches || document.hidden) return;
            timer = window.setInterval(() => showSlide(currentIndex + 1), interval);
        };

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) stop();
            else start();
        });
        reducedMotion.addEventListener('change', start);
        showSlide(0);
        start();
    };

    automaticSlider(hero, '.slr-hero-slide', 6000);
    automaticSlider(document.querySelector('[data-strength-slider]'), '.slr-strength-slide', 6500);
});
