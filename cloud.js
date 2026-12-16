// R3D1 stores a 3x4 camera-to-scene transform for each frame. Its scale and
// translation include the decoding of the quantized camera-space coordinates.
function reconstruct(buffer) {
    const header = new DataView(buffer);
    const frames = header.getUint32(4, true);
    const count = header.getUint32(8, true);
    if (header.getUint32(0) !== 0x52334431 || !frames || !count ||
        12 + frames * 52 + count * 9 > buffer.byteLength) {
        throw new Error('Invalid scene header');
    }

    const positions = new Float32Array(count * 3);
    const colors = new Uint8Array(count * 3);
    const ends = new Uint32Array(frames);
    let offset = 12;
    let target = 0;
    for (let frame = 0; frame < frames; frame++) {
        const size = header.getUint32(offset, true) * 3;
        const pose = new Float32Array(buffer, offset + 4, 12);
        offset += 52;
        const points = new Uint16Array(buffer, offset, size);
        offset += points.byteLength;
        colors.set(new Uint8Array(buffer, offset, size), target);
        offset = (offset + size + 3) & ~3;

        for (let i = 0; i < size; i += 3) {
            const x = points[i], y = points[i + 1], z = points[i + 2];
            positions[target++] = pose[0] * x + pose[1] * y + pose[2] * z + pose[3];
            positions[target++] = pose[4] * x + pose[5] * y + pose[6] * z + pose[7];
            positions[target++] = pose[8] * x + pose[9] * y + pose[10] * z + pose[11];
        }
        ends[frame] = target / 3;
    }
    if (target !== positions.length || offset !== buffer.byteLength) throw new Error('Incomplete scene');
    return { positions, colors, ends };
}

function pointRenderer(canvas) {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false });
    if (!gl) return null;
    const program = gl.createProgram();
    function shader(type, source) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
    }
    shader(gl.VERTEX_SHADER, `
        attribute vec3 position, color;
        uniform vec3 right, up, toward;
        uniform vec2 scale, pan;
        uniform float diameter;
        varying vec3 rgb;
        void main() {
            float depth = dot(position, toward);
            float perspective = 1.0 - depth * 0.16;
            vec2 xy = vec2(dot(position, right), dot(position, up));
            gl_Position = vec4(xy * scale + pan * perspective, -depth * 0.35, perspective);
            gl_PointSize = diameter / perspective;
            rgb = color;
        }`);
    shader(gl.FRAGMENT_SHADER, `
        precision mediump float;
        varying vec3 rgb;
        void main() {
            vec2 p = gl_PointCoord - 0.5;
            if (dot(p,p) > 0.25) discard;
            gl_FragColor = vec4(rgb, 1.0);
        }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    const uniforms = {};
    for (const key of ['right', 'up', 'toward', 'scale', 'pan', 'diameter']) {
        uniforms[key] = gl.getUniformLocation(program, key);
    }
    function attribute(name, type) {
        const buffer = gl.createBuffer();
        const location = gl.getAttribLocation(program, name);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, 3, type, type === gl.UNSIGNED_BYTE, 0, 0);
        return data => {
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        };
    }
    const uploadPoints = attribute('position', gl.FLOAT);
    const uploadColors = attribute('color', gl.UNSIGNED_BYTE);

    return {
        upload(cloud) {
            uploadPoints(cloud.positions);
            uploadColors(cloud.colors);
        },
        draw(count, view) {
            const { yaw, pitch, zoom, x, y, pointSize } = view;
            const cos = Math.cos(yaw), sin = Math.sin(yaw);
            const cp = Math.cos(pitch), sp = Math.sin(pitch);
            const extent = Math.min(canvas.width / 1.55, canvas.height);
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
            gl.uniform3f(uniforms.right, cos, 0, -sin);
            gl.uniform3f(uniforms.up, -sin * sp, cp, -cos * sp);
            gl.uniform3f(uniforms.toward, sin * cp, sp, cos * cp);
            gl.uniform2f(uniforms.scale, extent * zoom / canvas.width, extent * zoom / canvas.height);
            gl.uniform2f(uniforms.pan, x * extent / canvas.width, y * extent / canvas.height);
            gl.uniform1f(uniforms.diameter, Math.max(1.6, pointSize * extent / 440 * Math.sqrt(zoom)));
            gl.drawArrays(gl.POINTS, 0, count);
        }
    };
}
