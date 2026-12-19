const STORAGE_KEY = 'elaiha_products_v1';
const WHATSAPP_NUMBER = (() => {
  try { return String(JSON.parse(localStorage.getItem('elaiha_settings_v1')).wa || '201061913677'); }
  catch (e) { return '201061913677'; }
})();

const CATEGORY_NAMES = {
  bouquets: 'بوكيهات ورد',
  satin: 'ورد ستان',
  artificial: 'ورد صناعي',
  chocolate: 'شوكولاتة',
  candy: 'كاندي',
  bears: 'دباديب'
};

const DEFAULT_STORE_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'بوكيه همسة ورد',
    price: 450,
    category: 'bouquets',
    badge: 'popular',
    image: 'images/product-1.jpg',
    desc: 'تشكيلة ورد بلدي وبيبي جوري ملفوفة بورق كرافت وشريط ستان.',
    visible: true
  },
  {
    id: 'prod-2',
    name: 'بوكيه ستان ملكي',
    price: 380,
    category: 'satin',
    badge: 'new',
    image: 'images/product-2.jpg',
    desc: 'ورد ستان يدوي بلمعة ناعمة وتغليف شيك يعيش العمر كله.',
    visible: true
  },
  {
    id: 'prod-3',
    name: 'بوكس سعادة بالشوكولاتة',
    price: 520,
    category: 'chocolate',
    badge: '',
    image: 'images/product-3.jpg',
    desc: 'ميكس شوكولاتة متنوعة مع لمسة ورد رقيقة وشريط ستان.',
    visible: true
  },
  {
    id: 'prod-4',
    name: 'بوكيه كاندي مبهج',
    price: 320,
    category: 'candy',
    badge: '',
    image: 'images/product-4.jpg',
    desc: 'تشكيلة كاندي ملونة ومبهجة بتغليف وردي وكريمي رايق.',
    visible: true
  }
];

const productsGrid = document.querySelector('.products-grid');
const filterButtons = document.querySelectorAll('.filter-btn');
const searchInput = document.getElementById('productSearch');
const sortSelect = document.getElementById('productSort');
const resultsCount = document.getElementById('resultsCount');

let currentFilter = 'all';
let currentProducts = [];

/* ---------- Helpers ---------- */
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function whatsappLink(text) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

/* ---------- Products ---------- */
function loadAdminProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_STORE_PRODUCTS));
      return [...DEFAULT_STORE_PRODUCTS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_STORE_PRODUCTS];
  } catch (err) {
    return [...DEFAULT_STORE_PRODUCTS];
  }
}

function getVisibleList() {
  const query = (searchInput?.value || '').trim().toLowerCase();
  const sort = sortSelect?.value || 'default';

  let list = currentProducts.filter(p => p.visible !== false);

  if (currentFilter !== 'all') {
    list = list.filter(p => p.category === currentFilter);
  }

  if (query) {
    list = list.filter(p =>
      `${p.name || ''} ${p.desc || ''}`.toLowerCase().includes(query)
    );
  }

  if (sort === 'price-asc') list = [...list].sort((a, b) => Number(a.price) - Number(b.price));
  if (sort === 'price-desc') list = [...list].sort((a, b) => Number(b.price) - Number(a.price));

  return list;
}

function renderStoreProducts() {
  if (!productsGrid) return;

  const list = getVisibleList();

  if (resultsCount) {
    resultsCount.textContent = list.length ? `${list.length} منتج` : '';
  }

  if (list.length === 0) {
    const customMsg = whatsappLink('أهلاً إليـها للأزهار 🌸 حابب أعمل بوكيه مخصوص');
    productsGrid.innerHTML = `
      <p class="empty-state">
        مفيش منتجات مطابقة دلوقتي. جرّب قسم تاني، أو
        <a href="${customMsg}" target="_blank" rel="noopener noreferrer">كلمنا ونعملهالك مخصوص</a>.
      </p>
    `;
    return;
  }

  productsGrid.innerHTML = list.map(product => {
    const badgeHtml = product.badge === 'popular'
      ? '<span class="product-badge">الأكثر طلباً</span>'
      : product.badge === 'new'
      ? '<span class="product-badge new">جديد</span>'
      : '';

    const name = escapeHtml(product.name);
    const desc = escapeHtml(product.desc);
    const price = Number(product.price) || 0;
    const categoryLabel = escapeHtml(CATEGORY_NAMES[product.category] || product.category || 'منتجاتنا');
    const image = escapeHtml(product.image || '');
    const orderLink = whatsappLink(`أهلاً إليـها للأزهار 🌸 حابب أطلب: ${product.name} (${price} ج.م)`);

    return `
      <article class="product-card" data-category="${escapeHtml(product.category)}">
        <div class="product-img-wrapper${image ? '' : ' no-img'}">
          ${badgeHtml}
          ${image ? `<img src="${image}" alt="${name}" class="product-img" loading="lazy" onerror="this.parentNode.classList.add('no-img');this.remove()">` : ''}
        </div>
        <div class="product-info">
          <span class="product-category">${categoryLabel}</span>
          <h3 class="product-name">${name}</h3>
          <p class="product-desc">${desc}</p>
          <div class="product-footer">
            <span class="product-price">${price} ج.م</span>
            <a href="${orderLink}" target="_blank" rel="noopener noreferrer" class="btn-order">اطلب</a>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

let lastRaw = null;
function refreshFromAdmin() {
  let raw = null;
  try { raw = localStorage.getItem(STORAGE_KEY); } catch (e) {}
  if (raw !== null && raw === lastRaw) return;
  currentProducts = loadAdminProducts();
  try { lastRaw = localStorage.getItem(STORAGE_KEY); } catch (e) {}
  renderStoreProducts();
}

filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.getAttribute('data-filter') || 'all';
    renderStoreProducts();
  });
});

if (searchInput) searchInput.addEventListener('input', renderStoreProducts);
if (sortSelect) sortSelect.addEventListener('change', renderStoreProducts);

window.addEventListener('storage', event => {
  if (event.key === STORAGE_KEY) refreshFromAdmin();
});
window.addEventListener('focus', refreshFromAdmin);

/* ---------- Contact form ---------- */
const contactForm = document.getElementById('contactForm');

if (contactForm) {
  const dateInput = document.getElementById('clientDate');
  if (dateInput) dateInput.min = new Date().toISOString().split('T')[0];

  contactForm.addEventListener('submit', e => {
    e.preventDefault();

    const val = id => (document.getElementById(id)?.value || '').trim();
    const name = val('clientName');
    const phone = val('clientPhone');
    const occasion = val('clientOccasion');
    const date = val('clientDate');
    const message = val('clientMessage');

    const lines = [
      'أهلاً إليـها للأزهار 🌸',
      `*الاسم:* ${name}`,
      `*الموبايل:* ${phone}`
    ];
    if (occasion) lines.push(`*المناسبة:* ${occasion}`);
    if (date) lines.push(`*ميعاد التوصيل:* ${date}`);
    lines.push(`*تفاصيل الطلب أو الرسالة:* ${message}`);

    window.open(whatsappLink(lines.join('\n')), '_blank', 'noopener,noreferrer');
  });
}

/* ---------- Mobile menu ---------- */
(function initMobileMenu() {
  const btn = document.getElementById('menuBtn');
  const nav = document.getElementById('nav');
  if (!btn || !nav) return;

  function setOpen(open) {
    nav.classList.toggle('nav--open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.innerHTML = open ? '&#10005;' : '&#9776;';
  }

  btn.addEventListener('click', e => {
    e.stopPropagation();
    setOpen(!nav.classList.contains('nav--open'));
  });

  nav.addEventListener('click', e => {
    if (e.target.closest('a')) setOpen(false);
  });

  document.addEventListener('click', e => {
    if (!nav.contains(e.target) && !btn.contains(e.target)) setOpen(false);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') setOpen(false);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) setOpen(false);
  });
})();

refreshFromAdmin();

/* ---------- رقم الواتساب من لوحة التحكم ---------- */
(function syncWhatsApp() {
  document.querySelectorAll('a[href*="wa.me/201061913677"]').forEach(a => {
    a.href = a.href.replace('201061913677', WHATSAPP_NUMBER);
    if (a.classList.contains('contact-link')) {
      a.textContent = WHATSAPP_NUMBER.startsWith('20') ? '0' + WHATSAPP_NUMBER.slice(2) : WHATSAPP_NUMBER;
    }
  });
})();

/* ---------- لمسات حركة خفيفة (بتشتغل بالتاتش وبدون ماوس) ---------- */
(function initEffects() {
  const root = document.documentElement;
  root.classList.add('js');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ظهور العناصر تدريجيًا عند النزول (للي تحت الشاشة بس)
  if (!calm && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(
      '.section-header, .trust__item, .step, .about-content, .about-card, .faq-item, .contact-info-card, .contact-form'
    ).forEach(el => {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.classList.add('reveal');
        io.observe(el);
      }
    });
  }

  // شريط تقدم القراءة + ظل الهيدر
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  const header = document.querySelector('.header');
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = root.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
