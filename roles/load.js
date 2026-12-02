try {
  const parts = window.previewParts;
  const bytes = Uint8Array.from(atob(parts.join('').trim()), c => c.charCodeAt(0));
  const module = new Blob([await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()],{type:'text/javascript'});
  const url=URL.createObjectURL(module);
  try { await import(url); } finally { URL.revokeObjectURL(url); }
} catch {
  document.getElementById('preview-notice').textContent = 'تعذر تحميل المعاينة. حدّث الصفحة وحاول مجددًا.';
}
