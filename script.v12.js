/* ============================================
   ROY COMPUTER HUB – ULTRA PREMIUM APP LOGIC
   Particles · Dynamic Fetch · Search · Animations
   ============================================ */

(function () {
  'use strict';



  /* ========== API & TOOLS ========== */
  const API_URL =
    'https://opensheet.elk.sh/1uJN1eN5pAx8_VOyTGQFfjRw0eZdnAOAMkQ1vHrUxD-s/Sheet1';

  const grid = document.getElementById('tools-grid');
  const loader = document.getElementById('loader');
  const noResults = document.getElementById('no-results');
  const searchInput = document.getElementById('search-input');
  const statTools = document.getElementById('stat-tools');

  let allTools = [];
  
  /* ---- Favorites State ---- */
  let pinnedTools = JSON.parse(localStorage.getItem('royHubPinned')) || [];

  function togglePin(toolName, btnElement, cardElement) {
    if (pinnedTools.includes(toolName)) {
      pinnedTools = pinnedTools.filter(n => n !== toolName);
      btnElement.classList.remove('pinned');
    } else {
      pinnedTools.push(toolName);
      btnElement.classList.add('pinned');
    }
    localStorage.setItem('royHubPinned', JSON.stringify(pinnedTools));
    applyFilters(); // Re-render to sort pins to top
  }

  /* ---- Auto Description Engine ---- */
  const descriptionMap = {
    resiz: 'Resize photo & signature to exact KB/MB instantly.',
    photo: 'Resize photo & signature to exact KB/MB instantly.',
    signature: 'Resize your signature to the required dimensions.',
    resume: 'Create a professional resume quickly by filling in your details.',
    cv: 'Create a professional CV quickly by filling in your details.',
    pdf: 'Convert, merge or compress PDF files easily.',
    compress: 'Compress files to reduce size without losing quality.',
    convert: 'Convert files between different formats instantly.',
    qr: 'Generate or scan QR codes in seconds.',
    password: 'Generate strong & secure passwords instantly.',
    text: 'Powerful text editing & formatting tools at your fingertips.',
    note: 'Create, save and manage your notes online.',
    image: 'Edit, crop or enhance images online for free.',
    video: 'Edit, trim or convert videos quickly.',
    form: 'Fill and submit forms digitally with ease.',
    certificate: 'Generate professional certificates in minutes.',
    typing: 'Practice & improve your typing speed online.',
    translate: 'Translate text between multiple languages instantly.',
    calculator: 'Perform quick calculations online.',
    weather: 'Check real-time weather updates for any location.',
    email: 'Access and manage your email quickly.',
    scanner: 'Scan documents using your camera or upload files.',
    download: 'Download files, media, or documents quickly.',
  };

  function getDescription(name) {
    const lower = name.toLowerCase();
    for (const [key, desc] of Object.entries(descriptionMap)) {
      if (lower.includes(key)) return desc;
    }
    return 'Access this tool quickly and efficiently.';
  }

  /* ---- Lucide Icon fallback ---- */
  const iconMap = {
    resiz: 'maximize', photo: 'image', signature: 'pen-tool', resume: 'file-text', cv: 'file-text',
    pdf: 'file-pdf', compress: 'minimize', convert: 'refresh-cw', qr: 'smartphone', password: 'lock',
    text: 'type', note: 'book', image: 'image', video: 'video', form: 'clipboard',
    certificate: 'award', typing: 'keyboard', translate: 'globe', calculator: 'calculator',
    weather: 'cloud', email: 'mail', scanner: 'scan', download: 'download',
  };

  function getIconName(name) {
    const lower = name.toLowerCase();
    for (const [key, iconName] of Object.entries(iconMap)) {
      if (lower.includes(key)) return iconName;
    }
    return 'settings'; // default tool icon
  }

  /* ---- Category Assignment ---- */
  function getCategory(name) {
    const lower = name.toLowerCase();
    const media = ['resiz', 'photo', 'compress', 'convert', 'image', 'video', 'scanner', 'download'];
    const document = ['signature', 'resume', 'cv', 'pdf', 'text', 'note', 'form', 'certificate', 'typing', 'translate'];
    // const utility = 'qr, password, calculator, weather, email' (default)
    
    if (media.some(k => lower.includes(k))) return 'media';
    if (document.some(k => lower.includes(k))) return 'document';
    return 'utility';
  }

  /* ---- Card Builder ---- */
  function createCard(tool, index) {
    const card = document.createElement('a');
    card.className = 'tool-card';
    card.href = tool.Link;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
    const cleanName = tool.Name.toLowerCase();
    card.setAttribute('data-name', cleanName);
    
    const category = getCategory(tool.Name);
    card.setAttribute('data-category', category);

    const iconName = getIconName(tool.Name);
    const isPinned = pinnedTools.includes(cleanName);

    // Auto-fix broken Cloudinary links from the Google Sheet
    let finalLogo = tool.Logo;
    if (finalLogo && finalLogo.includes('cloudinary.com') && !finalLogo.match(/\.(png|jpg|jpeg|webp|gif|svg)$/i)) {
      finalLogo += '.png';
    }

    card.innerHTML = `
      <div class="tool-tags">
        <span class="tag ${category}">${category.charAt(0).toUpperCase() + category.slice(1)}</span>
        <button class="pin-btn ${isPinned ? 'pinned' : ''}" aria-label="Pin Tool" title="${isPinned ? 'Unpin' : 'Pin to top'}">
          <i data-lucide="star"></i>
        </button>
      </div>
      <div class="tool-logo-wrap">
        ${finalLogo
          ? `
            <img class="tool-logo" src="${finalLogo}" alt="${tool.Name}" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
            <span class="tool-logo-fallback" style="display:none; align-items:center; justify-content:center; width:100%; height:100%;"><i data-lucide="${iconName}"></i></span>
            `
          : `<span class="tool-logo-fallback" style="display:flex; align-items:center; justify-content:center; width:100%; height:100%;"><i data-lucide="${iconName}"></i></span>`
        }
      </div>
      <span class="tool-name">${tool.Name}</span>
      <span class="tool-desc">${getDescription(tool.Name)}</span>
      <span class="tool-cta"><span>Launch App</span> <i data-lucide="arrow-right" class="arrow-icon"></i></span>
    `;

    // Prevent button click from opening the link
    const pinBtn = card.querySelector('.pin-btn');
    pinBtn.addEventListener('click', (e) => {
      e.preventDefault();
      togglePin(cleanName, pinBtn, card);
    });

    // Staggered reveal
    setTimeout(() => card.classList.add('visible'), 50 + index * 40);

    return card;
  }

  /* ---- Render ---- */
  function renderTools(tools) {
    grid.innerHTML = '';
    if (tools.length === 0) {
      noResults.style.display = 'block';
      return;
    }
    noResults.style.display = 'none';
    tools.forEach((tool, i) => grid.appendChild(createCard(tool, i)));
    
    // Initialize Lucide icons on newly added elements
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  /* ---- Count-up animation ---- */
  function animateCount(el, target) {
    let current = 0;
    const step = Math.ceil(target / 20);
    const interval = setInterval(() => {
      current += step;
      if (current >= target) { current = target; clearInterval(interval); }
      el.textContent = current;
    }, 40);
  }

  /* ---- Search & Filter State ---- */
  let currentSearchQuery = '';
  let currentCategory = 'all';

  function applyFilters() {
    let filtered = allTools;
    if (currentCategory !== 'all') {
      filtered = filtered.filter(t => getCategory(t.Name) === currentCategory);
    }
    if (currentSearchQuery) {
      filtered = filtered.filter(t => t.Name.toLowerCase().includes(currentSearchQuery));
    }
    
    // Sort pinned to top
    filtered.sort((a, b) => {
      const aPinned = pinnedTools.includes(a.Name.toLowerCase());
      const bPinned = pinnedTools.includes(b.Name.toLowerCase());
      if (aPinned && !bPinned) return -1;
      if (!aPinned && bPinned) return 1;
      return 0;
    });

    renderTools(filtered);
  }

  let searchTimeout = null;
  searchInput.addEventListener('input', function () {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      currentSearchQuery = this.value.trim().toLowerCase();
      applyFilters();
    }, 150);
  });

  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentCategory = btn.getAttribute('data-filter');
      applyFilters();
    });
  });

  /* ---- Command Palette Engine ---- */
  const cmdOverlay = document.getElementById('cmd-palette');
  const cmdInput = document.getElementById('cmd-input');
  const cmdClose = document.getElementById('cmd-close');
  const cmdResults = document.getElementById('cmd-results');
  let cmdActiveIndex = -1;
  let currentCmdResults = [];

  function toggleCmdPalette() {
    if (cmdOverlay.classList.contains('active')) {
      cmdOverlay.classList.remove('active');
      cmdInput.blur();
    } else {
      cmdOverlay.classList.add('active');
      cmdInput.value = '';
      renderCmdResults([]); // Changed to [] for ultra-clean initial load
      cmdInput.focus();
    }
  }

  // Ctrl+K Shortcut globally
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      toggleCmdPalette();
    }
    if (e.key === 'Escape' && cmdOverlay.classList.contains('active')) {
      toggleCmdPalette();
    }
  });

  // Global expose for dummy onclick in html
  window.openCommandPalette = toggleCmdPalette;

  cmdClose.addEventListener('click', toggleCmdPalette);
  cmdOverlay.addEventListener('click', (e) => {
    if(e.target === cmdOverlay) toggleCmdPalette();
  });

  function renderCmdResults(results) {
    cmdActiveIndex = -1;
    currentCmdResults = results;
    cmdResults.innerHTML = '';
    
    if (results.length === 0) {
      if(cmdInput.value.trim() === '') {
        cmdResults.innerHTML = '<div class="cmd-empty">Type to search tools instantly...</div>';
      } else {
        cmdResults.innerHTML = '<div class="cmd-empty">No tools found matching your search.</div>';
      }
      return;
    }

    results.forEach((tool, i) => {
      const iconName = getIconName(tool.Name);
      const isPinned = pinnedTools.includes(tool.Name.toLowerCase());
      const div = document.createElement('div');
      div.className = 'cmd-item';
      div.setAttribute('data-index', i);
      div.innerHTML = `
        <i data-lucide="${iconName}" class="cmd-item-icon" ${isPinned?'style="color:#facc15"':''}></i>
        <div class="cmd-item-details">
          <span class="cmd-item-name">${tool.Name} ${isPinned?'★':''}</span>
          <span class="cmd-item-desc">${getDescription(tool.Name)}</span>
        </div>
      `;
      div.addEventListener('click', () => {
        window.open(tool.Link, '_blank');
        toggleCmdPalette();
      });
      div.addEventListener('mouseenter', () => {
        updateCmdActiveState(i);
      });
      cmdResults.appendChild(div);
    });

    if (window.lucide) window.lucide.createIcons();
    // Default focus top item
    updateCmdActiveState(0);
  }

  function updateCmdActiveState(index) {
    if (currentCmdResults.length === 0) return;
    const items = cmdResults.querySelectorAll('.cmd-item');
    items.forEach(el => el.classList.remove('selected'));
    
    if (index >= 0 && index < items.length) {
      cmdActiveIndex = index;
      items[index].classList.add('selected');
      items[index].scrollIntoView({ block: 'nearest' });
    }
  }

  cmdInput.addEventListener('input', (e) => {
    const query = e.target.value.trim().toLowerCase();
    if (!query) {
      renderCmdResults([]); // Clear view completely instead of showing default tools
      return;
    }
    const filtered = allTools.filter(t => t.Name.toLowerCase().includes(query)).slice(0, 8);
    renderCmdResults(filtered);
  });

  cmdInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (cmdActiveIndex < currentCmdResults.length - 1) updateCmdActiveState(cmdActiveIndex + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdActiveIndex > 0) updateCmdActiveState(cmdActiveIndex - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (cmdActiveIndex >= 0 && currentCmdResults[cmdActiveIndex]) {
        window.open(currentCmdResults[cmdActiveIndex].Link, '_blank');
        toggleCmdPalette();
      }
    }
  });

  /* ---- Fetch & Init ---- */
  async function init() {
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error('Network error');
      allTools = await res.json();
      loader.style.display = 'none';
      renderTools(allTools);
      if (statTools) animateCount(statTools, allTools.length);
    } catch (err) {
      console.error('Failed to load tools:', err);
      loader.innerHTML =
        '<p style="color:rgba(226,232,240,.4);font-size:.95rem;">Unable to load tools. Please try again later.</p>';
    }
  }

  /* ---- Feedback Engine ---- */
  const starSelect = document.getElementById('star-select');
  let currentRating = 5;
  
  if(starSelect) {
    const setStars = (rating) => {
      currentRating = rating;
      const icons = starSelect.querySelectorAll('i, svg');
      icons.forEach((s, idx) => {
        if(idx < rating) {
          s.classList.add('active');
          s.style.fill = '#facc15';
          s.style.color = '#facc15';
        } else {
          s.classList.remove('active');
          s.style.fill = 'none';
          s.style.color = '#64748b';
        }
      });
    };

    // Event delegation on parent to survive Lucide SVG DOM replacement
    starSelect.addEventListener('click', (e) => {
      const clickedEl = e.target.closest('i, svg');
      if(!clickedEl) return;
      const allIcons = Array.from(starSelect.querySelectorAll('i, svg'));
      const index = allIcons.indexOf(clickedEl);
      if(index !== -1) {
        setStars(index + 1);
      }
    });

    // Wait slightly for Lucide to inject SVGs, then paint initial state
    setTimeout(() => setStars(5), 200);
  }

  const feedbackName = document.getElementById('feedback-name');
  const feedbackText = document.getElementById('feedback-text');
  const submitBtn = document.getElementById('feedback-submit');
  const reviewsList = document.getElementById('reviews-list');

  // Expanded pool of simulated reviews for dynamic daily updates
  const reviewPool = [
    { name: "Rahul Sharma", rating: 5, text: "Amaze performance! The UI is incredibly beautiful and fluid." },
    { name: "Priya Singh", rating: 5, text: "Best digital tool platform I've ever used. Photo Resizer is instant." },
    { name: "Amit Verma", rating: 4, text: "Very handy tools. Typing practice helped me a lot." },
    { name: "Sneha Kapur", rating: 5, text: "The Resume Maker is a lifesaver, saved me hours of work!" },
    { name: "Rohan Das", rating: 5, text: "Super fast and clean design. Minimalist vibe is top notch." },
    { name: "Anjali Gupta", rating: 5, text: "Love the dark mode and the smooth animations. Great job!" },
    { name: "Vikram Raj", rating: 4, text: "PDF tools are really easy to use. Highly recommended." },
    { name: "Kunal Shah", rating: 5, text: "Professional level tools for free. This is unbelievable." },
    { name: "Sonia Mehra", rating: 5, text: "Icon designs are very clean. Everything loads instantly." },
    { name: "Deepak Jha", rating: 4, text: "Great collection of utilities. Very useful for students." }
  ];

  // Dynamic Review logic: Add a "new" review based on the day
  const getDynamicReviews = () => {
    const launchDate = new Date('2025-01-01').getTime();
    const daysSince = Math.floor((Date.now() - launchDate) / (1000 * 60 * 60 * 24));
    
    // Always show the first 2, then pick more based on days passed
    let base = [reviewPool[0], reviewPool[1]];
    for(let i = 2; i < reviewPool.length; i++) {
        // Show only if 'i' matches a pattern of days passed (every 2 days)
        if(daysSince >= (i * 2)) base.unshift(reviewPool[i]);
    }
    return base;
  };

  let savedReviews = JSON.parse(localStorage.getItem('royHubReviews')) || getDynamicReviews();

  function renderReviews() {
    if(!reviewsList) return;
    reviewsList.innerHTML = '';
    const sliceReviews = savedReviews.slice(0, 6);
    sliceReviews.forEach(r => {
      let starsHtml = '';
      for(let i=0; i<5; i++) {
        if(i < r.rating) starsHtml += '<i data-lucide="star" style="width:12px; height:12px; fill: #facc15; color: #facc15"></i>';
        else starsHtml += '<i data-lucide="star" style="width:12px; height:12px; color: #64748b"></i>';
      }
      reviewsList.insertAdjacentHTML('beforeend', `
        <div class="review-item">
          <div class="review-user">
            <span class="review-user-name">${r.name}</span>
            <div class="review-rating">${starsHtml}</div>
          </div>
          <div class="review-content">"${r.text}"</div>
        </div>
      `);
    });
    if(window.lucide) window.lucide.createIcons();
  }

  if(submitBtn) {
    submitBtn.addEventListener('click', () => {
      const n = feedbackName.value.trim();
      const t = feedbackText.value.trim();
      if(!n || !t) return alert("Please type your name and feedback to submit!");
      const newReview = { name: n, rating: currentRating, text: t };
      savedReviews.unshift(newReview);
      localStorage.setItem('royHubReviews', JSON.stringify(savedReviews));
      feedbackName.value = '';
      feedbackText.value = '';
      renderReviews();
    });
  }
  
  // Execute feedback render logic
  renderReviews();

  /* VISITOR COUNTER LOGIC */
  const statVisitors = document.getElementById('stat-visitors');
  
  // Create a subtle "Build Version" tag in footer for the admin
  const footerInner = document.querySelector('.footer-inner');
  const adminRealCount = document.createElement('div');
  adminRealCount.style.cssText = 'font-size:10px; color:rgba(255,255,255,0.15); margin-top:8px; cursor:default;';
  adminRealCount.id = 'admin-real-count';
  adminRealCount.title = "Admin Visitor Metric";
  if(footerInner) footerInner.appendChild(adminRealCount);

  if(statVisitors) {
    // 1. PUBLIC FAKE VISITOR COUNT (Social Proof)
    const launchDate = new Date('2025-01-01').getTime();
    const daysPassed = (Date.now() - launchDate) / (1000 * 60 * 60 * 24);
    const fakeVisitors = Math.floor(15400 + (daysPassed * 48.2)); 
    animateCount(statVisitors, fakeVisitors);

    // 2. PRIVATE REAL VISITOR COUNT (Disguised as Build ID)
    fetch('https://api.counterapi.dev/v1/royhubxyz/visitors/up')
      .then(res => res.json())
      .then(data => {
        adminRealCount.textContent = `Build: 11.0.RC${data.count || 0}`;
        console.log("%cReal Visitor Count: " + data.count, "color: #00f2ff; font-weight: bold;");
      })
      .catch(() => {
        adminRealCount.textContent = 'Build: 11.0.v12';
      });
  }

  // Execute App Init
  init();

})();
