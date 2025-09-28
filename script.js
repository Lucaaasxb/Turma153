/* =========================
   GLOBAL INTERACTIONS
   ========================= */
document.addEventListener('DOMContentLoaded', () => {
  // menu toggle (mobile)
  const navToggle = document.querySelector('.nav-toggle');
  const mainNav = document.querySelector('.main-nav');
  navToggle && navToggle.addEventListener('click', () => mainNav.classList.toggle('show'));

  // Scroll to top button
  const btnTopo = document.getElementById('btnTopo');
  window.addEventListener('scroll', () => {
    if (!btnTopo) return;
    if (window.scrollY > 240) btnTopo.style.display = 'flex';
    else btnTopo.style.display = 'none';
  });
  btnTopo && btnTopo.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // scroll anim reveal
  const animEls = document.querySelectorAll('.scroll-anim');
  const reveal = () => {
    const vh = window.innerHeight;
    animEls.forEach((el, i) => {
      const rect = el.getBoundingClientRect();
      const delay = Number(el.dataset.delay) || 0;
      if (rect.top < vh - 80) {
        setTimeout(()=> el.classList.add('show'), delay);
      }
    });
  };
  reveal();
  window.addEventListener('scroll', reveal);
  window.addEventListener('resize', reveal);

  // subscribe sample
  const subscribeForm = document.getElementById('subscribeForm');
  subscribeForm && subscribeForm.addEventListener('submit', e => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    if(!email) return alert('Digite um e-mail válido.');
    // efeito curto
    const btn = subscribeForm.querySelector('button');
    btn.textContent = 'Inscrito ✓';
    setTimeout(()=> btn.textContent = 'Inscrever', 2200);
  });

  /* =========================
     BLOG: render + search + modal
     ========================= */
  const postsGrid = document.getElementById('postsGrid');
  const postsData = window._EXEMPLO_POSTS || [];
  function renderPosts(list){
    if(!postsGrid) return;
    postsGrid.innerHTML = '';
    list.forEach(post => {
      const card = document.createElement('article');
      card.className = 'post-card card scroll-anim';
      card.innerHTML = `
        <h3>${post.title}</h3>
        <p>${post.excerpt || ''}</p>
        <div class="post-actions">
          <button class="read-btn" data-id="${post.id}">Ler</button>
          <span class="muted">${post.tag || ''}</span>
        </div>
      `;
      postsGrid.appendChild(card);
    });
    // bind read
    document.querySelectorAll('.read-btn').forEach(b => {
      b.addEventListener('click', () => {
        const id = Number(b.dataset.id);
        const post = postsData.find(p => p.id === id);
        if(post){ openReadModal(post.title, post.body || post.excerpt); }
      });
    });
  }
  renderPosts(postsData);

  const searchInput = document.getElementById('searchInput');
  const filterSelect = document.getElementById('filterSelect');
  if(searchInput){
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.toLowerCase();
      const tag = filterSelect ? filterSelect.value : 'all';
      const filtered = postsData.filter(p => {
        const matchesTag = (tag === 'all') ? true : p.tag === tag;
        return matchesTag && (p.title.toLowerCase().includes(q) || (p.excerpt||'').toLowerCase().includes(q));
      });
      renderPosts(filtered);
      reveal();
    });
  }
  if(filterSelect){
    filterSelect.addEventListener('change', () => { searchInput && searchInput.dispatchEvent(new Event('input')); });
  }

  // Read modal
  const readModal = document.getElementById('readModal');
  const readTitle = document.getElementById('readTitle');
  const readBody = document.getElementById('readBody');
  const closeRead = document.querySelector('.close-read');
  function openReadModal(title, body){
    if(!readModal) return;
    readTitle.textContent = title;
    readBody.textContent = body;
    readModal.style.display = 'flex';
    setTimeout(()=> readModal.classList.add('show'), 20);
  }
  if(closeRead) closeRead.addEventListener('click', () => { readModal.style.display = 'none'; readModal.classList.remove('show'); });
  window.addEventListener('click', e => { if(e.target === readModal) { readModal.style.display = 'none'; readModal.classList.remove('show'); } });

  /* =========================
     PORTFÓLIO: modal + thumbs carousel
     ========================= */
  const gridPortfolio = document.getElementById('gridPortfolio');
  const portfolioModal = document.getElementById('portfolioModal');
  const portfolioImg = document.getElementById('portfolioImg');
  const portfolioName = document.getElementById('portfolioName');
  const portfolioBio = document.getElementById('portfolioBio');
  const portfolioLinks = document.getElementById('portfolioLinks');
  const thumbs = document.getElementById('thumbs');
  const closePortfolio = document.querySelector('.close-portfolio');

  document.querySelectorAll('.aluno-card, .aluno-card *').forEach(()=>{}); // safe

  document.querySelectorAll('.aluno-card').forEach(card => {
    card.addEventListener('click', () => {
      const nome = card.dataset.nome || 'Aluno';
      const bio = card.dataset.bio || '';
      const links = JSON.parse(card.dataset.links || '{}');
      const imagens = JSON.parse(card.dataset.imagens || '[]');

      portfolioName.textContent = nome;
      portfolioBio.textContent = bio;
      portfolioLinks.innerHTML = '';
      for(const k in links){
        const a = document.createElement('a');
        a.href = links[k]; a.target = '_blank';
        a.textContent = k;
        a.className = 'btn ghost';
        a.style.marginRight = '8px';
        portfolioLinks.appendChild(a);
      }

      // imagens
      if(imagens && imagens.length){
        portfolioImg.src = imagens[0];
        thumbs.innerHTML = imagens.map(src => `<img src="${src}" role="button">`).join('');
        // bind thumb clicks
        thumbs.querySelectorAll('img').forEach((t, idx) => {
          t.addEventListener('click', ()=> portfolioImg.src = imagens[idx]);
        });
      } else {
        portfolioImg.src = 'img/placeholder.jpg';
        thumbs.innerHTML = '';
      }

      portfolioModal.style.display = 'flex';
    });
  });

  closePortfolio && closePortfolio.addEventListener('click', () => { portfolioModal.style.display = 'none'; });
  window.addEventListener('click', e => { if(e.target === portfolioModal) portfolioModal.style.display = 'none'; });

  /* =========================
     Noticias: timeline lazy effects (if any)
     ========================= */
  // nothing special here — ready to add dynamic items if you want

});
