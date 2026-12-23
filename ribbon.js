// The silk ribbon behind the first screen. Drawn on the graphics card, lit per pixel, so it stays smooth at any size.
// It hangs on springs: the pointer or a finger drags it along and it swings back.
{
const cv = document.getElementById('silk'), hero = document.getElementById('home'), mount = hero.querySelector('.mount');
const gl = cv.getContext('webgl', {alpha:true, antialias:true, premultipliedAlpha:true});
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
if(gl){
  const sh = (type, src) => {const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s};
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, `
attribute vec2 p; attribute vec4 q; uniform vec2 size; varying vec4 f;
void main(){f = q; gl_Position = vec4(p.x/size.x*2. - 1., 1. - p.y/size.y*2., 0., 1.);}`));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `
precision highp float; varying vec4 f; // f: across the band (-1..1), turn angle, visible half width in px, distance along in px
float noise(vec2 c){return fract(sin(dot(c, vec2(12.9898,78.233)))*43758.5453);}
void main(){
  float v = f.x, a = f.y - .5 + v*.5, c = abs(cos(a));
  float l = .1 + .5*c + .42*pow(c, 10.) - .17*smoothstep(.12, -.12, cos(f.y));
  l -= .10*smoothstep(.86, 1., abs(v));                                 // soft hem
  l += (noise(gl_FragCoord.xy) - .5)*.012;
  vec3 dark = vec3(.44,.19,.26), base = vec3(.886,.62,.65), light = vec3(1.,.945,.935);
  vec3 col = mix(mix(dark, base, smoothstep(0., .5, l)), light, smoothstep(.5, 1., l));
  float edge = clamp((1. - abs(v))*f.z + .25, 0., 1.);                  // one-pixel soft edge
  gl_FragColor = vec4(col*edge, edge);
}`));
  gl.linkProgram(pr); gl.useProgram(pr);
  const N = 520, K = 96, data = new Float32Array((N + 1)*12);           // N drawn slices, K springs
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  for(const [name, n, off] of [['p',2,0],['q',4,8]]){const at = gl.getAttribLocation(pr, name); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, n, gl.FLOAT, false, 24, off)}
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const uSize = gl.getUniformLocation(pr, 'size');

  let W = 0, H = 0, M = 0, wide = true, seen = true, raf = 0, last = 0, clock = 0; const born = performance.now();
  // spring state: sideways offset x, y and extra twist w, each with its speed
  const x = new Float32Array(K+1), y = new Float32Array(K+1), w = new Float32Array(K+1), vx = new Float32Array(K+1), vy = new Float32Array(K+1), vw = new Float32Array(K+1);
  const hand = {x:0, y:0, dx:0, dy:0, on:false};

  const wideP = [[-.12,.02],[.02,.2],[.16,.5],[.3,.93],[.47,.88],[.62,.94],[.8,.86],[.93,.96],[1.12,.8]];
  const tallP = [[-.2,.1],[.05,.12],[.6,.03],[1,.3],[.96,.72],[.6,.99],[.2,.97],[-.08,.8],[-.3,.7]];
  function rest(u, t){
    const P = wide ? wideP : tallP, n = P.length - 1, s = Math.min(n - 1e-4, u*n), i = s|0, k = s - i, g = j => P[Math.max(0, Math.min(n, j))];
    const cr = a => {const p = g(i-1)[a], q = g(i)[a], r = g(i+1)[a], z = g(i+2)[a]; return .5*(2*q + (r-p)*k + (2*p-5*q+4*r-z)*k*k + (3*q-p-3*r+z)*k*k*k)};
    return [cr(0)*W + Math.sin(u*9 + t*.5)*W*.006, cr(1)*(wide ? H : M) + Math.sin(u*7 - t*.6)*(wide ? H : M)*.014];
  }
  const mix = (a, u) => {                                                 // cubic B-spline: no kinks between springs
    const s = Math.min(K - 1e-4, u*K), i = s|0, k = s - i, j = 1 - k, g = n => a[Math.max(0, Math.min(K, n))];
    return (j*j*j*g(i-1) + (3*k*k*k - 6*k*k + 4)*g(i) + (3*j*j*j - 6*j*j + 4)*g(i+1) + k*k*k*g(i+2))/6;
  };

  function physics(t){
    const R = wide ? 150 : 95, cap = wide ? 95 : 42, h = 1/120;
    for(let i = 0; i <= K; i++){
      let fx = -26*x[i], fy = -26*y[i], fw = -9*w[i];
      if(i > 0 && i < K){fx += 900*(x[i-1] + x[i+1] - 2*x[i]); fy += 900*(y[i-1] + y[i+1] - 2*y[i]); fw += 700*(w[i-1] + w[i+1] - 2*w[i])}
      if(hand.on){
        const [px, py] = rest(i/K, t), ax = hand.x - px - x[i], ay = hand.y - py - y[i], g = Math.exp(-(ax*ax + ay*ay)/(R*R));
        if(g > .01){
          fx += g*(hand.dx*16 + ax*85); fy += g*(hand.dy*16 + ay*85);          // carried along, and drawn to the hand
          fw += g*(hand.dx - hand.dy)*.09;                                      // and turned over
        }
      }
      vx[i] = (vx[i] + fx*h)*.972; vy[i] = (vy[i] + fy*h)*.972; vw[i] = (vw[i] + fw*h)*.975;
    }
    for(let i = 0; i <= K; i++){
      x[i] += vx[i]*h; y[i] += vy[i]*h; w[i] += vw[i]*h;
      const d = Math.hypot(x[i], y[i]); if(d > cap){x[i] *= cap/d; y[i] *= cap/d}
      w[i] = Math.max(-2.4, Math.min(2.4, w[i]));
    }
    hand.dx *= .93; hand.dy *= .93;
  }

  function draw(now){
    const t = still ? 2 : now/1000, grow = still ? 1 : 1 - (1 - Math.min(1, (now - born)/2600))**3;
    if(!still){clock = Math.min(clock + Math.min(.05, (now - last)/1000), .05); while(clock >= 1/120){physics(t); clock -= 1/120}}
    last = now;
    const half = Math.max(20, Math.min(54, W*.03)), pts = [];
    for(let i = 0; i <= N; i++){const u = i/N*grow, p = rest(u, t); pts.push([p[0] + mix(x, u), p[1] + mix(y, u)])}
    let along = 0;
    for(let i = 0; i <= N; i++){
      const a = pts[Math.max(0, i-2)], b = pts[Math.min(N, i+2)], l = Math.hypot(b[0]-a[0], b[1]-a[1]) || 1, nx = -(b[1]-a[1])/l, ny = (b[0]-a[0])/l, u = i/N*grow;
      const th = u*10.5 + .9*Math.sin(u*8 + t*.3) + .25*Math.sin(t*.4) + mix(w, u);
      const c = Math.cos(th), r = half*Math.sqrt(c*c + .005)*Math.min(1, (N - i)/16*(grow < 1 ? 1 : 9) + .02) + .5;
      along += l/4;
      data.set([pts[i][0] - nx*r, pts[i][1] - ny*r, -1, th, r, along, pts[i][0] + nx*r, pts[i][1] + ny*r, 1, th, r, along], i*12);
    }
    gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(uSize, W, H);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (N + 1)*2);
  }
  const loop = now => {raf = 0; draw(now); if(seen && !still) go()};
  const go = () => {if(!raf) raf = requestAnimationFrame(loop)};
  new ResizeObserver(() => {
    const r = Math.min(2.5, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; wide = W > 760; M = mount.offsetTop + mount.offsetHeight + 4;
    cv.width = Math.round(W*r); cv.height = Math.round(H*r); gl.viewport(0, 0, cv.width, cv.height); go();
  }).observe(cv);
  new IntersectionObserver(es => {seen = es[0].isIntersecting; if(seen) go()}).observe(cv);

  const move = (cx, cy, first) => {
    const b = cv.getBoundingClientRect(), nx = cx - b.left, ny = cy - b.top;
    if(!first && hand.on){hand.dx += (nx - hand.x)*2.2; hand.dy += (ny - hand.y)*2.2; const m = Math.hypot(hand.dx, hand.dy); if(m > 160){hand.dx *= 160/m; hand.dy *= 160/m}}
    hand.x = nx; hand.y = ny; hand.on = true;
  };
  hero.addEventListener('pointermove', e => {if(e.pointerType !== 'touch') move(e.clientX, e.clientY)});
  hero.addEventListener('pointerleave', () => hand.on = false);
  hero.addEventListener('touchstart', e => move(e.touches[0].clientX, e.touches[0].clientY, true), {passive:true});
  hero.addEventListener('touchmove', e => move(e.touches[0].clientX, e.touches[0].clientY), {passive:true});   // works while the page scrolls too
  for(const x of ['touchend','touchcancel']) hero.addEventListener(x, () => hand.on = false);
}
}
