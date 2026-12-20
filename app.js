// Progressive enhancement for Popover API in older browsers
if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js');
}

// 1. Responsive Site Navigation (Modern Web Guidance pattern)
const siteHeader = document.getElementById('site-header');
const headerInner = siteHeader.querySelector('.header-inner');
const siteMenu = document.getElementById('site-menu');
let lastCollapsedWidth = 0;

function updateNavbarLayout() {
  const wasOpen = !siteHeader.classList.contains('is-wide') && siteMenu.matches(':popover-open');
  siteHeader.classList.add('is-measuring', 'is-wide');
  siteMenu.removeAttribute('popover');

  const fits = headerInner.scrollWidth <= headerInner.clientWidth;

  if (!fits) {
    siteHeader.classList.remove('is-wide');
    siteMenu.setAttribute('popover', 'auto');
    lastCollapsedWidth = headerInner.clientWidth;
    if (wasOpen) {
      siteMenu.showPopover();
    }
  }

  requestAnimationFrame(() => {
    siteHeader.classList.remove('is-measuring');
  });
}

const navObserver = new ResizeObserver(() => {
  if (siteHeader.classList.contains('is-wide') || headerInner.clientWidth > lastCollapsedWidth) {
    updateNavbarLayout();
  }
});
navObserver.observe(siteHeader);
navObserver.observe(siteMenu);
updateNavbarLayout();

// Close mobile popover menu when clicking a navigation link
siteMenu.addEventListener('click', (event) => {
  if (event.target.closest('a') && !siteHeader.classList.contains('is-wide')) {
    siteMenu.hidePopover?.();
  }
});

// Active nav link indicator on scroll
const navLinks = Array.from(siteMenu.querySelectorAll('a[href^="#"]'));
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

const sectionObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        const id = `#${entry.target.id}`;
        for (const link of navLinks) {
          if (link.getAttribute('href') === id) {
            link.setAttribute('aria-current', 'page');
          } else {
            link.removeAttribute('aria-current');
          }
        }
      }
    }
  },
  { rootMargin: '-25% 0px -65% 0px' }
);
sections.forEach((sec) => sectionObserver.observe(sec));

// 1b. Dynamic Hero Photo Carousel (auto-play with pause control & thumbnail sync)
const HERO_SLIDES = [
  {
    src: 'assets/images/2569-symposium-1.jpg',
    caption: 'เวทีวิชาการ Inno Research Symposium 2026 ครั้งที่ 15 ณ รร.กาญจนาภิเษกวิทยาลัย นครปฐม'
  },
  {
    src: 'assets/images/2567-symposium-1.jpg',
    caption: 'งานประชุมสัมมนาทางวิชาการ Symposium ครั้งที่ 13 ณ จ.นครปฐม (คว้า 6 เหรียญทอง 3 เหรียญเงิน)'
  },
  {
    src: 'assets/images/2568-ai-chula-1.jpg',
    caption: 'พัฒนาครูด้าน AI & Active Learning ร่วมกับคณะครุศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย ปี 2568'
  },
  {
    src: 'assets/images/2569-robotics-1.jpg',
    caption: 'การอบรม Robotics & AI for Young Innovators ณ รร.กาญจนาภิเษกวิทยาลัย กาฬสินธุ์ ปี 2569'
  },
  {
    src: 'assets/images/2569-ordain-1.jpg',
    caption: 'พิธีบรรพชาสามเณร ๙๓ รูป เฉลิมพระเกียรติฯ ณ วัดโสธรวรารามวรวิหาร จ.ฉะเชิงเทรา'
  },
  {
    src: 'assets/images/kg23-chachoengsao-1.jpg',
    caption: 'การแข่งขันกีฬากาญจนาเกมส์ ครั้งที่ 23 “เมืองฉะเกมส์” ณ จ.ฉะเชิงเทรา'
  }
];

const heroMainImg = document.getElementById('hero-main-img');
const heroMainCaption = document.getElementById('hero-main-caption');
const heroPrevBtn = document.getElementById('hero-prev');
const heroNextBtn = document.getElementById('hero-next');
const heroToggleBtn = document.getElementById('hero-toggle');
const heroThumbs = Array.from(document.querySelectorAll('#hero-thumbs .hero-thumb'));
const heroShowcase = document.querySelector('.hero-showcase');

if (heroMainImg && heroThumbs.length) {
  let heroIndex = 0;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let isPlaying = !prefersReduced;
  let heroTimer = null;

  function showHeroSlide(index) {
    heroIndex = (index + HERO_SLIDES.length) % HERO_SLIDES.length;
    const slide = HERO_SLIDES[heroIndex];

    if (!prefersReduced) {
      heroMainImg.classList.add('is-switching');
      setTimeout(() => {
        heroMainImg.src = slide.src;
        heroMainImg.alt = slide.caption;
        heroMainCaption.textContent = slide.caption;
        heroMainImg.classList.remove('is-switching');
      }, 140);
    } else {
      heroMainImg.src = slide.src;
      heroMainImg.alt = slide.caption;
      heroMainCaption.textContent = slide.caption;
    }

    heroThumbs.forEach((btn, i) => {
      btn.classList.toggle('is-active', i === heroIndex);
    });
  }

  function updateToggleUI() {
    heroToggleBtn.textContent = isPlaying ? '⏸ หยุดเล่น' : '▶ เล่นอัตโนมัติ';
    heroToggleBtn.setAttribute('aria-label', isPlaying ? 'หยุดเลื่อนภาพอัตโนมัติ' : 'เล่นเลื่อนภาพอัตโนมัติ');
  }

  function startAutoPlay() {
    stopAutoPlay();
    if (!isPlaying) return;
    heroTimer = setInterval(() => showHeroSlide(heroIndex + 1), 4500);
  }

  function stopAutoPlay() {
    if (heroTimer) {
      clearInterval(heroTimer);
      heroTimer = null;
    }
  }

  heroPrevBtn.addEventListener('click', () => {
    showHeroSlide(heroIndex - 1);
    startAutoPlay();
  });

  heroNextBtn.addEventListener('click', () => {
    showHeroSlide(heroIndex + 1);
    startAutoPlay();
  });

  heroThumbs.forEach((btn, i) => {
    btn.addEventListener('click', () => {
      showHeroSlide(i);
      startAutoPlay();
    });
  });

  heroToggleBtn.addEventListener('click', () => {
    isPlaying = !isPlaying;
    updateToggleUI();
    if (isPlaying) startAutoPlay();
    else stopAutoPlay();
  });

  heroShowcase.addEventListener('mouseenter', stopAutoPlay);
  heroShowcase.addEventListener('mouseleave', startAutoPlay);

  updateToggleUI();
  startAutoPlay();
}

// 2. Accessible Year Tabs (with hidden="until-found" and keyboard navigation)
const tabContainer = document.querySelector('[data-tabs="years"]');
const tabs = Array.from(tabContainer.querySelectorAll('[role="tab"]'));
const panels = Array.from(tabContainer.querySelectorAll('[role="tabpanel"]'));

function selectTab(selectedTab) {
  for (const tab of tabs) {
    const isSelected = tab === selectedTab;
    tab.setAttribute('aria-selected', String(isSelected));
    tab.tabIndex = isSelected ? 0 : -1;
  }
  for (const panel of panels) {
    const isTarget = panel.id === selectedTab.dataset.target;
    if (isTarget) {
      panel.removeAttribute('hidden');
      panel.tabIndex = 0;
    } else {
      panel.setAttribute('hidden', 'until-found');
      panel.removeAttribute('tabindex');
    }
  }
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (e) => {
    let nextIndex = null;
    if (e.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = tabs.length - 1;

    if (nextIndex !== null) {
      e.preventDefault();
      tabs[nextIndex].focus();
      selectTab(tabs[nextIndex]);
    }
  });
});

panels.forEach((panel) => {
  panel.addEventListener('beforematch', () => {
    const matchingTab = tabs.find((t) => t.dataset.target === panel.id);
    if (matchingTab) selectTab(matchingTab);
  });
});

// 3. Curated 37 Activity Photos Gallery + Native Modal Lightbox
const PHOTOS = [
  // 2567 (12 photos)
  { src: 'assets/images/2567-teacher-1.jpg', year: '2567', title: 'พัฒนาศักยภาพครูด้านหลักสูตรและการจัดการเรียนรู้ฯ สู่ความเป็นนวัตกร (นครปฐม)' },
  { src: 'assets/images/2567-teacher-2.jpg', year: '2567', title: 'กิจกรรมการอบรมพัฒนาศักยภาพครูกลุ่มโรงเรียนกาญจนาฯ ปี 2567' },
  { src: 'assets/images/2567-research-1.jpg', year: '2567', title: 'พัฒนานวัตกรรมโดยใช้กระบวนการวิจัยสำหรับนักเรียน ณ รร.เฉลิมพระเกียรติฯ สกลนคร' },
  { src: 'assets/images/2567-research-2.jpg', year: '2567', title: 'นักเรียนฝึกปฏิบัติการวิจัยและสร้างสรรค์นวัตกรรมระดับโรงเรียน ปี 2567' },
  { src: 'assets/images/2567-facilitator-1.jpg', year: '2567', title: 'พัฒนาผู้บริหาร ครู และบุคลากรทางการศึกษา สู่นักกระบวนกร (เพชรบูรณ์/กระบี่)' },
  { src: 'assets/images/2567-facilitator-2.jpg', year: '2567', title: 'กิจกรรมกลุ่มแลกเปลี่ยนเรียนรู้หลักสูตรนักกระบวนกร ปี 2567' },
  { src: 'assets/images/2567-benja-1.jpg', year: '2567', title: 'ค่ายบ่มเพาะนักนวัตกร สร้างคนดี เบญจวิถีกาญจนา ณ รร.กาญจนาฯ อุทัยธานี' },
  { src: 'assets/images/2567-benja-2.jpg', year: '2567', title: 'กิจกรรมพัฒนาคุณลักษณะอันพึงประสงค์และเบญจวิถีกาญจนา ปี 2567' },
  { src: 'assets/images/2567-robot-1.jpg', year: '2567', title: 'เสริมประสบการณ์หุ่นยนต์และ AI Robot / INEX ณ จ.สุพรรณบุรี' },
  { src: 'assets/images/2567-robot-2.jpg', year: '2567', title: 'นักเรียนฝึกปฏิบัติการเขียนโปรแกรมและประกอบหุ่นยนต์ AI ปี 2567' },
  { src: 'assets/images/2567-symposium-1.jpg', year: '2567', title: 'งานประชุมสัมมนาทางวิชาการ Symposium ครั้งที่ 13 ณ จ.นครปฐม' },
  { src: 'assets/images/2567-symposium-2.jpg', year: '2567', title: 'การนำเสนอผลงานวิจัยและนวัตกรรมนักเรียน Symposium ครั้งที่ 13' },

  // 2568 (10 photos)
  { src: 'assets/images/2568-ai-chula-1.jpg', year: '2568', title: 'อบรมครู AI & Active Learning ร่วมกับคณะครุศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย' },
  { src: 'assets/images/2568-ai-chula-2.jpg', year: '2568', title: 'เวิร์กชอปออกแบบการเรียนรู้ DNA นวัตกร ร่วมกับคณาจารย์จุฬาฯ ปี 2568' },
  { src: 'assets/images/2568-youth-1.jpg', year: '2568', title: 'ค่ายพัฒนานวัตกรรมโดยใช้กระบวนการวิจัย “ยุวนวัตกร” ณ รร.เฉลิมพระเกียรติฯ สกลนคร' },
  { src: 'assets/images/2568-youth-2.jpg', year: '2568', title: 'นักเรียนระดับ ม.ต้น และ ม.ปลาย ระดมสมองสร้างโครงงานวิจัย ปี 2568' },
  { src: 'assets/images/2568-benja-1.jpg', year: '2568', title: 'ค่ายบ่มเพาะนักนวัตกร สร้างคนดี เบญจวิถีกาญจนา ณ รร.กาญจนาฯ นครปฐม' },
  { src: 'assets/images/2568-benja-2.jpg', year: '2568', title: 'กิจกรรมสร้างเครือข่ายเยาวชนเบญจวิถีกาญจนา 10 โรงเรียน ปี 2568' },
  { src: 'assets/images/2568-symposium-1.jpg', year: '2568', title: 'เวทีวิชาการ Symposium ครั้งที่ 14 ณ รร.กาญจนาภิเษกวิทยาลัย สุพรรณบุรี' },
  { src: 'assets/images/2568-symposium-2.jpg', year: '2568', title: 'บรรยากาศการนำเสนอผลงานและแข่งขันหุ่นยนต์ Symposium ครั้งที่ 14' },
  { src: 'assets/images/2568-exec-1.jpg', year: '2568', title: 'พัฒนาศักยภาพครูและผู้บริหารและการจัดการเรียนรู้ที่เป็นเลิศฯ ณ จ.สุพรรณบุรี' },
  { src: 'assets/images/2568-exec-2.jpg', year: '2568', title: 'การประชุมแลกเปลี่ยนแนวปฏิบัติที่เป็นเลิศของผู้บริหารและครู ปี 2568' },

  // 2569 (15 photos)
  { src: 'assets/images/2569-ai-design-1.jpg', year: '2569', title: 'อบรมออกแบบการเรียนรู้เสริมทักษะนวัตกรโดยใช้ AI ณ จ.สุพรรณบุรี' },
  { src: 'assets/images/2569-surat-1.jpg', year: '2569', title: 'ประชุมเชิงปฏิบัติการพัฒนานักนวัตกรยุคใหม่ ณ จ.สุราษฎร์ธานี' },
  { src: 'assets/images/2569-surat-2.jpg', year: '2569', title: 'กิจกรรมการเรียนรู้เชิงรุกและสร้างสรรค์นวัตกรรมครู ณ จ.สุราษฎร์ธานี' },
  { src: 'assets/images/2569-od-1.jpg', year: '2569', title: 'โครงการเสริมสร้างศักยภาพบุคลากรเพื่อการพัฒนาองค์กร (OD) ณ จ.สุราษฎร์ธานี' },
  { src: 'assets/images/2569-canva-1.jpg', year: '2569', title: 'อบรมเชิงปฏิบัติการสร้างนวัตกรรม/วิจัยในชั้นเรียน และ Canva & AI ณ รร.สกลนคร' },
  { src: 'assets/images/2569-canva-2.jpg', year: '2569', title: 'คณะครูฝึกปฏิบัติการใช้เทคโนโลยี AI และ Canva เพื่อการจัดการเรียนรู้' },
  { src: 'assets/images/2569-newgen-1.jpg', year: '2569', title: 'กิจกรรม New Gen KCN Innovator หัวใจเบญจวิถี สู่นวัตกรคนดีแห่งศาสตร์พระราชา' },
  { src: 'assets/images/2569-newgen-2.jpg', year: '2569', title: 'นักเรียนร่วมกิจกรรมพัฒนาบุคลิกภาพและทักษะนวัตกรยุคใหม่ ปี 2569' },
  { src: 'assets/images/2569-snru-1.jpg', year: '2569', title: 'พัฒนานวัตกรรมวิทย์–คณิตและ AI ร่วมกับ ม.ราชภัฏสกลนคร' },
  { src: 'assets/images/2569-snru-2.jpg', year: '2569', title: 'การทดลองวิทยาศาสตร์และให้คำปรึกษาโครงงานวิจัยร่วมกับคณาจารย์ มรภ.สกลนคร' },
  { src: 'assets/images/2569-robotics-1.jpg', year: '2569', title: 'อบรม Robotics & AI for Young Innovators ณ รร.กาญจนาฯ กาฬสินธุ์' },
  { src: 'assets/images/2569-robotics-2.jpg', year: '2569', title: 'นักเรียนฝึกปฏิบัติการควบคุมหุ่นยนต์ AI Mission & ROS Robot' },
  { src: 'assets/images/2569-coding-1.jpg', year: '2569', title: 'ค่ายทักษะการคิดเชิงคำนวณและการเขียนโปรแกรม Coding ปี 2569' },
  { src: 'assets/images/2569-symposium-1.jpg', year: '2569', title: 'เวทีประชุมวิชาการ Inno Research Symposium 2026 ครั้งที่ 15 ณ นครปฐม' },
  { src: 'assets/images/2569-symposium-2.jpg', year: '2569', title: 'ความสำเร็จ 13 รางวัล บนเวที Inno Research Symposium 2026 ครั้งที่ 15' },

  // Network-wide activities (15 photos)
  { src: 'assets/images/2568-ordain-1.jpg', year: '2568', category: 'network', title: 'พิธีเปิดโครงการบรรพชาสามเณรเฉลิมพระเกียรติฯ ปี 2568 ณ วัดโภคาจูฑามาตย์ จ.กระบี่ (74 รูป)' },
  { src: 'assets/images/2568-ordain-2.jpg', year: '2568', category: 'network', title: 'ผู้ว่าราชการจังหวัดกระบี่เป็นประธานเปิดพิธีบรรพชาสามเณรฯ ปี 2568 (28 มิ.ย. – 4 ก.ค. 2568)' },
  { src: 'assets/images/2568-ordain-3.jpg', year: '2568', category: 'network', title: 'คณะผู้บริหาร ครู และนักเรียนกลุ่มโรงเรียนกาญจนาฯ ร่วมพิธีบรรพชา ณ จ.กระบี่ ปี 2568' },
  { src: 'assets/images/2569-ordain-1.jpg', year: '2569', category: 'network', title: 'พิธีบรรพชาสามเณร ๙๓ รูป ณ วัดโสธรวรารามวรวิหาร จ.ฉะเชิงเทรา (4–11 ส.ค. 2569)' },
  { src: 'assets/images/2569-ordain-2.jpg', year: '2569', category: 'network', title: 'สามเณรกลุ่มโรงเรียนกาญจนาภิเษกวิทยาลัยฯ ถวายเป็นพระราชกุศล (5 ส.ค. 2569)' },
  { src: 'assets/images/2569-ordain-3.jpg', year: '2569', category: 'network', title: 'กิจกรรมอบรมธรรมะและปฏิบัติศาสนกิจ โครงการบรรพชาสามเณรเฉลิมพระเกียรติฯ ปี 2569' },
  { src: 'assets/images/kg21-krabi-1.jpg', year: '2566', category: 'network', title: 'พิธีเปิดกาญจนาเกมส์ ครั้งที่ 21 ณ รร.กาญจนาภิเษกวิทยาลัย กระบี่ (18–21 ส.ค. 2566)' },
  { src: 'assets/images/kg21-krabi-2.jpg', year: '2566', category: 'network', title: 'บรรยากาศการแข่งขันกีฬา กาญจนาเกมส์ ครั้งที่ 21 จ.กระบี่' },
  { src: 'assets/images/kg21-krabi-3.jpg', year: '2566', category: 'network', title: 'ทัพนักกีฬาและคณะครู กาญจนาเกมส์ ครั้งที่ 21 “เทิดองค์ราชัน สานสัมพันธ์กาญจนาเกมส์”' },
  { src: 'assets/images/kg22-chaiyaphum-1.jpg', year: '2567', category: 'network', title: 'พิธีเปิดกาญจนาเกมส์ ครั้งที่ 22 ณ รร.กาญจนาภิเษกวิทยาลัย ชัยภูมิ (2–6 ธ.ค. 2567)' },
  { src: 'assets/images/kg22-chaiyaphum-2.jpg', year: '2567', category: 'network', title: 'ขบวนพาเหรดและนักกีฬา 10 โรงเรียน กาญจนาเกมส์ ครั้งที่ 22 จ.ชัยภูมิ' },
  { src: 'assets/images/kg22-chaiyaphum-3.jpg', year: '2567', category: 'network', title: 'การแข่งขันกีฬา กาญจนาเกมส์ ครั้งที่ 22 “เกมแห่งศักดิ์ศรี สดุดีองค์ราชัน”' },
  { src: 'assets/images/kg23-chachoengsao-1.jpg', year: '2568', category: 'network', title: 'พิธีเปิดกาญจนาเกมส์ ครั้งที่ 23 “เมืองฉะเกมส์” ณ รร.กาญจนาฯ ฉะเชิงเทรา (1–5 ก.ย. 2568)' },
  { src: 'assets/images/kg23-chachoengsao-2.jpg', year: '2568', category: 'network', title: 'บรรยากาศการแข่งขันกีฬาและกองเชียร์ กาญจนาเกมส์ ครั้งที่ 23 จ.ฉะเชิงเทรา' },
  { src: 'assets/images/kg23-chachoengsao-3.jpg', year: '2568', category: 'network', title: 'สานสัมพันธ์เครือข่าย 10 โรงเรียนในกาญจนาเกมส์ ครั้งที่ 23 “เมืองฉะเกมส์”' }
];

const galleryGrid = document.getElementById('gallery-grid');
const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
let currentFilter = 'all';
let visiblePhotos = PHOTOS;
let activeIndex = 0;

function renderGallery(filter) {
  currentFilter = filter;
  if (filter === 'all') {
    visiblePhotos = PHOTOS;
  } else if (filter === 'network') {
    visiblePhotos = PHOTOS.filter((p) => p.category === 'network');
  } else {
    visiblePhotos = PHOTOS.filter((p) => p.year === filter);
  }

  galleryGrid.innerHTML = '';
  const frag = document.createDocumentFragment();

  visiblePhotos.forEach((photo, idx) => {
    const figure = document.createElement('figure');
    figure.className = 'gallery-item';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gallery-trigger';
    btn.addEventListener('click', () => openLightbox(idx));

    const img = document.createElement('img');
    img.src = photo.src;
    img.alt = photo.title;
    img.loading = 'lazy';
    img.width = 400;
    img.height = 300;

    const caption = document.createElement('figcaption');
    caption.className = 'gallery-caption';
    caption.innerHTML = `<span class="gallery-year">ปีงบประมาณ ${photo.year}</span><p>${photo.title}</p>`;

    btn.append(img, caption);
    figure.appendChild(btn);
    frag.appendChild(figure);
  });

  galleryGrid.appendChild(frag);
}

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    renderGallery(btn.dataset.filter);
  });
});

renderGallery('all');

// Native <dialog> Lightbox
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxTitle = document.getElementById('lightbox-title');
const lightboxCounter = document.getElementById('lightbox-counter');
const prevBtn = document.getElementById('lightbox-prev');
const nextBtn = document.getElementById('lightbox-next');

function updateLightboxView() {
  const item = visiblePhotos[activeIndex];
  if (!item) return;
  lightboxTitle.textContent = `ภาพกิจกรรม ปีงบประมาณ ${item.year}`;
  lightboxImg.src = item.src;
  lightboxImg.alt = item.title;
  lightboxCaption.textContent = item.title;
  lightboxCounter.textContent = `${activeIndex + 1} / ${visiblePhotos.length}`;
}

function openLightbox(index) {
  activeIndex = index;
  updateLightboxView();
  lightbox.showModal();
}

prevBtn.addEventListener('click', () => {
  activeIndex = (activeIndex - 1 + visiblePhotos.length) % visiblePhotos.length;
  updateLightboxView();
});

nextBtn.addEventListener('click', () => {
  activeIndex = (activeIndex + 1) % visiblePhotos.length;
  updateLightboxView();
});

lightbox.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    prevBtn.click();
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    nextBtn.click();
  }
});

// Fallback for closedby="any" on browsers without native support (e.g. Safari)
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  lightbox.addEventListener('pointerdown', (e) => {
    pressedOutside = outside(e, lightbox);
  });
  lightbox.addEventListener('pointerup', (e) => {
    if (pressedOutside && outside(e, lightbox)) {
      lightbox.close();
    }
  });
}
