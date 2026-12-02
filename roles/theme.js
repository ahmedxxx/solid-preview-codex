const button = document.querySelector('#preview-theme');
button.addEventListener('click', () => {
  const root = document.documentElement;
  const light = root.dataset.theme !== 'light';
  root.dataset.theme = light ? 'light' : 'dark';
  button.textContent = light ? 'الوضع الداكن' : 'الوضع الفاتح';
});
