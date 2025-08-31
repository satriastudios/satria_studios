// ------ Splash ------
const splash = document.getElementById('splash');
const page = document.getElementById('page');
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const defaultDelay = parseInt(splash?.dataset.splashDuration || '4200', 10);
const SPLASH_DELAY = prefersReduced ? 300 : defaultDelay;

function hideSplashNow() {
  if (!splash) return;
  page?.classList.add('show');
  splash.classList.add('hide');
  splash.addEventListener('transitionend', () => splash.remove(), { once: true });
}
window.addEventListener('load', () => setTimeout(hideSplashNow, SPLASH_DELAY));

// ------ Top nav smooth scroll ------
const sbtns = document.querySelectorAll('.navbtn');
sbtns.forEach((b) => {
  b.addEventListener('click', () => {
    sbtns.forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    const t = document.querySelector(b.dataset.scroll);
    if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// ------ Intersection reveal ------
const sections = document.querySelectorAll('section');
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add('reveal');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.2 });
sections.forEach((s) => io.observe(s));

// ------ Magnetic buttons + ripple ------
document.querySelectorAll('.magnet').forEach((el) => {
  el.addEventListener('mousemove', (e) => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * 0.08;
    const y = (e.clientY - (r.top + r.height / 2)) * 0.08;
    el.style.transform = `translate(${x}px, ${y}px)`;
  });
  el.addEventListener('mouseleave', () => (el.style.transform = 'translate(0,0)'));
  el.addEventListener('click', (e) => {
    const s = document.createElement('span');
    s.className = 'rip';
    s.style.left = e.offsetX + 'px';
    s.style.top = e.offsetY + 'px';
    el.appendChild(s);
    setTimeout(() => s.remove(), 520);
  });
});

// ------ Tilt hover (cards) ------
document.querySelectorAll('.tilt').forEach((card) => {
  card.addEventListener('mousemove', (e) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    const rx = (y - 0.5) * -8, ry = (x - 0.5) * 10;
    card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    card.style.setProperty('--mx', x * 100 + '%');
    card.style.setProperty('--my', y * 100 + '%');
  });
  card.addEventListener('mouseleave', () => (card.style.transform = 'perspective(900px) rotateX(0) rotateY(0)'));
});

// ------ Lightbox for gallery ------
const lb = document.getElementById('light');
const lbImg = document.getElementById('lbImg');
const lbX = document.getElementById('lbX');

document.querySelectorAll('.cap img').forEach((img) => {
  img.addEventListener('click', () => {
    if (!lb || !lbImg) return;
    lbImg.src = img.src;
    lbImg.alt = img.alt || '';
    lb.classList.add('open');
  });
});
function closeLB(){ if(!lb||!lbImg) return; lb.classList.remove('open'); lbImg.src=''; }
lb?.addEventListener('click', (e) => { if (e.target === lb) closeLB(); });
lbX?.addEventListener('click', closeLB);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLB(); });

// ------ Carousel keyboard nav ------
const car = document.getElementById('carousel');
car?.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') car.scrollBy({ left: car.clientWidth * 0.9, behavior: 'smooth' });
  if (e.key === 'ArrowLeft')  car.scrollBy({ left: -car.clientWidth * 0.9, behavior: 'smooth' });
});

// ------ Contact form (Formspree live) ------
const ideaForm = document.getElementById('ideaForm');
const note = document.getElementById('formNote');
const toast = document.getElementById('toast');
const FORMSPREE_ENDPOINT = "https://formspree.io/f/xrblnnll";

ideaForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(ideaForm);

  if (!fd.get('name') || !fd.get('email') || !fd.get('idea')) {
    if (note) note.textContent = 'Please complete all fields.';
    return;
  }

  try {
    const res = await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      body: fd,
      headers: { 'Accept': 'application/json' }
    });

    if (res.ok) {
      ideaForm.reset();
      if (note) note.textContent = "Thanks! We'll review your idea and reply soon.";
      toast?.classList.add('show');
      setTimeout(() => { toast?.classList.remove('show'); if (note) note.textContent = ''; }, 2600);
    } else {
      const data = await res.json().catch(() => ({}));
      if (note) note.textContent = (data?.errors?.[0]?.message) || 'Something went wrong. Try again later.';
    }
  } catch (err) {
    console.error(err);
    if (note) note.textContent = 'Network error. Please try again.';
  }
});
