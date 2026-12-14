(() => {
  // Reimu switches the title only. Reuse the parsed PJAX response so optional
  // article metadata and math styles can appear and disappear without a refetch.
  const prototype = window.Pjax?.prototype;
  if (!prototype?.switchSelectors) return;
  const switchSelectors = prototype.switchSelectors;
  const selector = [
    'link[rel="canonical"]', 'link[rel="alternate"]', '#katex-style',
    'meta[name="description"]', 'meta[property^="og:"]', 'meta[property^="article:"]',
    'meta[name^="twitter:"]', 'script[type="application/ld+json"]',
  ].join(",");

  prototype.switchSelectors = function (selectors, incoming, current, options) {
    const next = incoming.head.querySelectorAll(selector);
    if (next.length) {
      current.head.querySelectorAll(selector).forEach((node) => node.remove());
      next.forEach((node) => current.head.appendChild(current.importNode(node, true)));
    }
    return switchSelectors.call(this, selectors, incoming, current, options);
  };
})();
