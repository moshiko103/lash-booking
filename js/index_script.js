// Gallery modal logic
const galleryImgs = Array.from(document.querySelectorAll('.gallery-img img'));
const modal = document.getElementById('modal');
const modalImg = document.getElementById('modalImg');
const modalClose = document.getElementById('modalClose');
const modalPrev = document.getElementById('modalPrev');
const modalNext = document.getElementById('modalNext');
let currentIdx = 0;

function openModal(idx) {
  currentIdx = idx;
  modalImg.src = galleryImgs[idx].getAttribute('data-full');
  modalImg.alt = galleryImgs[idx].alt;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  modal.classList.remove('open');
  document.body.style.overflow = '';
}
function showPrev() {
  currentIdx = (currentIdx - 1 + galleryImgs.length) % galleryImgs.length;
  openModal(currentIdx);
}
function showNext() {
  currentIdx = (currentIdx + 1) % galleryImgs.length;
  openModal(currentIdx);
}
galleryImgs.forEach((img, idx) => {
  img.addEventListener('click', () => openModal(idx));
});
modalClose.addEventListener('click', closeModal);
modalPrev.addEventListener('click', showPrev);
modalNext.addEventListener('click', showNext);
// Keyboard navigation
document.addEventListener('keydown', (e) => {
  if (!modal.classList.contains('open')) return;
  if (e.key === 'Escape') closeModal();
  if (e.key === 'ArrowLeft') showNext();
  if (e.key === 'ArrowRight') showPrev();
});
// Click outside image to close
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});
