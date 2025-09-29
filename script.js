/* script.js — interações: menu, theme, parallax, scroll reveal, blog render, modals, carousel, subscribe */
document.addEventListener('DOMContentLoaded', () => {
  /* ========== UTIL / ELEMENTS ========== */
  const navToggle = document.querySelector('.nav-toggle');
  const mainNav = document.querySelector('.main-nav');
  const btnTopo = document.getElementById('btnTopo');
  const themeToggles = document.querySelectorAll('.theme-toggle');
  const root = document.documentElement;
  const animEls = Array.from(document.querySelectorAll('.scroll-anim'));

  /* ========== MOBILE NAV ========== */
  navToggle && navToggle.addEventListener('click', () => {
    mainNav && mainNav.classList.toggle('show');
  });

  /* ========== THEME (dark/light) with localStorage ========== */
  function applyTheme(theme){
    if(theme === 'light') document.documentElement.classList.add('light'), localStorage.setItem('site-theme','light');
    else document.documentElement.classList.remove('light'), localStorage.setItem('site-theme','dark');
  }
  const saved = localStorage.getItem('site-theme') || 'dark';
  applyTheme(saved);
  themeToggles.forEach(btn => btn.addEventListener('click', () => {
    const isLight = document.documentElement.classList.contains('light');
    applyTheme(isLight ? 'dark' : 'light');
    // small pulse feedback
    btn.animate([{transform:'scale(1)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],{duration:260});
  }));

  /* ========== SCROLL-TO-TOP BUTTON ========== */
  window.addEventListener('scroll', () => {
    if(!btnTopo) return;
    if(window.scrollY > 240) btnTopo.style.display = 'flex';
    else btnTopo.style.display = 'none';
  });
  btnTopo && btnTopo.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ========== STAGGERED REVEAL (scroll) ========== */
  function revealOnScroll(){
    const vh = window.innerHeight;
    animEls.forEach(el => {
      const rect = el.getBoundingClientRect();
      const delay = Number(el.dataset.delay) || 0;
      if(rect.top < vh - 80){
        setTimeout(()=> el.classList.add('show'), delay);
      }
    });
  }
  revealOnScroll();
  ['scroll','resize'].forEach(evt => window.addEventListener(evt, revealOnScroll));

  /* ========== PARALLAX (light) for hero layers ========== */
  const hero = document.getElementById('hero');
  if(hero){
    window.addEventListener('scroll', () => {
      const offset = window.scrollY;
      const layerBack = hero.querySelector('.layer-back');
      const layerMid = hero.querySelector('.layer-mid');
      if(layerBack) layerBack.style.transform = `translateY(${offset * -0.05}px)`;
      if(layerMid) layerMid.style.transform = `translateY(${offset * -0.08}px)`;
    });
  }

  /* ========== SUBSCRIBE (micro animation) ========== */
  const subscribeForm = document.getElementById('subscribeForm');
  subscribeForm && subscribeForm.addEventListener('submit', e => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    if(!email) return alert('Digite um e-mail válido.');
    const btn = subscribeForm.querySelector('button');
    btn.textContent = 'Inscrito ✓';
    btn.animate([{transform:'scale(1)'},{transform:'scale(1.04)'},{transform:'scale(1)'}],{duration:400});
    setTimeout(()=> btn.textContent = 'Inscrever', 2200);
    subscribeForm.reset();
  });

  /* ========== BLOG: render + search + modal ========== */
  const postsGrid = document.getElementById('postsGrid');
  const postsData = window._EXEMPLO_POSTS || [];
  function renderPosts(list){
    if(!postsGrid) return;
    postsGrid.innerHTML = '';
    list.forEach((post,i) => {
      const card = document.createElement('article');
      card.className = 'post-card card scroll-anim';
      card.dataset.delay = 80 + i*60;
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
    attachReadButtons();
    revealOnScroll();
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
    });
  }
  filterSelect && filterSelect.addEventListener('change', () => searchInput && searchInput.dispatchEvent(new Event('input')));

  // read modal
  const readModal = document.getElementById('readModal');
  const readTitle = document.getElementById('readTitle');
  const readBody = document.getElementById('readBody');
  const closeRead = document.querySelector('.close-read');
  function attachReadButtons(){
    document.querySelectorAll('.read-btn').forEach(b => {
      b.addEventListener('click', () => {
        const id = Number(b.dataset.id);
        const post = postsData.find(p => p.id === id);
        if(post) openReadModal(post.title, post.body || post.excerpt);
        // micro bounce
        b.animate([{transform:'scale(1)'},{transform:'scale(.96)'},{transform:'scale(1)'}],{duration:180});
      });
    });
  }
  function openReadModal(title, body){
    if(!readModal) return;
    readTitle.textContent = title;
    readBody.textContent = body;
    readModal.style.display = 'flex';
    setTimeout(()=> readModal.classList.add('show'), 20);
  }
  closeRead && closeRead.addEventListener('click', () => { readModal.style.display = 'none'; readModal.classList.remove('show'); });
  window.addEventListener('click', e => { if(e.target === readModal) { readModal.style.display = 'none'; readModal.classList.remove('show'); } });

  /* ========== PORTFOLIO: modal + carousel ========== */
  const portfolioModal = document.getElementById('portfolioModal');
  const portfolioImg = document.getElementById('portfolioImg');
  const portfolioName = document.getElementById('portfolioName');
  const portfolioBio = document.getElementById('portfolioBio');
  const portfolioLinks = document.getElementById('portfolioLinks');
  const thumbs = document.getElementById('thumbs');
  const closePortfolio = document.querySelector('.close-portfolio');
  const arrowLeft = document.getElementById('arrowLeft');
  const arrowRight = document.getElementById('arrowRight');

  let currentImages = [];
  let currentIndex = 0;

  function openPortfolio(card){
    const nome = card.dataset.nome || 'Aluno';
    const bio = card.dataset.bio || '';
    const descricao = card.dataset.descricao || '';
    const links = JSON.parse(card.dataset.links || '{}');
    const imagens = JSON.parse(card.dataset.imagens || '[]');

    portfolioName.textContent = nome;
    portfolioBio.textContent = bio;
    if(descricao) portfolioBio.textContent += '\n\n' + descricao;

    // links
    portfolioLinks.innerHTML = '';
    for(const k in links){
      const a = document.createElement('a');
      a.href = links[k]; a.target = '_blank';
      a.textContent = k;
      a.className = 'btn ghost';
      portfolioLinks.appendChild(a);
    }

    // imagens
    currentImages = imagens.length ? imagens : ['img/placeholder.jpg'];
    currentIndex = 0;
    portfolioImg.style.opacity = 0;
    setTimeout(()=> { portfolioImg.src = currentImages[0]; portfolioImg.style.opacity = 1; }, 120);

    // thumbs
    thumbs.innerHTML = currentImages.map((s, idx) => `<img src="${s}" data-idx="${idx}" ${idx===0? 'class="active"':''}>`).join('');
    thumbs.querySelectorAll('img').forEach(t => {
      t.addEventListener('click', ()=> {
        const idx = Number(t.dataset.idx);
        changePortfolioImage(idx);
      });
    });

    portfolioModal.style.display = 'flex';
    setTimeout(()=> portfolioModal.classList.add('show'), 20);
  }

  function changePortfolioImage(idx){
    if(idx < 0) idx = currentImages.length - 1;
    if(idx >= currentImages.length) idx = 0;
    currentIndex = idx;
    portfolioImg.style.opacity = 0;
    setTimeout(()=> {
      portfolioImg.src = currentImages[idx];
      portfolioImg.style.opacity = 1;
      // thumbs active
      thumbs.querySelectorAll('img').forEach((img, i) => img.classList.toggle('active', i === idx));
    }, 180);
  }

  document.querySelectorAll('.aluno-card').forEach(card => {
    card.addEventListener('click', () => openPortfolio(card));
  });

  closePortfolio && closePortfolio.addEventListener('click', () => { portfolioModal.style.display = 'none'; portfolioModal.classList.remove('show'); });
  window.addEventListener('click', e => { if(e.target === portfolioModal) { portfolioModal.style.display = 'none'; portfolioModal.classList.remove('show'); } });

  arrowLeft && arrowLeft.addEventListener('click', () => { changePortfolioImage(currentIndex - 1); });
  arrowRight && arrowRight.addEventListener('click', () => { changePortfolioImage(currentIndex + 1); });

  /* allow keyboard navigation when modal open */
  window.addEventListener('keydown', e => {
    if(portfolioModal && portfolioModal.style.display === 'flex'){
      if(e.key === 'ArrowLeft') changePortfolioImage(currentIndex - 1);
      if(e.key === 'ArrowRight') changePortfolioImage(currentIndex + 1);
      if(e.key === 'Escape') { portfolioModal.style.display = 'none'; portfolioModal.classList.remove('show'); }
    }
    if(readModal && readModal.style.display === 'flex' && e.key === 'Escape'){
      readModal.style.display = 'none'; readModal.classList.remove('show');
    }
  });

  /* ========== tiny accessibility focus helpers (optional) ========== */
  document.querySelectorAll('a,button,input,select').forEach(el => {
    el.addEventListener('focus', ()=> el.classList.add('focus-ring'));
    el.addEventListener('blur', ()=> el.classList.remove('focus-ring'));
  });

});

// Função para carregar posts no Blog
async function carregarPosts() {
  const res = await fetch("data/posts.json");
  const posts = await res.json();
  renderBlogCards(posts);
  // Eventos de pesquisa/filtro
  const search = document.getElementById('searchInput');
  const filter = document.getElementById('filterSelect');
  if(search) search.addEventListener('input', () => renderBlogCards(posts));
  if(filter) filter.addEventListener('change', () => renderBlogCards(posts));
}

  function renderBlogCards(posts) {
    const container = document.getElementById("posts");
    if (container) {
      container.innerHTML = "";
      const search = document.getElementById('searchInput')?.value?.toLowerCase() || '';
      const filter = document.getElementById('filterSelect')?.value || 'all';
      posts.filter(post => {
        let tema = 'all';
        if(post.titulo.match(/mercado|trabalho|networking/i)) tema = 'mercado';
        else if(post.titulo.match(/tecnolog|ferramenta|desenvolvedor/i)) tema = 'tecnologia';
        else if(post.titulo.match(/design|portf[oó]lio/i)) tema = 'design';
        else if(post.titulo.match(/projeto|turma/i)) tema = 'projetos';
        else if(post.titulo.match(/dica/i)) tema = 'dicas';
        const matchTema = (filter === 'all' || filter === tema);
        const matchBusca = (
          post.titulo.toLowerCase().includes(search) ||
          (post.resumo && post.resumo.toLowerCase().includes(search))
        );
        return matchTema && matchBusca;
      }).forEach(post => {
        container.innerHTML += `
          <div class="post-card">
            <img src="${post.imagem}" alt="${post.titulo}">
            <div class="post-card-content">
              <h3>${post.titulo}</h3>
              <p>${post.resumo}</p>
              ${(post.autor || post.data) ? `<div class='meta' style='margin-bottom:0.7rem;color:var(--muted,#9aa4c0);font-size:0.97rem;'>${post.data ? `🗓️ ${post.data}` : ''}${post.data && post.autor ? ' • ' : ''}${post.autor ? `👤 ${post.autor}` : ''}</div>` : ''}
              <a href="post.html?id=${post.id}">Ler mais</a>
            </div>
          </div>
        `;
      });
    }
  }
// fim da função renderBlogCards

// Função para carregar conteúdo de um post individual
async function carregarPostIndividual() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  if (!id) return;

  const res = await fetch("data/posts.json");
  const posts = await res.json();
  const post = posts.find(p => p.id == id);

  const container = document.getElementById("post-container");
  if (post && container) {
    container.innerHTML = `
      <article>
        <h2>${post.titulo}</h2>
        <p class="meta">Publicado em ${post.data} por ${post.autor}</p>
        <img src="${post.imagem}" alt="${post.titulo}">
        <div class="conteudo">${post.conteudo}</div>
        <a href="blog.html" class="btn voltar">← Voltar ao Blog</a>
      </article>
    `;
  }
}

// Detecta em qual página está
if (document.body.contains(document.getElementById("posts"))) {
  carregarPosts();
} else if (document.body.contains(document.getElementById("post-container"))) {
  carregarPostIndividual();
}

