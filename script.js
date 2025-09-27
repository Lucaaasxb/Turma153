// ====== Menu hamburguer ======
function toggleMenu() {
  const navUl = document.querySelector('nav ul');
  navUl.classList.toggle('show');
}

// ====== Modais ======
function openModal(id){
  const modal = document.getElementById(id);
  modal.classList.add('show');
}

function closeModal(id){
  const modal = document.getElementById(id);
  modal.classList.remove('show');
}

// Fecha modal ao clicar fora do conteúdo
window.addEventListener('click', function(event) {
  const modals = document.querySelectorAll('.modal');
  modals.forEach(modal => {
    if(event.target === modal) {
      modal.classList.remove('show');
    }
  });
});

// ====== Fade-in das seções ao rolar ======
const sections = document.querySelectorAll('.hero, .sobre-resumo, .sobre, .portfolio-section, .blog-section, .contato');

function fadeInSections() {
  const triggerBottom = window.innerHeight / 5 * 4;
  sections.forEach(section => {
    const sectionTop = section.getBoundingClientRect().top;
    if(sectionTop < triggerBottom) {
      section.classList.add('visible');
    }
  });
}

window.addEventListener('scroll', fadeInSections);
window.addEventListener('load', fadeInSections); // também anima ao carregar

// ====== Formulário Contato ======
const contactForm = document.getElementById('contact-form');
if(contactForm){
  contactForm.addEventListener('submit', function(e){
    e.preventDefault();
    alert('Mensagem enviada com sucesso!');
    this.reset();
  });
}
