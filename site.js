const presets = {
    hallway: { yaw: -0.55, pitch: 0.49, zoom: 1.07, x: 0.05, y: 0.025, pointSize: 2.85 },
    store:   { yaw: -0.52, pitch: 0.34, zoom: 0.68, x: 0,    y: 0.12,  pointSize: 2.15 },
    dome:    { yaw: -0.57, pitch: 0.32, zoom: 0.96, x: 0.02, y: 0.16,  pointSize: 2.25 },
    street:  { yaw:  0.82, pitch: 0.31, zoom: 1.04, x: 0.02, y: 0.14,  pointSize: 2.2 },
    coffee:  { yaw:  0.25, pitch: 0.32, zoom: 0.99, x: 0.02, y: -0.01, pointSize: 2.3 }
};

const viewer = document.querySelector('.viewer');
const canvas = viewer.querySelector('canvas');
const poster = document.querySelector('#poster');
const message = document.querySelector('#message');
const slider = document.querySelector('#frame');
const play = document.querySelector('#play');
const progress = document.querySelector('#progress');
const count = document.querySelector('#count');
const expand = document.querySelector('#expand');
const scenes = document.querySelectorAll('.scenes button');
let renderer = pointRenderer(canvas);
let current, view, ends, request, animation;

function draw() {
    if (ends) renderer.draw(ends[slider.valueAsNumber - 1], view);
}

new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    draw();
}).observe(canvas);

function showFrame(number) {
    slider.value = number;
    progress.textContent = number + ' / ' + ends.length;
    count.textContent = ends[number - 1].toLocaleString('en-US') + ' points';
    draw();
}

function pause() {
    cancelAnimationFrame(animation);
    animation = null;
    play.setAttribute('aria-label', 'Play reconstruction');
}

function replay() {
    if (slider.valueAsNumber === ends.length) showFrame(1);
    play.setAttribute('aria-label', 'Pause reconstruction');
    const start = performance.now();
    const first = slider.valueAsNumber;
    function tick(now) {
        const next = Math.min(ends.length, first + Math.floor((now - start) * ends.length / 5500));
        if (next > slider.valueAsNumber) showFrame(next);
        if (next === ends.length) pause();
        else animation = requestAnimationFrame(tick);
    }
    animation = requestAnimationFrame(tick);
}

function resetView() {
    view = { ...presets[current.dataset.scene] };
    draw();
}

async function selectScene(button, autoplay = true) {
    request?.abort();
    request = new AbortController();
    const { signal } = request;
    pause();
    current = button;
    const id = button.dataset.scene;
    scenes.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    document.querySelector('#scene-name').textContent = button.querySelector('span').firstChild.textContent;
    poster.src = button.querySelector('img').src;
    poster.hidden = false;
    canvas.style.visibility = 'hidden';
    count.textContent = progress.textContent = '';
    slider.disabled = play.disabled = true;
    ends = null;
    message.textContent = 'Loading point cloud…';
    if (!renderer) {
        message.textContent = 'Enable WebGL to explore this point cloud.';
        return;
    }

    try {
        const response = await fetch('assets/scenes/' + id + '.bin', { signal });
        if (!response.ok) throw new Error('Scene unavailable');
        const bytes = await response.arrayBuffer();
        if (signal.aborted) return;
        const cloud = reconstruct(bytes);
        renderer.upload(cloud);
        slider.max = cloud.ends.length;
        slider.disabled = play.disabled = false;
        poster.hidden = true;
        canvas.style.visibility = 'visible';
        message.textContent = '';
        resetView();
        ends = cloud.ends;
        showFrame(autoplay ? 1 : ends.length);
        if (autoplay) replay();
    } catch (error) {
        if (signal.aborted) return;
        message.textContent = location.protocol === 'file:'
            ? 'Serve this page over HTTP to load the point cloud.'
            : 'Could not load this scene. Select it again to retry.';
    }
}

scenes.forEach(button => button.addEventListener('click', () => selectScene(button)));
play.addEventListener('click', () => animation ? pause() : replay());
slider.addEventListener('input', () => {
    pause();
    showFrame(slider.valueAsNumber);
});
document.querySelector('#reset').addEventListener('click', resetView);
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
canvas.addEventListener('pointerdown', event => {
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, event);
});
canvas.addEventListener('lostpointercapture', event => pointers.delete(event.pointerId));
canvas.addEventListener('pointermove', event => {
    const previous = pointers.get(event.pointerId);
    if (!previous || !ends) return;
    const distance = pointers.size === 2 && separation();
    pointers.set(event.pointerId, event);
    if (distance) zoom(separation() / distance);
    else rotate((event.clientX - previous.clientX) * 0.008, (event.clientY - previous.clientY) * 0.008);
});
canvas.addEventListener('wheel', event => {
    event.preventDefault();
    zoom(Math.exp(-event.deltaY * (event.deltaMode ? 0.04 : 0.0015)));
}, { passive: false });
canvas.addEventListener('keydown', event => {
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
canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    renderer = null;
    selectScene(current, false);
});
canvas.addEventListener('webglcontextrestored', () => {
    renderer = pointRenderer(canvas);
    selectScene(current, false);
});

selectScene(scenes[0], false);
