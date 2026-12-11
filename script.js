function initNavigation() {
    const header = document.querySelector('.site-header');
    const toggle = header.querySelector('.menu-toggle');
    const nav = header.querySelector('nav');
    const links = [...nav.querySelectorAll('a')];
    const sections = links.map(link => document.querySelector(link.hash));
    const mobile = window.matchMedia('(max-width: 940px)');

    function setMenu(open) {
        header.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', open);
        toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
        nav.inert = mobile.matches && !open;
    }

    toggle.hidden = false;
    toggle.addEventListener('click', () => setMenu(!header.classList.contains('open')));
    mobile.addEventListener('change', () => setMenu(false));
    document.addEventListener('click', event => {
        if (header.classList.contains('open') && !toggle.contains(event.target)) setMenu(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && header.classList.contains('open')) {
            setMenu(false);
            toggle.focus();
        }
    });
    header.addEventListener('focusout', event => {
        if (!header.contains(event.relatedTarget)) setMenu(false);
    });
    setMenu(false);

    let active;
    function updateHeader() {
        header.classList.toggle('solid', window.scrollY > 32);
        const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
        const threshold = Math.min(240, window.innerHeight * .33);
        const section = atEnd ? sections.at(-1) : sections.findLast(el => el.getBoundingClientRect().top <= threshold);
        if (!section || active === section) return;
        active = section;
        links.forEach((link, i) => {
            if (sections[i] === active) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
    }

    window.addEventListener('scroll', updateHeader, { passive: true });
    window.addEventListener('resize', updateHeader);
    updateHeader();
}

function onSwipe(element, move) {
    let start;
    element.addEventListener('pointerdown', event => {
        start = event.pointerType === 'touch' && event.isPrimary ? event : null;
    });
    element.addEventListener('pointercancel', () => { start = null; });
    element.addEventListener('pointerup', event => {
        if (!start || start.pointerId !== event.pointerId) return;
        const dx = event.clientX - start.clientX;
        const dy = event.clientY - start.clientY;
        start = null;
        if (Math.abs(dx) > Math.max(45, Math.abs(dy))) move(dx < 0 ? 1 : -1);
    });
}

function initScenes() {
    const controls = document.querySelector('.scene-controls');
    const scenes = [...document.querySelectorAll('.scenes img')];
    const labels = ['Custom home', 'Kitchen remodel', 'Outdoor living'];
    let current = 0;

    async function changeScene(step) {
        current = (current + step + scenes.length) % scenes.length;
        const next = scenes[current];
        if (!next.src) next.src = next.dataset.src;
        try {
            await next.decode();
        } catch {
            if (next === scenes[current]) {
                current = scenes.findIndex(image => image.classList.contains('active'));
                document.getElementById('scene-label').textContent = 'Illustration unavailable.';
            }
            return;
        }
        if (next !== scenes[current]) return;
        scenes.forEach(image => image.classList.toggle('active', image === next));
        document.getElementById('scene-number').textContent = String(current + 1).padStart(2, '0');
        controls.style.setProperty('--progress', (current + 1) / scenes.length * 100 + '%');
        document.getElementById('scene-label').textContent =
            `${labels[current]} illustration, ${current + 1} of ${scenes.length}`;
    }

    controls.hidden = false;
    controls.querySelector('.prev').addEventListener('click', () => changeScene(-1));
    controls.querySelector('.next').addEventListener('click', () => changeScene(1));
    onSwipe(document.querySelector('.hero'), changeScene);
}

function initProjects() {
    const expand = document.querySelector('.expand');
    const more = document.getElementById('more-projects');
    const label = expand.querySelector('span');
    const initialLabel = label.textContent;
    more.hidden = true;
    expand.hidden = false;
    expand.addEventListener('click', () => {
        more.hidden = !more.hidden;
        expand.setAttribute('aria-expanded', !more.hidden);
        label.textContent = more.hidden ? initialLabel : 'Show fewer projects';
        if (!more.hidden && more.getBoundingClientRect().top > window.innerHeight * .8) {
            more.scrollIntoView({ block: 'start' });
        }
    });
}

function initAlbums() {
    const viewer = document.querySelector('.viewer');
    if (!viewer.showModal) return;

    const albums = {
        deck: [
            'The upstairs back door before deck construction',
            'A covered deck with wire mesh railings and stairs to the yard',
        ],
        bench: [
            'A wood frame follows the angles of the kitchen bay window',
            'Storage drawers fitted beneath the unfinished seat',
            'The finished black bench above the checkerboard floor',
        ],
        windows: [
            'Original windows and weathered blue siding',
            'Preparing the openings for the new windows',
            'New windows in place at dusk',
            'Vertical wood siding and white window trim',
        ],
        porch: [
            'Weathered porch boards and railing before refinishing',
            'Bare wood ready for stain',
            'Fresh reddish-brown stain on the porch and railing',
        ],
        shed: [
            'The first wall raised on the shed floor',
            'Loft and roof framing seen through the doorway',
            'A gray shed with a gambrel roof and white trim',
        ],
        floor: [
            'Measuring the floor over the new underlayment',
            'The first planks laid along the wall',
            'Staggered rows extending toward the fireplace',
            'Flooring fitted around the white brick fireplace',
            'New planks extending across the bedroom',
            'A thumbs-up over the newly laid floor',
            'Fitting white baseboards along the wall',
        ],
        pond: [
            'The shallow garden pond before work began',
            'A waterfall feeding the new stone-lined pond',
        ],
        garage: [
            'The garage exterior stripped back to the sheathing',
            'Yellow lap siding and new trim above the garage doors',
        ],
    };

    const photos = viewer.querySelector('.photos');
    const caption = viewer.querySelector('figcaption');
    const thumbs = viewer.querySelector('.thumbnails');
    const photo = new Image();
    photo.alt = ''; // The visible caption describes the photo.
    photos.append(photo);
    let current = 0;

    function show(index) {
        const count = thumbs.children.length;
        current = (index + count) % count;
        const selected = thumbs.children[current];
        photo.src = selected.firstElementChild.src;
        caption.textContent = `${current + 1} of ${count}  ·  ${selected.dataset.caption}`;
        for (const button of thumbs.children) {
            button.setAttribute('aria-pressed', button === selected);
        }
        if (thumbs.contains(document.activeElement)) selected.focus();
        selected.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }

    document.querySelectorAll('.project').forEach(link => {
        const key = link.dataset.project;
        const title = link.querySelector('h3').textContent;
        const count = albums[key].length;
        const badge = document.createElement('span');
        badge.className = 'photo-count';
        badge.textContent = count;
        link.append(badge);
        link.setAttribute('aria-label', `${title}, ${count} photos`);
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', event => {
            if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            viewer.querySelector('#album-title').textContent = title;
            viewer.classList.toggle('landscape', ['deck', 'bench', 'windows', 'garage'].includes(key));
            thumbs.replaceChildren(...albums[key].map((description, index) => {
                const button = document.createElement('button');
                button.type = 'button';
                button.dataset.caption = description;
                button.setAttribute('aria-label', `Show photo ${index + 1}, ${description}`);
                const image = new Image();
                image.src = `assets/projects/${key}-${index + 1}.webp`;
                image.alt = '';
                button.append(image);
                button.addEventListener('click', () => show(index));
                return button;
            }));
            show(0);
            viewer.showModal();
            thumbs.scrollLeft = 0;
        });
    });

    viewer.querySelector('.prev').addEventListener('click', () => show(current - 1));
    viewer.querySelector('.next').addEventListener('click', () => show(current + 1));
    viewer.querySelector('.close').addEventListener('click', () => viewer.close());
    viewer.addEventListener('click', event => {
        if (event.target !== viewer) return;
        const { left, right, top, bottom } = viewer.getBoundingClientRect();
        const { clientX: x, clientY: y } = event;
        if (x < left || x > right || y < top || y > bottom) viewer.close();
    });
    viewer.addEventListener('keydown', event => {
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        show(current + (event.key === 'ArrowRight' ? 1 : -1));
    });

    onSwipe(photos, step => show(current + step));
}

document.getElementById('year').textContent = new Date().getFullYear();
initNavigation();
initScenes();
initProjects();
initAlbums();
