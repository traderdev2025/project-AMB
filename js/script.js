/* =========================================
   Script.js - Main Interaction Logic & Localization
   ========================================= */

let siteData = null;
const htmlEl = document.documentElement;
let langToggle;

async function loadSiteData() {
    try {
        const response = await fetch('js/data.json');
        siteData = await response.json();
        initApp();
    } catch (error) {
        console.error("Error loading site data:", error);
    }
}

function setLanguage(lang) {
    langToggle = document.getElementById('lang-toggle');
    if (!langToggle || !siteData) return;

    // Update HTML attributes
    if (lang === 'ar') {
        htmlEl.setAttribute('dir', 'rtl');
        htmlEl.setAttribute('lang', 'ar');
        langToggle.innerHTML = '<i class="fas fa-globe"></i> English';
    } else {
        htmlEl.setAttribute('dir', 'ltr');
        htmlEl.setAttribute('lang', 'en');
        langToggle.innerHTML = '<i class="fas fa-globe"></i> العربية';
    }

    // Save preference
    localStorage.setItem('abm_lang', lang);

    // Update Text
    const elements = document.querySelectorAll('[data-i18n]');
    const translations = siteData.translations[lang];

    elements.forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations && translations[key]) {
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.placeholder = translations[key];
            } else {
                el.innerHTML = translations[key];
            }
        }
    });

    // Re-render dynamic sections to match language
    renderPortfolio(lang);
    renderTeam(lang);
    renderVideos(lang);
    renderTestimonials(lang);
}

function renderPortfolio(lang) {
    const portfolioGrid = document.querySelector('.portfolio-grid');
    if (!portfolioGrid || !siteData) return;

    portfolioGrid.innerHTML = siteData.portfolio.map(item => {
        if (item.type === 'slider') {
            return `
                <div class="portfolio-item before-after" data-category="before-after">
                    <div class="ba-slider-container">
                        <div class="ba-image-wrapper ba-after">
                            <img src="${item.after}" alt="بعد">
                            <span class="ba-label-text">${lang === 'ar' ? 'بعد' : 'After'}</span>
                        </div>
                        <div class="ba-image-wrapper ba-before">
                            <img src="${item.before}" alt="قبل">
                            <span class="ba-label-text">${lang === 'ar' ? 'قبل' : 'Before'}</span>
                        </div>
                        <div class="ba-handle">
                            <span class="handle-line"></span>
                            <div class="handle-circle"><i class="fas fa-arrows-alt-h"></i></div>
                            <span class="handle-line"></span>
                        </div>
                    </div>
                </div>
            `;
        } else {
            return `
                <div class="portfolio-item ${item.category}" data-category="${item.category}">
                    <img src="${item.image}" alt="${item[`title_${lang}`]}">
                    <div class="portfolio-overlay">
                        <h4>${item[`title_${lang}`]}</h4>
                        <button class="lightbox-btn"><i class="fas fa-search-plus"></i></button>
                    </div>
                </div>
            `;
        }
    }).join('');

    // Re-init reveal and sliders
    initReveal();
    initBASliders();
}

function renderTeam(lang) {
    const teamGrid = document.querySelector('.team-grid');
    if (!teamGrid || !siteData) return;

    teamGrid.innerHTML = siteData.team.map(member => {
        const name = member[`name_${lang}`] || member['name_en'] || '';
        return `
            <div class="team-card" data-reveal="bottom">
                <div class="team-image">
                    <img src="${member.image}" alt="${name}">
                </div>
                ${name ? `<div class="team-info"><h3>${name}</h3></div>` : ''}
            </div>
        `;
    }).join('');

    initReveal();
}

function renderVideos(lang) {
    const videoGrid = document.querySelector('.video-gallery-grid');
    if (!videoGrid || !siteData) return;

    videoGrid.innerHTML = siteData.videos.map(video => `
        <div class="video-card-item" data-reveal="bottom" data-video-url="${video.url}">
            <div class="video-card-thumb">
                <img src="${video.thumb}" alt="${video[`title_${lang}`]}">
                <div class="play-overlay">
                    <i class="fas fa-play"></i>
                </div>
            </div>
            <div class="video-card-info">
                <h4>${video[`title_${lang}`]}</h4>
                <p>${video[`desc_${lang}`]}</p>
            </div>
        </div>
    `).join('');

    // Re-attach video click events
    attachVideoTriggers();
    initReveal();
}

function renderTestimonials(lang) {
    const slider = document.querySelector('.testimonials-slider');
    if (!slider || !siteData) return;

    slider.innerHTML = siteData.testimonials.map((t, index) => `
        <div class="testimonial-card ${index === 0 ? 'active' : ''}">
            <div class="stars">${'★'.repeat(t.stars)}</div>
            <p>"${t[`text_${lang}`]}"</p>
            <h5>${t[`client_${lang}`]}</h5>
        </div>
    `).join('');
}

function initApp() {
    const savedLang = localStorage.getItem('abm_lang') || 'ar';
    setLanguage(savedLang);

    // --- 0. Language Toggle ---
    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
        langBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const currentLang = htmlEl.getAttribute('lang') || 'ar';
            const newLang = currentLang === 'ar' ? 'en' : 'ar';
            setLanguage(newLang);
        });
    }

    // --- 1. Sticky Header ---
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // --- 2. Mobile Menu ---
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');
    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            const icon = mobileToggle.querySelector('i');
            icon.dataset.icon = navMenu.classList.contains('active') ? 'times' : 'bars';
            icon.className = `fas fa-${icon.dataset.icon}`;
        });
    }

    // --- 3. Scroll Reveal ---
    initReveal();

    // --- 4. Portfolio Filter ---
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('filter-btn')) {
            const btns = document.querySelectorAll('.filter-btn');
            btns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');

            const filterValue = e.target.getAttribute('data-filter');
            const items = document.querySelectorAll('.portfolio-item');

            items.forEach(item => {
                const category = item.getAttribute('data-category');
                if (filterValue === 'all' || category === filterValue) {
                    item.style.display = 'block';
                    setTimeout(() => { item.style.opacity = '1'; item.style.transform = 'scale(1)'; }, 50);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.8)';
                    setTimeout(() => { item.style.display = 'none'; }, 300);
                }
            });
        }
    });

    // --- 5. Testimonials Slider ---
    let currentSlide = 0;
    const dots = document.querySelectorAll('.dot');
    function showSlide(index) {
        const slides = document.querySelectorAll('.testimonial-card');
        slides.forEach(s => s.classList.remove('active'));
        dots.forEach(d => d.classList.remove('active'));
        if (slides[index]) slides[index].classList.add('active');
        if (dots[index]) dots[index].classList.add('active');
    }

    let slideTimer = setInterval(() => {
        const slides = document.querySelectorAll('.testimonial-card');
        if (slides.length > 0) {
            currentSlide = (currentSlide + 1) % slides.length;
            showSlide(currentSlide);
        }
    }, 5000);

    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            clearInterval(slideTimer);
            currentSlide = index;
            showSlide(currentSlide);
        });
    });

    // --- 6. Scroll to Top ---
    const scrollTopBtn = document.getElementById("scrollTopBtn");
    if (scrollTopBtn) {
        window.addEventListener("scroll", () => {
            if (window.scrollY > 500) scrollTopBtn.classList.add("show");
            else scrollTopBtn.classList.remove("show");
        });
        scrollTopBtn.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    // --- 7. Welcome Screen ---
    const welcomeScreen = document.getElementById('welcome-overlay');
    if (welcomeScreen) {
        setTimeout(() => {
            welcomeScreen.classList.add('hidden');
            document.body.style.overflow = 'auto';
        }, 3000);
    }

    // --- 8. Lightbox for Documents ---
    const lightbox = document.getElementById('doc-lightbox');
    if (lightbox) {
        const triggers = document.querySelectorAll('.doc-img-wrapper');
        triggers.forEach(t => {
            t.addEventListener('click', function () {
                const img = this.querySelector('img');
                const title = this.closest('.doc-card').querySelector('h4');
                document.getElementById('lightbox-image').src = img.src;
                document.getElementById('lightbox-caption').textContent = title.textContent;
                lightbox.style.display = 'flex';
                document.body.style.overflow = 'hidden';
            });
        });

        document.querySelector('.close-lightbox').addEventListener('click', () => {
            lightbox.style.display = 'none';
            document.body.style.overflow = 'auto';
        });

        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                lightbox.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
        });
    }

    attachVideoTriggers();
    initBASliders();
}

function initBASliders() {
    const baContainers = document.querySelectorAll('.ba-slider-container');
    baContainers.forEach(container => {
        const beforeImage = container.querySelector('.ba-before');
        const handle = container.querySelector('.ba-handle');
        let isDragging = false;

        const move = (clientX) => {
            const rect = container.getBoundingClientRect();
            let posX = clientX - rect.left;
            if (posX < 0) posX = 0;
            if (posX > rect.width) posX = rect.width;
            const percentage = (posX / rect.width) * 100;
            if (beforeImage) beforeImage.style.width = `${percentage}%`;
            if (handle) handle.style.left = `${percentage}%`;
        };

        container.addEventListener('mousedown', () => isDragging = true);
        window.addEventListener('mouseup', () => isDragging = false);
        container.addEventListener('mousemove', (e) => isDragging && move(e.clientX));
        container.addEventListener('touchstart', () => isDragging = true, { passive: true });
        window.addEventListener('touchend', () => isDragging = false);
        container.addEventListener('touchmove', (e) => isDragging && move(e.touches[0].clientX), { passive: true });
        container.addEventListener('click', (e) => move(e.clientX));
    });
}

function attachVideoTriggers() {
    const videoModal = document.getElementById('video-modal');
    const videoWrapper = videoModal ? videoModal.querySelector('.video-wrapper') : null;
    const triggers = document.querySelectorAll('.video-card-item, [data-video-url]');

    triggers.forEach(trigger => {
        trigger.onclick = function (e) {
            const rawUrl = this.getAttribute('data-video-url');
            if (!rawUrl || !videoModal || !videoWrapper) return;
            e.stopPropagation();

            videoWrapper.innerHTML = '';

            // Check if it's a local video file
            if (/\.(mp4|webm|mov)$/i.test(rawUrl)) {
                const videoEl = document.createElement('video');
                videoEl.src = rawUrl;
                videoEl.controls = true;
                videoEl.autoplay = true;
                videoEl.style.width = '100%';
                videoEl.style.height = '100%';
                videoWrapper.appendChild(videoEl);
            } else {
                // Otherwise treat as YouTube or other iframe source
                const ytMatch = rawUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
                const src = ytMatch ? `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0` : rawUrl;
                const iframe = document.createElement('iframe');
                iframe.src = src;
                iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
                iframe.allowFullscreen = true;
                iframe.style.width = iframe.style.height = '100%';
                videoWrapper.appendChild(iframe);
            }

            videoModal.style.display = 'flex';
            setTimeout(() => {
                videoModal.classList.add('open');
            }, 10);
            document.body.style.overflow = 'hidden';
        };
    });

    const closeBtn = videoModal ? videoModal.querySelector('.close-modal') : null;
    if (closeBtn) closeBtn.onclick = () => {
        videoModal.classList.remove('open');
        setTimeout(() => {
            videoModal.style.display = 'none';
            videoWrapper.innerHTML = ''; // Stop the video
        }, 400);
        document.body.style.overflow = 'auto';
    };

    // Close on click outside
    if (videoModal) {
        videoModal.onclick = (e) => {
            if (e.target === videoModal) closeBtn.onclick();
        };
    }
}

function initReveal() {
    const revealElements = document.querySelectorAll('[data-reveal]:not(.visible)');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                const delay = entry.target.dataset.delay;
                if (delay) {
                    entry.target.style.transitionDelay = `${delay}ms`;
                }
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    revealElements.forEach(el => revealObserver.observe(el));
}

// Start the loading process
document.addEventListener('DOMContentLoaded', loadSiteData);






