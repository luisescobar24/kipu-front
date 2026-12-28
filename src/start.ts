// GitHub Pages cannot set frame-ancestors via an HTML meta element.
// Keep the interactive application and its data out of embedded views.
if (window.top !== window.self) {
  const panel = document.createElement('main');
  panel.id = 'main-content';
  const link = document.createElement('a');
  link.href = window.location.href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = 'Abrir Kipu en otra pestaña';
  panel.append(link);
  document.getElementById('app')?.replaceChildren(panel);
} else {
  void import('./main');
}
