// ══════════════════════════════════════════════
//  STATE
// ══════════════════════════════════════════════
let activeCategory = 'all';
let joinedClubs    = new Set();       // stores IDs of joined clubs
let joinedCount    = 0;

// Base member counts (from HTML data-id)
const baseCounts = {
  1: 248, 2: 192, 3: 115, 4:  87, 5: 103,
  6: 176, 7: 284, 8: 134, 9: 211,10:  98,
 11: 163,12: 142,13: 139
};

// ══════════════════════════════════════════════
//  FILTER & SEARCH
// ══════════════════════════════════════════════
function setFilter(category, btn) {
  activeCategory = category;

  // Update button styles
  document.querySelectorAll('.ftag').forEach(b => b.classList.remove('ftag-active'));
  btn.classList.add('ftag-active');

  filterClubs();
}

function filterClubs() {
  const searchVal = document.getElementById('search-input').value.trim().toLowerCase();
  const cards     = document.querySelectorAll('.club-card');
  let   visible   = 0;

  cards.forEach(card => {
    const cardCat  = card.dataset.category;
    const cardText = card.innerText.toLowerCase();

    const matchCat    = activeCategory === 'all' || cardCat === activeCategory;
    const matchSearch = searchVal === '' || cardText.includes(searchVal);

    if (matchCat && matchSearch) {
      card.style.display = 'flex';
      visible++;
    } else {
      card.style.display = 'none';
    }
  });

  // Update results label
  const label = document.getElementById('results-label');
  if (visible === 0) {
    label.textContent = 'No clubs found';
  } else {
    label.textContent = `Showing ${visible} club${visible !== 1 ? 's' : ''}`;
  }

  // Show/hide empty state
  const noResults = document.getElementById('no-results');
  noResults.style.display = visible === 0 ? 'flex' : 'none';
}

function clearFilters() {
  document.getElementById('search-input').value = '';
  activeCategory = 'all';
  document.querySelectorAll('.ftag').forEach(b => b.classList.remove('ftag-active'));
  document.querySelector('.ftag').classList.add('ftag-active');
  filterClubs();
}

// ══════════════════════════════════════════════
//  JOIN BUTTON
// ══════════════════════════════════════════════
function handleJoin(btn) {
  const id      = btn.dataset.id;
  const name    = btn.dataset.name;
  const isJoined = joinedClubs.has(id);

  if (isJoined) {
    // Leave the club
    joinedClubs.delete(id);
    joinedCount--;
    btn.innerHTML = `
      <span>Join Club</span>
      <svg viewBox="0 0 16 16" fill="none" width="13" height="13">
        <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    btn.classList.remove('joined');

    // Decrease member count
    updateMemberCount(id, -1);
    showToast('Left Club', `You have left ${name}.`, '👋');
  } else {
    // Join the club
    joinedClubs.add(id);
    joinedCount++;
    btn.innerHTML = `<span>✓ Joined!</span>`;
    btn.classList.add('joined');

    // Increase member count
    updateMemberCount(id, +1);

    // Open the registration modal with club pre-selected
    openRegisterModal(name);
    showToast('Joined Successfully!', `Welcome to ${name}!`, '🎉');
  }

  // Update navbar counter
  updateNavCounter();
}

function updateMemberCount(id, delta) {
  const el = document.querySelector(`.member-count[data-id="${id}"]`);
  if (!el) return;
  const current = parseInt(el.textContent);
  el.textContent = (current + delta) + ' members';
}

function updateNavCounter() {
  document.getElementById('joined-count-label').textContent = joinedCount + ' Joined';

  // Update the hero total members display
  const base  = Object.values(baseCounts).reduce((a, b) => a + b, 0);
  const total = base + joinedCount;
  const el    = document.getElementById('total-members-display');
  if (el) el.textContent = total.toLocaleString();

  const aEl = document.getElementById('about-member-count');
  if (aEl) aEl.textContent = total.toLocaleString();
}

// ══════════════════════════════════════════════
//  MODAL
// ══════════════════════════════════════════════
function openRegisterModal(clubName) {
  document.getElementById('modal-backdrop').classList.add('open');
  document.getElementById('register-modal').classList.add('open');
  document.body.style.overflow = 'hidden';

  // Pre-select club in dropdown if provided
  if (clubName) {
    const select = document.getElementById('f-club');
    for (let i = 0; i < select.options.length; i++) {
      if (select.options[i].text === clubName) {
        select.selectedIndex = i;
        break;
      }
    }
    document.getElementById('modal-title').textContent = 'Join ' + clubName;
    document.getElementById('modal-sub').textContent   = 'Complete your registration below';
  } else {
    document.getElementById('modal-title').textContent = 'Register for a Club';
    document.getElementById('modal-sub').textContent   = 'Fill in your details to register';
    document.getElementById('f-club').selectedIndex    = 0;
  }
}

function closeModal() {
  document.getElementById('modal-backdrop').classList.remove('open');
  document.getElementById('register-modal').classList.remove('open');
  document.body.style.overflow = '';
}

// Close modal on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

// ══════════════════════════════════════════════
//  FORM SUBMIT
// ══════════════════════════════════════════════
function submitForm(e) {
  e.preventDefault();

  const name  = document.getElementById('f-name').value.trim();
  const id    = document.getElementById('f-id').value.trim();
  const email = document.getElementById('f-email').value.trim();
  const club  = document.getElementById('f-club').value;
  const year  = document.getElementById('f-year').value;

  // Basic validation
  if (!name || !id || !email || !club || !year) {
    alert('Please fill in all required fields.');
    return;
  }

  if (!email.includes('@')) {
    alert('Please enter a valid email address.');
    return;
  }

  // Simulate success
  closeModal();
  document.getElementById('register-form').reset();

  showToast(
    'Registration Complete! 🎓',
    `${name} is now registered for ${club}.`,
    '✅'
  );
}

// ══════════════════════════════════════════════
//  TOAST
// ══════════════════════════════════════════════
let toastTimer = null;

function showToast(title, msg, icon) {
  const toast = document.getElementById('toast');
  document.getElementById('toast-title').textContent = title;
  document.getElementById('toast-msg').textContent   = msg;

  const iconEl = toast.querySelector('.toast-icon');
  if (iconEl) iconEl.textContent = icon || '✅';

  toast.classList.add('show');

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3800);
}

// ══════════════════════════════════════════════
//  MOBILE NAV
// ══════════════════════════════════════════════
function toggleMobileNav() {
  const nav = document.getElementById('mobile-nav');
  nav.classList.toggle('open');
}

// ══════════════════════════════════════════════
//  SCROLL HELPER
// ══════════════════════════════════════════════
function scrollSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });

  // Update active nav link
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  const activeLink = document.querySelector(`.nav-link[onclick*="${id}"]`);
  if (activeLink) activeLink.classList.add('active');
}

// ══════════════════════════════════════════════
//  SCROLL-SPY — highlight nav link on scroll
// ══════════════════════════════════════════════
const sections = ['home', 'clubs', 'about'];

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY + 100;

  sections.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    if (scrollY >= el.offsetTop && scrollY < el.offsetTop + el.offsetHeight) {
      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
      const link = document.querySelector(`.nav-link[onclick*="${id}"]`);
      if (link) link.classList.add('active');
    }
  });
});

// ══════════════════════════════════════════════
//  ANIMATE NUMBERS ON PAGE LOAD
// ══════════════════════════════════════════════
function animateNumber(el, target, duration) {
  const start     = 0;
  const startTime = performance.now();

  function update(now) {
    const elapsed  = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
    const current  = Math.round(start + eased * (target - start));
    el.textContent = current.toLocaleString();
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

// Run number animations when stats come into view
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el    = entry.target;
      const value = parseInt(el.dataset.target);
      if (!isNaN(value)) {
        animateNumber(el, value, 1200);
        observer.unobserve(el);
      }
    }
  });
}, { threshold: .5 });

// Observe stat number elements that should animate
document.querySelectorAll('.astat-num').forEach(el => {
  const num = parseInt(el.textContent.replace(/[^0-9]/g, ''));
  if (!isNaN(num) && num > 10) {
    el.dataset.target = num;
    el.textContent    = '0';
    observer.observe(el);
  }
});