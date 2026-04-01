/* ============================================================
  main.js — Birthday Flashlight Site
  ─────────────────────────────────────────────────────────────
  This file handles ALL the interactivity and animation.

  Core concepts used here:
    - DOM selection (grabbing elements from the page)
    - Event listeners (reacting to mouse movement)
    - requestAnimationFrame (smooth 60fps animation loop)
    - Lerp / linear interpolation (smooth cursor lag)
    - Template literals (building CSS strings dynamically)
============================================================ */


// ── Grab the elements we need to move ─────────────────────
//
// document.getElementById() finds an HTML element by its id=""
// We store references so we don't have to search the DOM every frame.
//
const cursor  = document.getElementById('cursor');   // the gold dot
const glow    = document.getElementById('glow');     // the soft ambient halo
const flashEl = document.getElementById('flashlight'); // the dark overlay
const hint    = document.getElementById('hint');     // "move your light" text


// ── Mouse position state ───────────────────────────────────
//
// We keep TWO positions:
//   targetX/Y — where the mouse actually IS right now (updates instantly)
//   curX/Y    — where the cursor is drawn (chases target smoothly)
//
// Starting them in the center of the screen so the light
// appears there before the user moves the mouse.
//
let targetX = window.innerWidth  / 2;
let targetY = window.innerHeight / 2;
let curX    = targetX;
let curY    = targetY;


// ── Listen for mouse movement ──────────────────────────────
//
// Every time the mouse moves, this callback fires and updates
// the TARGET position. The cursor visual catches up in animate().
//
document.addEventListener('mousemove', (event) => {
  targetX = event.clientX;
  targetY = event.clientY;
});


// ── Hide hint on first move ────────────────────────────────
//
// { once: true } means this listener automatically removes itself
// after firing one time — a nice built-in JS feature.
//
document.addEventListener('mousemove', () => {
  hint.style.opacity = '0';
}, { once: true });


// ── The animation loop ─────────────────────────────────────
//
// requestAnimationFrame(animate) tells the browser:
//   "Before you draw the next screen frame, run animate() first."
// This syncs our updates to the monitor's refresh rate (~60fps).
//
// At the end of animate() we call requestAnimationFrame again,
// which creates the continuous loop.
//
function animate() {

  // ── LERP (Linear Interpolation) ─────────────────────────
  //
  // Formula: current = current + (target - current) * speed
  //
  // Each frame, curX moves 12% of the remaining distance to targetX.
  // This means it slows down as it gets closer — feels organic.
  //
  // Try changing 0.12:
  //   0.05  → very dreamy, slow lag
  //   0.12  → default, gentle follow
  //   0.35  → almost instant, snappy
  //   1.0   → no lag at all (cursor teleports to mouse)
  //
  const LERP_SPEED = 0.12;
  curX += (targetX - curX) * LERP_SPEED;
  curY += (targetY - curY) * LERP_SPEED;


  // ── Move the cursor dot ──────────────────────────────────
  //
  // We use `left` and `top` because the element is position:fixed.
  // The CSS has transform: translate(-50%, -50%) which centers
  // the dot on the coordinates (otherwise it'd be offset to the right/down).
  //
  cursor.style.left = curX + 'px';
  cursor.style.top  = curY + 'px';


  // ── Move the glow blob ───────────────────────────────────
  //
  // Same idea — the glow is a large soft circle that follows the cursor.
  //
  glow.style.left = curX + 'px';
  glow.style.top  = curY + 'px';


  // ── Update the flashlight (the key effect!) ──────────────
  //
  // radial-gradient(circle SIZE at X Y, color1 stop1, color2 stop2, ...)
  //
  // We're painting the #flashlight div with a gradient where:
  //   - The CENTER (at curX, curY) is TRANSPARENT — lets the page show through
  //   - The EDGES are almost fully DARK  — hides the rest of the page
  //
  // Every frame we rebuild this string with the new curX/curY values.
  // This is what makes the "hole" appear to follow your cursor.
  //
  // ✏️ EXPERIMENT:
  //   Change "200px" to make the light beam bigger or smaller.
  //   Change the opacity values (0.18, 0.93, 0.99) to adjust darkness.
  //
  const BEAM_RADIUS = 500; // px — size of the lit area

  flashEl.style.background = `radial-gradient(
    circle ${BEAM_RADIUS}px at ${curX}px ${curY}px,
    rgba(17, 12, 5, 0)    0%,
    rgba(17, 12, 5, 0.18) 28%,
    rgba(17, 12, 5, 0.93) 65%,
    rgba(11,  8, 3, 0.99) 100%
  )`;


  // ── Schedule the next frame ──────────────────────────────
  //
  // This line is what keeps the loop running continuously.
  // Without it, animate() would only run once.
  //
  requestAnimationFrame(animate);
}

// Kick off the loop for the first time
animate();
