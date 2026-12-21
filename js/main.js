(function () {
  var stage = document.getElementById('stage');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var wide = window.matchMedia('(min-width: 820px)');
  var ticking = false;

  function clamp(x) { return Math.min(1, Math.max(0, x)); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  // Home: one tall stage, pinned. Scroll progress t (0 to 1) drives three overlapping moves:
  //   --a  hero copy fades up and out
  //   --m  portrait glides left and grows
  //   --c  About copy fades in
  function update() {
    ticking = false;
    if (!stage) return;
    if (reduce.matches || !wide.matches) {
      stage.removeAttribute('data-phase');
      return;
    }
    var r = stage.getBoundingClientRect();
    var travel = r.height - window.innerHeight;
    var t = travel > 0 ? clamp(-r.top / travel) : 0;
    var a = ease(clamp(t / 0.28));
    var m = ease(clamp((t - 0.12) / 0.5));
    var c = ease(clamp((t - 0.5) / 0.28));
    stage.style.setProperty('--a', a.toFixed(4));
    stage.style.setProperty('--m', m.toFixed(4));
    stage.style.setProperty('--c', c.toFixed(4));
    stage.setAttribute('data-phase', t < 0.1 ? 'hero' : (c > 0.6 ? 'about' : 'morph'));
  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  if (reduce.addEventListener) reduce.addEventListener('change', request);
  if (wide.addEventListener) wide.addEventListener('change', request);
  update();

  // Mobile menu
  var nav = document.getElementById('nav');
  var btn = document.getElementById('menu-btn');
  if (nav && btn) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Contact form (Formspree)
  var form = document.getElementById('contact-form');
  if (form) {
    var status = document.getElementById('form-status');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.className = 'form-status';
      if (!form.checkValidity()) { status.textContent = 'Please fill in your name, a valid email and a message.'; return; }
      if (form.action.indexOf('YOUR_FORM_ID') !== -1) { status.textContent = 'The form is not connected yet. It will work once the site is live.'; return; }
      status.textContent = 'Sending...';
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (r.ok) { form.reset(); status.className = 'form-status ok'; status.textContent = 'Thanks. Your message was sent.'; }
          else { status.textContent = 'Something went wrong. Please try again in a bit.'; }
        })
        .catch(function () { status.textContent = 'Could not send. Please try again in a bit.'; });
    });
  }
})();
