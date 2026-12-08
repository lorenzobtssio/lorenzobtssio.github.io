(() => {
    const navMarkup = `
        <div class="pill-nav-container">
            <nav class="pill-nav" aria-label="Navigation principale">
                <a class="nav-avatar" href="index.html#page-top" aria-label="Accueil">
                    <img src="assets/img/profile.png" alt="Lorenzo Pace">
                </a>
                <ul class="nav-links">
                    <li class="nav-indicator" aria-hidden="true"></li>
                    <li><a href="index.html#page-top" data-nav-section="page-top">Accueil</a></li>
                    <li><a href="index.html#apropos" data-nav-section="apropos">À propos</a></li>
                    <li><a href="index.html#competences" data-nav-section="competences">Compétences</a></li>
                    <li><a href="index.html#projets-travail" data-nav-section="projets-travail">Projets Travail</a></li>
                    <li><a href="index.html#projets-ecole" data-nav-section="projets-ecole">Projets École</a></li>
                    <li><a href="index.html#synthese" data-nav-section="synthese">Épreuve E5</a></li>
                </ul>
                <div class="contact-menu-wrap">
                    <button class="btn-nav-action" type="button" aria-expanded="false" aria-controls="contact-menu">
                        Contact <i class="bi bi-chevron-down" aria-hidden="true"></i>
                    </button>
                    <div class="contact-menu" id="contact-menu" aria-label="Me retrouver et me contacter" inert>
                        <a class="contact-menu-link" href="https://github.com/lorenzobtssio" target="_blank" rel="noopener noreferrer">
                            <i class="bi bi-github" aria-hidden="true"></i><span>GitHub</span><i class="bi bi-arrow-up-right" aria-hidden="true"></i>
                        </a>
                        <!--
                        <span class="contact-menu-link is-unavailable" aria-disabled="true" title="Lien de profil à renseigner">
                            <i class="bi bi-instagram" aria-hidden="true"></i><span>Instagram</span><small>lorenzo_8.3</small>
                        </span>
                        -->
                        <a class="contact-menu-link" href="https://www.linkedin.com/in/lorenzo-921264361/" target="_blank" rel="noopener noreferrer">
                            <i class="bi bi-linkedin" aria-hidden="true"></i><span>LinkedIn</span><i class="bi bi-arrow-up-right" aria-hidden="true"></i>
                        </a>
                        <!--
                        <span class="contact-menu-link is-unavailable" aria-disabled="true" title="Lien de profil à renseigner">
                            <i class="bi bi-tiktok" aria-hidden="true"></i><span>TikTok</span><small>Lien à renseigner</small>
                        </span>
                        -->
                        <a class="contact-menu-link" href="mailto:contact@lorenzopace.fr">
                            <i class="bi bi-envelope" aria-hidden="true"></i><span>Gmail</span><i class="bi bi-arrow-up-right" aria-hidden="true"></i>
                        </a>
                    </div>
                </div>
            </nav>
        </div>`;

    document.body.insertAdjacentHTML('afterbegin', navMarkup);

    const contactMenuWrap = document.querySelector('.contact-menu-wrap');
    const contactButton = contactMenuWrap?.querySelector('.btn-nav-action');
    const contactMenu = contactMenuWrap?.querySelector('.contact-menu');

    function setContactMenuOpen(isOpen) {
        if (!contactButton || !contactMenu) return;

        contactButton.setAttribute('aria-expanded', String(isOpen));
        contactMenu.inert = !isOpen;
        contactMenu.classList.toggle('is-open', isOpen);
    }

    contactButton?.addEventListener('click', () => {
        setContactMenuOpen(contactButton.getAttribute('aria-expanded') !== 'true');
    });

    contactMenuWrap?.addEventListener('click', event => {
        if (event.target.closest('a')) setContactMenuOpen(false);
    });

    document.addEventListener('click', event => {
        if (!contactMenuWrap?.contains(event.target)) setContactMenuOpen(false);
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            setContactMenuOpen(false);
            contactButton?.focus();
        }
    });

    const links = [...document.querySelectorAll('[data-nav-section]')];
    const indicator = document.querySelector('.nav-indicator');
    const navLinks = document.querySelector('.nav-links');
    const pageName = location.pathname.split('/').pop() || 'index.html';
    const sectionByPage = {
        'projet-myceliumhub.html': 'projets-travail',
        'projet-crft.html': 'projets-travail',
        'projet-gsb.html': 'projets-ecole',
        'projet-osaquizz.html': 'projets-ecole',
        'projet-nolark.html': 'projets-ecole',
        'projet-chocolatein.html': 'projets-ecole',
        'epreuve-e5.html': 'synthese'
    };
    const isHomePage = pageName === 'index.html';
    let activeSection = '';

    function activate(sectionId) {
        if (!indicator) return;

        const activeLink = links.find(link => link.dataset.navSection === sectionId);
        if (!activeLink) return;

        const sectionChanged = activeSection !== sectionId;
        if (sectionChanged) {
            activeSection = sectionId;
            links.forEach(link => {
                const isActive = link === activeLink;
                link.classList.toggle('is-active', isActive);
                if (isActive) link.setAttribute('aria-current', 'location');
                else link.removeAttribute('aria-current');
            });
        }

        const linkRect = activeLink.getBoundingClientRect();
        const listRect = navLinks.getBoundingClientRect();
        const linkLeft = linkRect.left - listRect.left + navLinks.scrollLeft;
        indicator.style.left = `${linkLeft}px`;
        indicator.style.top = `${linkRect.top - listRect.top + navLinks.scrollTop}px`;
        indicator.style.width = `${linkRect.width}px`;
        indicator.style.height = `${linkRect.height}px`;
        indicator.classList.add('is-visible');

        if (sectionChanged && navLinks.scrollWidth > navLinks.clientWidth) {
            navLinks.scrollTo({
                left: linkLeft - (navLinks.clientWidth - linkRect.width) / 2,
                behavior: 'smooth'
            });
        }
    }

    function updateFromScroll() {
        if (!isHomePage) {
            activate(sectionByPage[pageName] || 'page-top');
            return;
        }

        const visibleAnchor = ['apropos', 'competences', 'projets-travail', 'projets-ecole', 'synthese']
            .map(id => document.getElementById(id))
            .filter(section => section && section.getBoundingClientRect().top <= window.innerHeight * 0.4)
            .at(-1);

        activate(visibleAnchor?.id || 'page-top');
    }

    window.addEventListener('scroll', updateFromScroll, { passive: true });
    window.addEventListener('resize', updateFromScroll);
    window.addEventListener('load', updateFromScroll, { once: true });
    updateFromScroll();
})();