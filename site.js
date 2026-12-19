const presets = {
    lounge: { yaw: -0.32, pitch: 0.35, zoom: 1.19, x: 0.02, y: 0.12, pointSize: 3.5 },
    arcade: { yaw: -0.38, pitch: 0.26, zoom: 1.35, x: 0, y: 0, pointSize: 3.4 },
    dome: { yaw: -0.42, pitch: 0.34, zoom: 0.8, x: 0.32, y: 0.06, pointSize: 2.9 },
    desk: { yaw: -0.38, pitch: 0.34, zoom: 0.95, x: 0.45, y: 0.07, pointSize: 2.85 },
    junction: { yaw: -0.35, pitch: 0.52, zoom: 1.07, x: 0, y: 0.09, pointSize: 3.1 }
};

const viewer = document.querySelector('.viewer');
const inputPair = viewer.querySelector('.input-pair');
const panes = viewer.querySelector('.panes');
const panels = Array.from(panes.children, pane => ({
    quality: pane.dataset.quality,
    canvas: pane.querySelector('canvas'),
    poster: pane.querySelector('img'),
    input: inputPair.querySelector(`[data-quality="${pane.dataset.quality}"] .input-frame`),
    count: pane.querySelector('.scene-info span')
}));
const message = document.querySelector('#message');
const slider = document.querySelector('#frame');
const play = document.querySelector('#play');
const progress = document.querySelector('#progress');
const expand = document.querySelector('#expand');
const scenes = document.querySelectorAll('.scenes button');
let current, view, frameCount, request, animation;

// Each input sheet packs the sampled frames left to right in six columns.
const columns = 6;
function showInputs(number) {
    const rows = Math.ceil(frameCount / columns);
    const x = (number - 1) % columns;
    const y = Math.floor((number - 1) / columns);
    inputPair.style.setProperty('--frame-x', x * 100 / (columns - 1) + '%');
    inputPair.style.setProperty('--frame-y', y * 100 / Math.max(1, rows - 1) + '%');
}

function setInputZoom(enlarged) {
    viewer.classList.toggle('show-inputs', enlarged);
    for (const { input, quality } of panels) {
        input.setAttribute('aria-pressed', String(enlarged));
        input.title = enlarged ? 'Return to point clouds' : 'Enlarge both inputs';
        input.setAttribute('aria-label', quality.toUpperCase() + ' input. ' + input.title);
    }
}

async function loadInputs(id, signal) {
    const sheets = panels.map(({ quality }) => {
        const image = new Image();
        image.src = 'assets/inputs/' + id + '-' + quality + '.webp';
        return image;
    });
    try {
        await Promise.all(sheets.map(image => image.decode()));
        return sheets;
    } catch (error) {
        if (!signal.aborted) console.warn('Could not load input frames', id, error);
        return null;
    }
}

function draw() {
    if (!frameCount) return;
    for (const panel of panels) {
        panel.renderer.draw(panel.ends[slider.valueAsNumber - 1], view);
    }
}

new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 2);
    for (const { canvas } of panels) {
        canvas.width = Math.round(canvas.clientWidth * ratio);
        canvas.height = Math.round(canvas.clientHeight * ratio);
    }
    draw();
}).observe(panes);

function showFrame(number) {
    slider.value = number;
    showInputs(number);
    progress.textContent = number + ' / ' + frameCount;
    for (const panel of panels) {
        panel.count.textContent = panel.ends[number - 1].toLocaleString('en-US') + ' points';
    }
    draw();
}

function pause() {
    cancelAnimationFrame(animation);
    animation = null;
    play.setAttribute('aria-label', 'Play reconstruction');
}

function replay() {
    if (slider.valueAsNumber === frameCount) showFrame(1);
    play.setAttribute('aria-label', 'Pause reconstruction');
    const start = performance.now();
    const first = slider.valueAsNumber;
    function tick(now) {
        const next = Math.min(frameCount, first + Math.floor((now - start) * frameCount / 5500));
        if (next > slider.valueAsNumber) showFrame(next);
        if (next === frameCount) pause();
        else animation = requestAnimationFrame(tick);
    }
    animation = requestAnimationFrame(tick);
}

function resetView() {
    view = { ...presets[current.dataset.scene] };
    draw();
}

async function downloadScene(id, controller, onChunk) {
    const { signal } = controller;
    // Limit idle time, so a slow connection can still finish a large scene.
    const abort = () => controller.abort();
    let timer = setTimeout(abort, 15000);
    try {
        const response = await fetch('assets/scenes/' + id + '.bin', { signal });
        if (!response.ok) throw new Error('Scene unavailable: HTTP ' + response.status);
        if (!response.body) return await response.arrayBuffer();

        const reader = response.body.getReader();
        const chunks = [];
        while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            if (signal.aborted) return;
            clearTimeout(timer);
            timer = setTimeout(abort, 15000);
            chunks.push(value);
            onChunk(value.byteLength);
        }
        return new Blob(chunks).arrayBuffer();
    } finally {
        clearTimeout(timer);
    }
}

async function selectScene(button, autoplay = true) {
    request?.abort();
    const controller = new AbortController();
    request = controller;
    pause();
    current = button;
    const id = button.dataset.scene;
    setInputZoom(false);
    scenes.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    for (const panel of panels) {
        panel.input.hidden = true;
        panel.input.style.backgroundImage = '';
        panel.poster.src = 'assets/scenes/' + id + '-' + panel.quality + '.webp';
        panel.poster.hidden = false;
        panel.canvas.style.visibility = 'hidden';
        panel.count.textContent = '';
    }
    progress.textContent = '';
    slider.disabled = play.disabled = true;
    frameCount = 0;
    message.textContent = 'Loading point clouds…';
    if (panels.some(panel => !panel.renderer)) {
        message.textContent = 'Enable WebGL to explore these point clouds.';
        return;
    }

    try {
        let received = 0;
        function onChunk(size) {
            received += size;
            message.textContent = 'Loading point clouds · ' + (received / 1e6).toFixed(2) + ' MB';
        }
        const inputs = loadInputs(id, controller.signal);
        const buffers = await Promise.all(panels.map(panel =>
            downloadScene(id + '-' + panel.quality, controller, onChunk)
        ));
        if (request !== controller) return;
        if (controller.signal.aborted) throw new Error('Scene download timed out');
        const clouds = buffers.map(reconstruct);
        if (clouds[0].ends.length !== clouds[1].ends.length) throw new Error('Frame counts differ');
        panels.forEach((panel, i) => {
            panel.renderer.upload(clouds[i]);
            panel.ends = clouds[i].ends;
        });
        slider.max = frameCount = clouds[0].ends.length;
        slider.disabled = play.disabled = false;
        for (const panel of panels) {
            panel.poster.hidden = true;
            panel.canvas.style.visibility = 'visible';
        }
        message.textContent = '';
        view = { ...presets[id] };
        showFrame(autoplay ? 1 : frameCount);
        if (autoplay) replay();

        const sheets = await inputs;
        if (request !== controller) return;
        if (!sheets) {
            message.textContent = 'Input frames unavailable. Select the scene again to retry.';
            return;
        }
        const rows = Math.ceil(frameCount / columns);
        const ratios = sheets.map(sheet => (sheet.naturalWidth / columns) / (sheet.naturalHeight / rows));
        inputPair.classList.toggle('wide', ratios.some(ratio => ratio > 2));
        panels.forEach(({ input }, i) => {
            const sheet = sheets[i];
            input.style.setProperty('--ratio', ratios[i]);
            input.style.backgroundSize = columns * 100 + '% ' + rows * 100 + '%';
            input.style.backgroundImage = 'url("' + sheet.src + '")';
            input.hidden = false;
        });
    } catch (error) {
        if (request !== controller) return;
        console.error('Could not load scene', id, error);
        if (location.protocol === 'file:') {
            message.textContent = 'Serve this page over HTTP to load the point cloud.';
        } else if (controller.signal.aborted) {
            message.textContent = 'Download stalled. Select the scene again to retry.';
        } else {
            message.textContent = 'Could not load this scene. Select it again to retry.';
        }
        controller.abort();
    }
}

scenes.forEach(button => button.addEventListener('click', () => selectScene(button)));
play.addEventListener('click', () => animation ? pause() : replay());
slider.addEventListener('input', () => {
    pause();
    showFrame(slider.valueAsNumber);
});
document.querySelector('#reset').addEventListener('click', () => {
    setInputZoom(false);
    resetView();
});
expand.hidden = !document.fullscreenEnabled;
expand.addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : viewer.requestFullscreen());
document.addEventListener('fullscreenchange', () => {
    expand.title = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
    expand.setAttribute('aria-label', expand.title);
});

const pointers = new Map();
function rotate(dx, dy) {
    view.yaw -= dx;
    view.pitch = Math.min(1.55, Math.max(-1.55, view.pitch + dy));
    draw();
}
function zoom(factor) {
    view.zoom = Math.min(6, Math.max(0.3, view.zoom * factor));
    draw();
}
function separation() {
    const [a, b] = pointers.values();
    return Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY));
}
panes.addEventListener('pointerdown', event => {
    panes.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, event);
});
panes.addEventListener('lostpointercapture', event => pointers.delete(event.pointerId));
panes.addEventListener('pointermove', event => {
    const previous = pointers.get(event.pointerId);
    if (!previous || !frameCount) return;
    const distance = pointers.size === 2 && separation();
    pointers.set(event.pointerId, event);
    if (distance) zoom(separation() / distance);
    else rotate((event.clientX - previous.clientX) * 0.008, (event.clientY - previous.clientY) * 0.008);
});
panes.addEventListener('wheel', event => {
    if (!frameCount) return;
    event.preventDefault();
    zoom(Math.exp(-event.deltaY * (event.deltaMode ? 0.04 : 0.0015)));
}, { passive: false });
viewer.addEventListener('keydown', event => {
    if (event.key === 'Escape') setInputZoom(false);
});
panes.addEventListener('keydown', event => {
    if (!frameCount) return;
    switch (event.key) {
        case 'ArrowLeft': rotate(-0.1, 0); break;
        case 'ArrowRight': rotate(0.1, 0); break;
        case 'ArrowUp': rotate(0, 0.1); break;
        case 'ArrowDown': rotate(0, -0.1); break;
        case '+': case '=': zoom(1.15); break;
        case '-': zoom(1 / 1.15); break;
        case 'Home': resetView(); break;
        default: return;
    }
    event.preventDefault();
});
function startViewer() {
    try {
        for (const panel of panels) {
            if (!panel.renderer) panel.renderer = pointRenderer(panel.canvas);
        }
    } catch (error) {
        console.error('Could not start the 3D viewer', error);
        message.textContent = 'Could not start the 3D viewer. Reload the page to retry.';
        return;
    }
    selectScene(current || scenes[0], false);
}

for (const panel of panels) {
    panel.input.addEventListener('click', () => setInputZoom(!viewer.classList.contains('show-inputs')));
    panel.canvas.addEventListener('webglcontextlost', event => {
        event.preventDefault();
        panel.renderer = null;
        selectScene(current, false);
    });
    panel.canvas.addEventListener('webglcontextrestored', startViewer);
}

clearTimeout(startupTimer);
if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        startViewer();
    }, { rootMargin: '600px 0px' });
    observer.observe(viewer);
} else {
    startViewer();
}

const copyCitation = document.querySelector('#copy-citation');
copyCitation.hidden = false;
copyCitation.addEventListener('click', async () => {
    const bibtex = document.querySelector('#bibtex');
    try {
        await navigator.clipboard.writeText(bibtex.textContent);
        copyCitation.textContent = 'Copied';
    } catch {
        window.getSelection().selectAllChildren(bibtex);
        copyCitation.textContent = 'Selected — copy manually';
    }
    setTimeout(() => { copyCitation.textContent = 'Copy BibTeX'; }, 2500);
});
