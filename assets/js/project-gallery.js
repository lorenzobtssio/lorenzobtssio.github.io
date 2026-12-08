(() => {
    const gallery = document.querySelector('.project-gallery');
    if (!gallery) return;

    const slides = [...gallery.querySelectorAll('.gallery-slide')];
    const thumbnails = [...gallery.querySelectorAll('.gallery-thumb')];
    const previousButton = gallery.querySelector('.gallery-arrow-previous');
    const nextButton = gallery.querySelector('.gallery-arrow-next');
    const counter = gallery.querySelector('.gallery-count');
    const caption = gallery.querySelector('.gallery-caption');
    const video = gallery.querySelector('.gallery-slide video');
    const videoFallback = gallery.querySelector('.video-fallback');
    const lightbox = document.createElement('div');
    lightbox.className = 'image-lightbox';
    lightbox.hidden = true;
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', `Aperçu de ${gallery.dataset.projectName || 'la capture du projet'}`);
    lightbox.innerHTML = `
        <button class="lightbox-close" type="button" aria-label="Fermer l’aperçu">
            <i class="bi bi-x-lg" aria-hidden="true"></i>
        </button>
        <img alt="">
        <p class="lightbox-caption"></p>`;
    document.body.append(lightbox);

    const lightboxImage = lightbox.querySelector('img');
    const lightboxCaption = lightbox.querySelector('.lightbox-caption');
    const lightboxClose = lightbox.querySelector('.lightbox-close');
    let lastImageButton = null;
    const defaultCaptions = [
        'Connexion sécurisée au portail Mycelium Hub',
        'Vue d’ensemble des applications sur le tableau de bord',
        'Démonstration vidéo de l’utilisation de Mycelium Hub'
    ];
    const captions = slides.map((slide, index) => slide.dataset.caption || defaultCaptions[index] || `Média ${index + 1}`);
    let activeIndex = 0;
    let pointerStartX = null;
    const supportsH264 = video?.dataset.codec === 'h264'
        && video.canPlayType('video/mp4; codecs="avc1.42E01E, mp4a.40.2"') !== '';

    video?.addEventListener('error', () => {
        videoFallback.hidden = false;
        video.controls = false;
    });

    video?.addEventListener('loadedmetadata', () => {
        videoFallback.hidden = true;
        video.controls = true;
        if (slides[activeIndex].contains(video)) {
            video.muted = true;
            video.play().catch(() => {});
        }
    });

    function showSlide(index) {
        activeIndex = (index + slides.length) % slides.length;

        slides.forEach((slide, slideIndex) => {
            const isActive = slideIndex === activeIndex;
            slide.hidden = !isActive;
            const video = slide.querySelector('video');
            if (!isActive) video?.pause();
            else if (video && video.readyState === 0) {
                if (!supportsH264) {
                    videoFallback.hidden = false;
                    video.controls = false;
                } else {
                    videoFallback.hidden = true;
                    video.controls = true;
                    video.load();
                }
            }
            if (isActive && video && supportsH264) {
                video.muted = true;
                video.play().catch(() => {});
            }
        });

        thumbnails.forEach((thumbnail, thumbnailIndex) => {
            thumbnail.setAttribute('aria-pressed', String(thumbnailIndex === activeIndex));
        });

        counter.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
        caption.textContent = captions[activeIndex];
    }

    previousButton.addEventListener('click', () => showSlide(activeIndex - 1));
    nextButton.addEventListener('click', () => showSlide(activeIndex + 1));
    thumbnails.forEach((thumbnail, index) => {
        thumbnail.addEventListener('click', () => showSlide(index));
    });

    function closeLightbox() {
        if (lightbox.hidden) return;
        lightbox.hidden = true;
        document.body.style.overflow = '';
        lastImageButton?.focus();
    }

    gallery.querySelectorAll('.gallery-image-button').forEach(button => {
        button.addEventListener('click', () => {
            const image = button.querySelector('img');
            if (!image) return;

            lastImageButton = button;
            lightboxImage.src = image.currentSrc || image.src;
            lightboxImage.alt = image.alt;
            lightboxCaption.textContent = image.alt;
            lightbox.hidden = false;
            document.body.style.overflow = 'hidden';
            lightboxClose.focus();
        });
    });

    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', event => {
        if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeLightbox();
    });

    gallery.addEventListener('keydown', event => {
        if (event.target.closest('button, video')) return;
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            showSlide(activeIndex - 1);
        }
        if (event.key === 'ArrowRight') {
            event.preventDefault();
            showSlide(activeIndex + 1);
        }
    });

    const stage = gallery.querySelector('.gallery-stage');
    stage.addEventListener('pointerdown', event => {
        if (event.target.closest('button, video')) return;
        pointerStartX = event.clientX;
    });

    stage.addEventListener('pointerup', event => {
        if (pointerStartX === null) return;
        const distance = event.clientX - pointerStartX;
        pointerStartX = null;
        if (Math.abs(distance) < 48) return;
        showSlide(activeIndex + (distance < 0 ? 1 : -1));
    });

    stage.addEventListener('pointercancel', () => {
        pointerStartX = null;
    });
})();
