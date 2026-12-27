import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  writeBatch,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

/* ─── Constants & Sharmin Akter's Content Defaults ──────────────────── */
const ADMIN_EMAIL = 'sharminakter320820@gmail.com';
const FALLBACK_PORTRAIT = './src/assets/images/hero_portrait_sharmin_1798364744781.jpg';
const ACCENT_SWATCHES = ['#0f766e', '#1d4ed8', '#be123c', '#7c3aed', '#b45309', '#1e293b'];

const DEFAULT_SITE = {
  fullName: 'Sharmin Akter',
  brandMark: 'Sharmin Akter',
  roleTagline: 'Digital Marketer • Graphic Designer • AI Creator',
  heroHeadline: 'Meet Sharmin Akter – Turning Creative Ideas into Digital Experiences',
  heroBio:
    'Hello and welcome to my creative world! My name is Sharmin Akter, and I am a passionate Digital Marketer, Graphic Designer, and AI Content Creator. I love transforming ideas into visually appealing designs, engaging content, and meaningful digital experiences.',
  heroImageUrl:
    'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEji5qHaFk_enr7pHOpm-rsRVRTUtmhTgA9EBVvTPxkKaAMXY6LF7_OePFrdOZ-6h-ECcyXgAAaQN-jOusEvToLkNUQ0qHuj1tilfDKxAOYbfaFB3iBge5fEecjMfBT1Z9-pAhR9khWd2000ykW1DuhU5qmHLAHpCnGSXxQuXj8OsVp5DSY5hyphenhyphenT9rY-l/s320/Professional%20Portrait%20with%20Inspirational%20Office%20Backdrop%20%281%29.png',
  specialistLabel: 'Creative Digital Specialist',
  specialtiesText: 'Graphic Design · Brand Identity · Digital Marketing · AI Video & UGC · TVC Ads',
  stat1Value: '100%',
  stat1Label: 'Creative Dedication',
  stat2Value: 'Global',
  stat2Label: 'Remote Collaboration',
  aboutHeading: 'My Creative Journey',
  aboutBio:
    'Creativity has always inspired me. Over time, I developed my skills in graphic design, digital marketing, and AI-powered content creation. My goal is to help individuals, entrepreneurs, and businesses build a strong online presence through creative and effective digital solutions.',
  missionHeading: 'My Mission',
  missionQuote:
    '“My mission is to combine creativity, technology, and innovation to deliver quality digital content that helps brands communicate better, attract audiences, and grow online.”',
  contactHeading: "Let's Connect!",
  contactBio:
    "I am always excited to explore new opportunities, collaborate with creative people, and work with businesses from around the world. Let's turn your ideas into something extraordinary!",
  email: 'sa4837022@gmail.com',
  whatsappNumber: '+8801353644425',
  footerText: '© 2026 Sharmin Akter. Turning Creative Ideas into Digital Experiences.',
  accentColor: '#0f766e',
};

const DEFAULT_PILLARS = [
  {
    id: 'pillar-1',
    title: 'Visual Storytelling',
    description: 'Turning raw concepts into eye-catching brand visuals and designs.',
    sortOrder: 1,
  },
  {
    id: 'pillar-2',
    title: 'Strategic Growth',
    description: 'Result-driven marketing strategies tailored for modern online audiences.',
    sortOrder: 2,
  },
  {
    id: 'pillar-3',
    title: 'AI-Powered Innovation',
    description: 'Blending next-gen AI tools with human creativity for standout content.',
    sortOrder: 3,
  },
];

const DEFAULT_SERVICES = [
  {
    id: 'srv-1',
    title: 'Professional Graphic Design',
    description: 'Clean, high-impact visual designs crafted for both digital and print media.',
    sortOrder: 1,
  },
  {
    id: 'srv-2',
    title: 'Logo Design & Brand Identity',
    description: 'Memorable logos and cohesive visual identities that define your brand.',
    sortOrder: 2,
  },
  {
    id: 'srv-3',
    title: 'Social Media Post & Advertising Design',
    description: 'Scroll-stopping social creatives and ad visuals built to boost engagement.',
    sortOrder: 3,
  },
  {
    id: 'srv-4',
    title: 'Facebook Page Setup and Optimization',
    description: 'Complete professional page setup, branding, and SEO optimization for growth.',
    sortOrder: 4,
  },
  {
    id: 'srv-5',
    title: 'Digital Marketing & Social Media Marketing',
    description: 'Targeted campaigns and content strategies to grow reach and conversions.',
    sortOrder: 5,
  },
  {
    id: 'srv-6',
    title: 'AI Image Generation & Digital Illustration',
    description: 'Unique AI-generated artwork, product visuals, and custom digital illustrations.',
    sortOrder: 6,
  },
  {
    id: 'srv-7',
    title: 'AI Video Creation, UGC Videos & TVC Ads',
    description: 'High-converting AI videos, authentic UGC reels, and commercial TVC ads.',
    sortOrder: 7,
  },
  {
    id: 'srv-8',
    title: 'YouTube Thumbnail, Banner & Promotional Design',
    description: 'High-CTR thumbnails, channel banners, and promotional graphics that stand out.',
    sortOrder: 8,
  },
];

const DEFAULT_TOOLS = [
  { id: 'tool-1', badge: 'Ps', name: 'Adobe Photoshop', description: 'Photo Editing & Visual Design', sortOrder: 1 },
  { id: 'tool-2', badge: 'Ai', name: 'Adobe Illustrator', description: 'Logos & Vector Graphics', sortOrder: 2 },
  { id: 'tool-3', badge: 'C', name: 'Canva', description: 'Social & Brand Templates', sortOrder: 3 },
  { id: 'tool-4', badge: 'AI', name: 'AI Creative Platforms', description: 'Image, Video & UGC Generation', sortOrder: 4 },
];

const OperationType = Object.freeze({
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
});

/* ─── Firebase Setup ────────────────────────────────────────────────── */
let app;
let auth;
let db;
const googleProvider = new GoogleAuthProvider();

function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid || null,
      email: auth?.currentUser?.email || null,
      emailVerified: auth?.currentUser?.emailVerified ?? null,
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

/* ─── State ─────────────────────────────────────────────────────────── */
const state = {
  theme: localStorage.getItem('sharmin_theme') || 'light',
  hasRemoteSite: false,
  site: { ...DEFAULT_SITE },
  pillars: [...DEFAULT_PILLARS],
  services: [...DEFAULT_SERVICES],
  tools: [...DEFAULT_TOOLS],
  messages: [],

  user: null,
  isAdmin: false,
  adminTab: 'profile',
  editingPillarId: null,
  editingServiceId: null,
  editingToolId: null,
  confirmCallback: null,
  inboxUnsub: null,
};

/* ─── Helpers ───────────────────────────────────────────────────────── */
const $ = (id) => document.getElementById(id);

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSafeUrl(url) {
  return typeof url === 'string' && /^(https?:\/\/|\.\/|\/)/i.test(url.trim());
}

function waDigits(number) {
  return String(number || '').replace(/[^\d]/g, '') || '8801353644425';
}

function showToast(msg, isError = false) {
  const wrap = $('toast-container');
  const el = document.createElement('div');
  el.className = `toast${isError ? ' error' : ''}`;
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 2800);
}

function applyTheme(theme) {
  state.theme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', state.theme);
  localStorage.setItem('sharmin_theme', state.theme);
  $('theme-toggle-btn').textContent = state.theme === 'dark' ? 'Light mode' : 'Dark mode';
}

function applyAccentColor(hex) {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex || '')) return;
  document.documentElement.style.setProperty('--accent', hex);
  document.documentElement.style.setProperty('--accent-hover', hex);
  document.documentElement.style.setProperty('--accent-soft', `color-mix(in srgb, ${hex} 13%, transparent)`);
}

function isUserAdmin(user) {
  return Boolean(
    user &&
      user.emailVerified &&
      typeof user.email === 'string' &&
      user.email.toLowerCase() === ADMIN_EMAIL,
  );
}

function openConfirm(title, message, onConfirm) {
  $('confirm-title').textContent = title;
  $('confirm-message').textContent = message;
  state.confirmCallback = onConfirm;
  $('confirm-modal').classList.remove('hidden');
}

function formatDate(ts) {
  if (!ts) return '';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
}

/* ─── Load Live Content from Firestore ──────────────────────────────── */
async function loadPortfolio() {
  try {
    const snap = await getDoc(doc(db, 'portfolioSite', 'main'));
    if (snap.exists()) {
      state.site = { ...DEFAULT_SITE, ...snap.data() };
      state.hasRemoteSite = true;
    } else {
      state.site = { ...DEFAULT_SITE };
      state.hasRemoteSite = false;
    }
  } catch (err) {
    console.warn('Site load fallback:', err);
  }

  try {
    const pSnap = await getDocs(query(collection(db, 'portfolioPillars'), limit(20)));
    if (!pSnap.empty) {
      state.pillars = pSnap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
    }
  } catch (err) {
    console.warn('Pillars fallback:', err);
  }

  try {
    const sSnap = await getDocs(query(collection(db, 'portfolioServices'), limit(40)));
    if (!sSnap.empty) {
      state.services = sSnap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
    }
  } catch (err) {
    console.warn('Services fallback:', err);
  }

  try {
    const tSnap = await getDocs(query(collection(db, 'portfolioTools'), limit(30)));
    if (!tSnap.empty) {
      state.tools = tSnap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
    }
  } catch (err) {
    console.warn('Tools fallback:', err);
  }

  renderSite();
}

/* ─── Render Public Portfolio ───────────────────────────────────────── */
function renderSite() {
  const s = state.site;
  applyAccentColor(s.accentColor || '#0f766e');

  document.title = `${s.fullName} — ${s.roleTagline}`;
  $('nav-brand').textContent = s.brandMark || s.fullName;
  $('hero-role').textContent = s.roleTagline;
  $('hero-headline').textContent = s.heroHeadline;
  $('hero-bio').textContent = s.heroBio;

  const digits = waDigits(s.whatsappNumber);
  const waHref = `https://wa.me/${digits}`;
  $('hero-wa-cta').href = waHref;
  $('chat-wa-btn').href = waHref;
  $('display-whatsapp').textContent = s.whatsappNumber;

  const heroImg = $('hero-image');
  heroImg.src = isSafeUrl(s.heroImageUrl) ? s.heroImageUrl : FALLBACK_PORTRAIT;
  heroImg.alt = s.fullName;
  heroImg.onerror = () => {
    if (heroImg.src !== new URL(FALLBACK_PORTRAIT, window.location.href).href) {
      heroImg.src = FALLBACK_PORTRAIT;
    }
  };

  $('card-name').textContent = s.fullName;
  $('card-specialist').textContent = s.specialistLabel;
  $('card-specialties').textContent = s.specialtiesText;

  $('stat-1-value').textContent = s.stat1Value;
  $('stat-1-label').textContent = s.stat1Label;
  $('stat-2-value').textContent = s.stat2Value;
  $('stat-2-label').textContent = s.stat2Label;
  $('stat-3-value').textContent = String(state.services.length).padStart(2, '0');
  $('stat-3-label').textContent = 'Creative Digital Services';

  $('about-heading').textContent = s.aboutHeading;
  $('about-bio').textContent = s.aboutBio;

  $('mission-heading').textContent = s.missionHeading;
  $('mission-quote').textContent = s.missionQuote;

  $('contact-heading').textContent = s.contactHeading;
  $('contact-bio').textContent = s.contactBio;
  $('display-email').textContent = s.email;
  $('mail-email-btn').href = `mailto:${s.email}`;
  $('footer-copy').textContent = s.footerText;

  // Pillars
  $('pillars-grid').innerHTML = state.pillars
    .map(
      (p, i) => `
        <article class="pillar-item">
          <span class="pillar-num tabular-nums">${String(i + 1).padStart(2, '0')}.</span>
          <h3>${escapeHtml(p.title)}</h3>
          <p>${escapeHtml(p.description)}</p>
        </article>`,
    )
    .join('');

  // Services
  $('services-grid').innerHTML = state.services
    .map(
      (srv, i) => `
        <article class="service-item">
          <span class="service-num tabular-nums">${String(i + 1).padStart(2, '0')}.</span>
          <div>
            <h3>${escapeHtml(srv.title)}</h3>
            <p>${escapeHtml(srv.description)}</p>
          </div>
        </article>`,
    )
    .join('');

  // Sync Service dropdown inside WhatsApp form
  const select = $('wf-service');
  const prevVal = select.value;
  select.innerHTML =
    `<option value="Graphic Design & Branding">Graphic Design & Branding</option>` +
    state.services
      .map((srv) => `<option value="${escapeHtml(srv.title)}">${escapeHtml(srv.title)}</option>`)
      .join('');
  if ([...select.options].some((o) => o.value === prevVal)) select.value = prevVal;

  // Tools
  $('tools-grid').innerHTML = state.tools
    .map(
      (tool) => `
        <article class="tool-card">
          <span class="tool-badge">${escapeHtml(tool.badge)}</span>
          <h3>${escapeHtml(tool.name)}</h3>
          <p>${escapeHtml(tool.description)}</p>
        </article>`,
    )
    .join('');
}

/* ─── Copy Email & WhatsApp Form ────────────────────────────────────── */
async function handleCopyEmail() {
  const email = state.site.email || 'sa4837022@gmail.com';
  try {
    await navigator.clipboard.writeText(email);
    showToast('Email copied to clipboard!');
  } catch {
    const temp = document.createElement('textarea');
    temp.value = email;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand('copy');
    temp.remove();
    showToast('Email copied to clipboard!');
  }
}

async function handleWhatsAppFormSubmit(e) {
  e.preventDefault();
  const statusEl = $('wf-status');
  const btn = $('wf-submit-btn');
  const name = $('wf-name').value.trim().slice(0, 80);
  const serviceName = $('wf-service').value.trim().slice(0, 120);
  const message = $('wf-details').value.trim().slice(0, 2000);
  if (!name || !serviceName || !message) return;

  btn.disabled = true;

  // Save inquiry privately into Firebase Admin Inbox
  try {
    await addDoc(collection(db, 'portfolioMessages'), {
      name,
      serviceName,
      message,
      read: false,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Could not log message to inbox:', err);
  }

  const digits = waDigits(state.site.whatsappNumber);
  const text = `Hello Sharmin! My name is ${name}.\nService Needed: ${serviceName}\nProject Details: ${message}`;
  const waUrl = `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;

  statusEl.innerHTML = `Message saved! <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:700;">Open in WhatsApp →</a>`;
  statusEl.classList.remove('hidden', 'error');
  showToast('Inquiry ready — tap Open in WhatsApp!');
  e.target.reset();
  btn.disabled = false;
}

/* ─── Admin Studio ──────────────────────────────────────────────────── */
function openAdmin() {
  $('admin-overlay').classList.remove('hidden');
  $('mobile-nav').classList.add('hidden');
  syncAdminView();
}

function closeAdmin() {
  $('admin-overlay').classList.add('hidden');
}

function syncAdminView() {
  const gate = $('admin-auth-gate');
  const denied = $('admin-denied-gate');
  const ws = $('admin-workspace');
  const signout = $('admin-signout-btn');

  if (!state.user) {
    gate.classList.remove('hidden');
    denied.classList.add('hidden');
    ws.classList.add('hidden');
    signout.classList.add('hidden');
    $('admin-user-label').textContent = 'Edit your portfolio live via Firebase';
    return;
  }

  signout.classList.remove('hidden');
  $('admin-user-label').textContent = `Signed in as ${state.user.email}`;

  if (!state.isAdmin) {
    gate.classList.add('hidden');
    denied.classList.remove('hidden');
    ws.classList.add('hidden');
    $('admin-denied-text').textContent = `Signed in as ${state.user.email}. Only ${ADMIN_EMAIL} can edit this website.`;
    return;
  }

  gate.classList.add('hidden');
  denied.classList.add('hidden');
  ws.classList.remove('hidden');
  $('admin-seed-bar').classList.toggle('hidden', state.hasRemoteSite);
  renderAdminTab();
}

function startInboxListener() {
  if (state.inboxUnsub) state.inboxUnsub();
  state.inboxUnsub = onSnapshot(
    query(collection(db, 'portfolioMessages'), orderBy('createdAt', 'desc'), limit(60)),
    (snap) => {
      state.messages = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      const unread = state.messages.filter((m) => !m.read).length;
      $('admin-unread-count').textContent = unread > 0 ? `(${unread})` : '';
      if (state.adminTab === 'inbox' && !$('admin-overlay').classList.contains('hidden')) {
        renderAdminTab();
      }
    },
    (err) => console.warn('Inbox listener error:', err),
  );
}

async function seedToFirebase() {
  const btn = $('seed-starter-btn');
  btn.disabled = true;
  try {
    const batch = writeBatch(db);
    const now = serverTimestamp();

    batch.set(doc(db, 'portfolioSite', 'main'), { ...DEFAULT_SITE, updatedAt: now });
    DEFAULT_PILLARS.forEach((p) => {
      const { id, ...rest } = p;
      batch.set(doc(db, 'portfolioPillars', id), { ...rest, updatedAt: now });
    });
    DEFAULT_SERVICES.forEach((srv) => {
      const { id, ...rest } = srv;
      batch.set(doc(db, 'portfolioServices', id), { ...rest, updatedAt: now });
    });
    DEFAULT_TOOLS.forEach((tl) => {
      const { id, ...rest } = tl;
      batch.set(doc(db, 'portfolioTools', id), { ...rest, updatedAt: now });
    });

    await batch.commit();
    showToast('All content saved to Firebase!');
    await loadPortfolio();
    syncAdminView();
  } catch (err) {
    showToast('Could not save content to Firebase.', true);
    handleFirestoreError(err, OperationType.WRITE, 'seedToFirebase');
  } finally {
    btn.disabled = false;
  }
}

function renderAdminTab() {
  document.querySelectorAll('.admin-tab').forEach((t) => {
    t.classList.toggle('active', t.dataset.adminTab === state.adminTab);
  });
  const body = $('admin-body');

  if (state.adminTab === 'profile') renderAdminProfile(body);
  else if (state.adminTab === 'pillars') renderAdminPillars(body);
  else if (state.adminTab === 'services') renderAdminServices(body);
  else if (state.adminTab === 'tools') renderAdminTools(body);
  else if (state.adminTab === 'inbox') renderAdminInbox(body);
}

function renderAdminProfile(body) {
  const s = state.site;
  body.innerHTML = `
    <form id="admin-profile-form" class="admin-form">
      <div class="field-row">
        <div class="field-group"><label>Full Name</label><input name="fullName" maxlength="80" value="${escapeHtml(s.fullName)}" required /></div>
        <div class="field-group"><label>Brand Mark</label><input name="brandMark" maxlength="30" value="${escapeHtml(s.brandMark)}" required /></div>
      </div>
      <div class="field-group"><label>Role Tagline</label><input name="roleTagline" maxlength="140" value="${escapeHtml(s.roleTagline)}" /></div>
      <div class="field-group"><label>Hero Headline</label><input name="heroHeadline" maxlength="160" value="${escapeHtml(s.heroHeadline)}" required /></div>
      <div class="field-group"><label>Hero Intro</label><textarea name="heroBio" rows="3" maxlength="700">${escapeHtml(s.heroBio)}</textarea></div>
      <div class="field-group">
        <label>Portrait Photo URL</label>
        <input id="admin-img-url" name="heroImageUrl" maxlength="600" value="${escapeHtml(s.heroImageUrl)}" />
      </div>
      <div class="field-row">
        <div class="field-group"><label>Profile Card Subtitle</label><input name="specialistLabel" maxlength="80" value="${escapeHtml(s.specialistLabel)}" /></div>
        <div class="field-group"><label>Specialties List</label><input name="specialtiesText" maxlength="240" value="${escapeHtml(s.specialtiesText)}" /></div>
      </div>
      <div class="field-group">
        <label>Accent Color</label>
        <input type="hidden" id="admin-accent" name="accentColor" value="${escapeHtml(s.accentColor || '#0f766e')}" />
        <div class="swatch-row">
          ${ACCENT_SWATCHES.map(
            (c) => `<button type="button" class="swatch-btn${c === s.accentColor ? ' active' : ''}" data-pick-accent="${c}" style="background:${c}"></button>`,
          ).join('')}
        </div>
      </div>
      <div class="field-row">
        <div class="field-group"><label>Stat 1 Value</label><input name="stat1Value" maxlength="24" value="${escapeHtml(s.stat1Value)}" /></div>
        <div class="field-group"><label>Stat 1 Label</label><input name="stat1Label" maxlength="48" value="${escapeHtml(s.stat1Label)}" /></div>
      </div>
      <div class="field-row">
        <div class="field-group"><label>Stat 2 Value</label><input name="stat2Value" maxlength="24" value="${escapeHtml(s.stat2Value)}" /></div>
        <div class="field-group"><label>Stat 2 Label</label><input name="stat2Label" maxlength="48" value="${escapeHtml(s.stat2Label)}" /></div>
      </div>
      <div class="field-group"><label>About Heading</label><input name="aboutHeading" maxlength="120" value="${escapeHtml(s.aboutHeading)}" /></div>
      <div class="field-group"><label>About Bio</label><textarea name="aboutBio" rows="4" maxlength="1200">${escapeHtml(s.aboutBio)}</textarea></div>
      <div class="field-group"><label>Mission Heading</label><input name="missionHeading" maxlength="80" value="${escapeHtml(s.missionHeading)}" /></div>
      <div class="field-group"><label>Mission Quote</label><textarea name="missionQuote" rows="3" maxlength="600">${escapeHtml(s.missionQuote)}</textarea></div>
      <div class="field-group"><label>Contact Heading</label><input name="contactHeading" maxlength="80" value="${escapeHtml(s.contactHeading)}" /></div>
      <div class="field-group"><label>Contact Intro</label><textarea name="contactBio" rows="2" maxlength="500">${escapeHtml(s.contactBio)}</textarea></div>
      <div class="field-row">
        <div class="field-group"><label>Email Address</label><input name="email" maxlength="160" value="${escapeHtml(s.email)}" /></div>
        <div class="field-group"><label>WhatsApp Number</label><input name="whatsappNumber" maxlength="32" value="${escapeHtml(s.whatsappNumber)}" /></div>
      </div>
      <div class="field-group"><label>Footer Text</label><input name="footerText" maxlength="160" value="${escapeHtml(s.footerText)}" /></div>
      <button type="submit" class="btn btn-primary">Save Profile Live</button>
    </form>`;

  body.querySelectorAll('[data-pick-accent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hex = btn.dataset.pickAccent;
      $('admin-accent').value = hex;
      body.querySelectorAll('[data-pick-accent]').forEach((x) => x.classList.toggle('active', x === btn));
      applyAccentColor(hex);
    });
  });

  $('admin-profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = {
      fullName: String(fd.get('fullName') || '').trim().slice(0, 80),
      brandMark: String(fd.get('brandMark') || '').trim().slice(0, 30),
      roleTagline: String(fd.get('roleTagline') || '').trim().slice(0, 140),
      heroHeadline: String(fd.get('heroHeadline') || '').trim().slice(0, 160),
      heroBio: String(fd.get('heroBio') || '').trim().slice(0, 700),
      heroImageUrl: String(fd.get('heroImageUrl') || '').trim().slice(0, 600),
      specialistLabel: String(fd.get('specialistLabel') || '').trim().slice(0, 80),
      specialtiesText: String(fd.get('specialtiesText') || '').trim().slice(0, 240),
      stat1Value: String(fd.get('stat1Value') || '').trim().slice(0, 24),
      stat1Label: String(fd.get('stat1Label') || '').trim().slice(0, 48),
      stat2Value: String(fd.get('stat2Value') || '').trim().slice(0, 24),
      stat2Label: String(fd.get('stat2Label') || '').trim().slice(0, 48),
      aboutHeading: String(fd.get('aboutHeading') || '').trim().slice(0, 120),
      aboutBio: String(fd.get('aboutBio') || '').trim().slice(0, 1200),
      missionHeading: String(fd.get('missionHeading') || '').trim().slice(0, 80),
      missionQuote: String(fd.get('missionQuote') || '').trim().slice(0, 600),
      contactHeading: String(fd.get('contactHeading') || '').trim().slice(0, 80),
      contactBio: String(fd.get('contactBio') || '').trim().slice(0, 500),
      email: String(fd.get('email') || '').trim().slice(0, 160),
      whatsappNumber: String(fd.get('whatsappNumber') || '').trim().slice(0, 32),
      footerText: String(fd.get('footerText') || '').trim().slice(0, 160),
      accentColor: String(fd.get('accentColor') || '#0f766e').trim(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'portfolioSite', 'main'), payload);
      state.site = { ...state.site, ...payload };
      state.hasRemoteSite = true;
      renderSite();
      syncAdminView();
      showToast('Profile saved live!');
    } catch (err) {
      showToast('Failed to save profile.', true);
      handleFirestoreError(err, OperationType.WRITE, 'portfolioSite/main');
    }
  });
}

function renderAdminPillars(body) {
  const editing = state.pillars.find((x) => x.id === state.editingPillarId) || {
    title: '',
    description: '',
    sortOrder: state.pillars.length + 1,
  };

  body.innerHTML = `
    <form id="admin-pillar-form" class="admin-card admin-form">
      <strong>${state.editingPillarId ? 'Edit Pillar' : 'Add About Pillar'}</strong>
      <div class="field-row">
        <div class="field-group"><label>Title</label><input name="title" maxlength="80" value="${escapeHtml(editing.title)}" required /></div>
        <div class="field-group"><label>Order</label><input name="sortOrder" type="number" min="0" max="10000" value="${Number(editing.sortOrder ?? 1)}" /></div>
      </div>
      <div class="field-group"><label>Description</label><textarea name="description" rows="2" maxlength="300" required>${escapeHtml(editing.description)}</textarea></div>
      <div style="display:flex;gap:8px;">
        <button type="submit" class="btn btn-primary btn-sm">${state.editingPillarId ? 'Update' : 'Add Pillar'}</button>
        ${state.editingPillarId ? `<button type="button" id="cancel-pillar" class="btn btn-outline btn-sm">Cancel</button>` : ''}
      </div>
    </form>
    <div class="admin-form">
      ${state.pillars
        .map(
          (p) => `
          <div class="admin-card">
            <div class="admin-card-head">
              <div>
                <strong>${escapeHtml(p.title)}</strong>
                <div class="meta-line">${escapeHtml(p.description)}</div>
              </div>
              <div class="admin-card-actions">
                <button type="button" class="btn btn-outline btn-sm" data-edit-pillar="${escapeHtml(p.id)}">Edit</button>
                <button type="button" class="btn btn-danger-soft btn-sm" data-del-pillar="${escapeHtml(p.id)}">Delete</button>
              </div>
            </div>
          </div>`,
        )
        .join('')}
    </div>`;

  $('cancel-pillar')?.addEventListener('click', () => { state.editingPillarId = null; renderAdminTab(); });
  $('admin-pillar-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = {
      title: String(fd.get('title') || '').trim().slice(0, 80),
      description: String(fd.get('description') || '').trim().slice(0, 300),
      sortOrder: Math.max(0, Math.min(10000, Number(fd.get('sortOrder') || 1))),
      updatedAt: serverTimestamp(),
    };
    try {
      if (state.editingPillarId) await setDoc(doc(db, 'portfolioPillars', state.editingPillarId), data);
      else await addDoc(collection(db, 'portfolioPillars'), data);
      state.editingPillarId = null;
      await loadPortfolio();
      renderAdminTab();
      showToast('Pillar saved');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'portfolioPillars');
    }
  });
  body.querySelectorAll('[data-edit-pillar]').forEach((b) => {
    b.addEventListener('click', () => { state.editingPillarId = b.dataset.editPillar; renderAdminTab(); });
  });
  body.querySelectorAll('[data-del-pillar]').forEach((b) => {
    b.addEventListener('click', () => {
      openConfirm('Delete pillar', 'Remove this About pillar?', async () => {
        await deleteDoc(doc(db, 'portfolioPillars', b.dataset.delPillar));
        await loadPortfolio();
        renderAdminTab();
        showToast('Deleted');
      });
    });
  });
}

function renderAdminServices(body) {
  const editing = state.services.find((x) => x.id === state.editingServiceId) || {
    title: '',
    description: '',
    sortOrder: state.services.length + 1,
  };

  body.innerHTML = `
    <form id="admin-service-form" class="admin-card admin-form">
      <strong>${state.editingServiceId ? 'Edit Service' : 'Add New Service'}</strong>
      <div class="field-row">
        <div class="field-group"><label>Service Title</label><input name="title" maxlength="100" value="${escapeHtml(editing.title)}" required /></div>
        <div class="field-group"><label>Order</label><input name="sortOrder" type="number" min="0" max="10000" value="${Number(editing.sortOrder ?? 1)}" /></div>
      </div>
      <div class="field-group"><label>Description</label><textarea name="description" rows="2" maxlength="400" required>${escapeHtml(editing.description)}</textarea></div>
      <div style="display:flex;gap:8px;">
        <button type="submit" class="btn btn-primary btn-sm">${state.editingServiceId ? 'Update' : 'Add Service'}</button>
        ${state.editingServiceId ? `<button type="button" id="cancel-service" class="btn btn-outline btn-sm">Cancel</button>` : ''}
      </div>
    </form>
    <div class="admin-form">
      ${state.services
        .map(
          (srv) => `
          <div class="admin-card">
            <div class="admin-card-head">
              <div>
                <strong>${escapeHtml(srv.title)}</strong>
                <div class="meta-line">${escapeHtml(srv.description)}</div>
              </div>
              <div class="admin-card-actions">
                <button type="button" class="btn btn-outline btn-sm" data-edit-srv="${escapeHtml(srv.id)}">Edit</button>
                <button type="button" class="btn btn-danger-soft btn-sm" data-del-srv="${escapeHtml(srv.id)}">Delete</button>
              </div>
            </div>
          </div>`,
        )
        .join('')}
    </div>`;

  $('cancel-service')?.addEventListener('click', () => { state.editingServiceId = null; renderAdminTab(); });
  $('admin-service-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = {
      title: String(fd.get('title') || '').trim().slice(0, 100),
      description: String(fd.get('description') || '').trim().slice(0, 400),
      sortOrder: Math.max(0, Math.min(10000, Number(fd.get('sortOrder') || 1))),
      updatedAt: serverTimestamp(),
    };
    try {
      if (state.editingServiceId) await setDoc(doc(db, 'portfolioServices', state.editingServiceId), data);
      else await addDoc(collection(db, 'portfolioServices'), data);
      state.editingServiceId = null;
      await loadPortfolio();
      renderAdminTab();
      showToast('Service saved');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'portfolioServices');
    }
  });
  body.querySelectorAll('[data-edit-srv]').forEach((b) => {
    b.addEventListener('click', () => { state.editingServiceId = b.dataset.editSrv; renderAdminTab(); });
  });
  body.querySelectorAll('[data-del-srv]').forEach((b) => {
    b.addEventListener('click', () => {
      openConfirm('Delete service', 'Remove this service from your website?', async () => {
        await deleteDoc(doc(db, 'portfolioServices', b.dataset.delSrv));
        await loadPortfolio();
        renderAdminTab();
        showToast('Deleted');
      });
    });
  });
}

function renderAdminTools(body) {
  const editing = state.tools.find((x) => x.id === state.editingToolId) || {
    badge: '',
    name: '',
    description: '',
    sortOrder: state.tools.length + 1,
  };

  body.innerHTML = `
    <form id="admin-tool-form" class="admin-card admin-form">
      <strong>${state.editingToolId ? 'Edit Tool' : 'Add Creative Tool'}</strong>
      <div class="field-row">
        <div class="field-group"><label>Short Mark (e.g. Ps, Ai, C)</label><input name="badge" maxlength="6" value="${escapeHtml(editing.badge)}" required /></div>
        <div class="field-group"><label>Order</label><input name="sortOrder" type="number" min="0" max="10000" value="${Number(editing.sortOrder ?? 1)}" /></div>
      </div>
      <div class="field-group"><label>Tool Name</label><input name="name" maxlength="80" value="${escapeHtml(editing.name)}" required /></div>
      <div class="field-group"><label>Description</label><input name="description" maxlength="160" value="${escapeHtml(editing.description)}" required /></div>
      <div style="display:flex;gap:8px;">
        <button type="submit" class="btn btn-primary btn-sm">${state.editingToolId ? 'Update' : 'Add Tool'}</button>
        ${state.editingToolId ? `<button type="button" id="cancel-tool" class="btn btn-outline btn-sm">Cancel</button>` : ''}
      </div>
    </form>
    <div class="admin-form">
      ${state.tools
        .map(
          (tl) => `
          <div class="admin-card">
            <div class="admin-card-head">
              <div>
                <strong>${escapeHtml(tl.badge)} — ${escapeHtml(tl.name)}</strong>
                <div class="meta-line">${escapeHtml(tl.description)}</div>
              </div>
              <div class="admin-card-actions">
                <button type="button" class="btn btn-outline btn-sm" data-edit-tool="${escapeHtml(tl.id)}">Edit</button>
                <button type="button" class="btn btn-danger-soft btn-sm" data-del-tool="${escapeHtml(tl.id)}">Delete</button>
              </div>
            </div>
          </div>`,
        )
        .join('')}
    </div>`;

  $('cancel-tool')?.addEventListener('click', () => { state.editingToolId = null; renderAdminTab(); });
  $('admin-tool-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = {
      badge: String(fd.get('badge') || '').trim().slice(0, 6),
      name: String(fd.get('name') || '').trim().slice(0, 80),
      description: String(fd.get('description') || '').trim().slice(0, 160),
      sortOrder: Math.max(0, Math.min(10000, Number(fd.get('sortOrder') || 1))),
      updatedAt: serverTimestamp(),
    };
    try {
      if (state.editingToolId) await setDoc(doc(db, 'portfolioTools', state.editingToolId), data);
      else await addDoc(collection(db, 'portfolioTools'), data);
      state.editingToolId = null;
      await loadPortfolio();
      renderAdminTab();
      showToast('Tool saved');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'portfolioTools');
    }
  });
  body.querySelectorAll('[data-edit-tool]').forEach((b) => {
    b.addEventListener('click', () => { state.editingToolId = b.dataset.editTool; renderAdminTab(); });
  });
  body.querySelectorAll('[data-del-tool]').forEach((b) => {
    b.addEventListener('click', () => {
      openConfirm('Delete tool', 'Remove this creative tool?', async () => {
        await deleteDoc(doc(db, 'portfolioTools', b.dataset.delTool));
        await loadPortfolio();
        renderAdminTab();
        showToast('Deleted');
      });
    });
  });
}

function renderAdminInbox(body) {
  if (state.messages.length === 0) {
    body.innerHTML = `<p class="meta-line">No inquiries yet. Messages sent via your Quick Message form will appear here live.</p>`;
    return;
  }

  body.innerHTML = state.messages
    .map(
      (m) => `
        <div class="admin-card${m.read ? '' : ' msg-unread'}">
          <div class="admin-card-head">
            <div>
              <strong>${escapeHtml(m.name)}</strong>
              <div class="meta-line">${escapeHtml(m.serviceName)} · ${escapeHtml(formatDate(m.createdAt))}</div>
            </div>
            <div class="admin-card-actions">
              <button type="button" class="btn btn-outline btn-sm" data-toggle-read="${escapeHtml(m.id)}">${m.read ? 'Unread' : 'Mark read'}</button>
              <button type="button" class="btn btn-danger-soft btn-sm" data-del-msg="${escapeHtml(m.id)}">Delete</button>
            </div>
          </div>
          <p style="font-size:14px;color:var(--text-secondary);white-space:pre-wrap;">${escapeHtml(m.message)}</p>
        </div>`,
    )
    .join('');

  body.querySelectorAll('[data-toggle-read]').forEach((b) => {
    b.addEventListener('click', async () => {
      const m = state.messages.find((x) => x.id === b.dataset.toggleRead);
      if (m) await updateDoc(doc(db, 'portfolioMessages', m.id), { read: !m.read });
    });
  });
  body.querySelectorAll('[data-del-msg]').forEach((b) => {
    b.addEventListener('click', () => {
      openConfirm('Delete inquiry', 'Remove this message permanently?', async () => {
        await deleteDoc(doc(db, 'portfolioMessages', b.dataset.delMsg));
        showToast('Message deleted');
      });
    });
  });
}

/* ─── Events ────────────────────────────────────────────────────────── */
function bindEvents() {
  $('theme-toggle-btn').addEventListener('click', () => {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark');
  });

  $('mobile-menu-btn').addEventListener('click', () => {
    const nav = $('mobile-nav');
    const willOpen = nav.classList.contains('hidden');
    nav.classList.toggle('hidden', !willOpen);
    $('mobile-menu-btn').setAttribute('aria-expanded', String(willOpen));
  });
  $('mobile-nav').querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => $('mobile-nav').classList.add('hidden'));
  });

  $('copy-email-btn').addEventListener('click', handleCopyEmail);
  $('whatsapp-form').addEventListener('submit', handleWhatsAppFormSubmit);

  ['open-admin-header', 'open-admin-mobile', 'open-admin-footer'].forEach((id) => {
    $(id)?.addEventListener('click', openAdmin);
  });
  $('close-admin-btn').addEventListener('click', closeAdmin);
  $('admin-backdrop').addEventListener('click', closeAdmin);

  $('admin-google-btn').addEventListener('click', async () => {
    const errEl = $('admin-auth-error');
    errEl.classList.add('hidden');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      errEl.textContent = err?.code === 'auth/popup-closed-by-user'
        ? 'Sign-in closed. Please try again.'
        : 'Sign-in failed. Please try again.';
      errEl.classList.remove('hidden');
    }
  });

  ['admin-signout-btn', 'admin-switch-btn'].forEach((id) => {
    $(id).addEventListener('click', async () => {
      if (state.inboxUnsub) {
        state.inboxUnsub();
        state.inboxUnsub = null;
      }
      await signOut(auth);
    });
  });

  $('seed-starter-btn').addEventListener('click', seedToFirebase);

  document.querySelectorAll('.admin-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      state.adminTab = tab.dataset.adminTab;
      renderAdminTab();
    });
  });

  $('confirm-cancel-btn').addEventListener('click', () => $('confirm-modal').classList.add('hidden'));
  $('confirm-ok-btn').addEventListener('click', async () => {
    const cb = state.confirmCallback;
    state.confirmCallback = null;
    $('confirm-modal').classList.add('hidden');
    if (cb) await cb();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      $('confirm-modal').classList.add('hidden');
      closeAdmin();
    }
  });
}

/* ─── Boot ──────────────────────────────────────────────────────────── */
async function init() {
  applyTheme(state.theme);
  bindEvents();
  renderSite();

  let cfg;
  try {
    const res = await fetch('./firebase-applet-config.json');
    if (!res.ok) throw new Error('Config missing');
    cfg = await res.json();
  } catch {
    console.warn('Offline preview mode — missing firebase-applet-config.json');
    return;
  }

  app = initializeApp(cfg);
  auth = getAuth(app);
  db = getFirestore(app, cfg.firestoreDatabaseId);

  testConnection();
  loadPortfolio();

  onAuthStateChanged(auth, (user) => {
    state.user = user;
    state.isAdmin = isUserAdmin(user);
    if (state.isAdmin) {
      startInboxListener();
    } else if (state.inboxUnsub) {
      state.inboxUnsub();
      state.inboxUnsub = null;
      state.messages = [];
    }
    if (!$('admin-overlay').classList.contains('hidden')) {
      syncAdminView();
    }
  });
}

init();
