const links = Array.from(document.querySelectorAll('.nav-links a'));
const sections = links.map(link => document.querySelector(link.hash));

function highlightSection() {
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
    const active = atBottom
        ? sections.length - 1
        : sections.findLastIndex(section => section.getBoundingClientRect().top <= 72);
    links.forEach((link, index) => {
        if (index === active) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
    });
}

window.addEventListener('scroll', highlightSection, { passive: true });
highlightSection();

const comparison = document.querySelector('.comparison');
const slider = comparison.querySelector('input');
const baseline = document.querySelector('#baseline');
const original = document.querySelector('#original');
const restored = document.querySelector('#restored');
const scenes = document.querySelectorAll('.scenes button');

function updateBaseline() {
    original.src = `assets/demo/${comparison.dataset.scene}-${baseline.value}.png`;
    original.alt = baseline.selectedOptions[0].textContent;
}

scenes.forEach(button => {
    button.addEventListener('click', () => {
        for (const scene of scenes) scene.setAttribute('aria-pressed', String(scene === button));
        comparison.dataset.scene = button.dataset.scene;
        restored.src = button.querySelector('img').src;
        updateBaseline();
        highlightSection();
    });
});

baseline.addEventListener('change', updateBaseline);
slider.addEventListener('input', () => {
    comparison.style.setProperty('--split', `${slider.value}%`);
});
