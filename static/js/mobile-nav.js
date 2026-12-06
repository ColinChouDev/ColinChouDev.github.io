(() => {
  const drawerId = "mobile-nav";
  const originalToggle = document.getElementById("main-nav-toggle");
  const drawer = document.getElementById(drawerId);
  if (!originalToggle || !drawer) return;

  const toggle = document.createElement("button");
  // Reimu rebinds the original button on every PJAX navigation.
  toggle.id = "colin-mobile-nav-toggle";
  toggle.className = originalToggle.className;
  toggle.type = "button";
  toggle.setAttribute("aria-label", drawer.getAttribute("aria-label"));
  toggle.setAttribute("aria-haspopup", "dialog");
  toggle.setAttribute("aria-controls", drawerId);
  toggle.setAttribute("aria-expanded", "false");
  originalToggle.replaceWith(toggle);

  const closeDrawer = (openDrawer) => {
    openDrawer.close();
    toggle.setAttribute("aria-expanded", "false");
  };

  const onDrawerClose = (event) => {
    toggle.setAttribute("aria-expanded", String(event.currentTarget.open));
  };

  const onDrawerClick = (event) => {
    const openDrawer = event.currentTarget;
    if (event.target === openDrawer && event.clientX >= openDrawer.getBoundingClientRect().right) {
      closeDrawer(openDrawer);
      return;
    }

    const link = event.target.closest("a[href]");
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    closeDrawer(openDrawer);
    const tocLink = link.getAttribute("href");
    if (tocLink.startsWith("#")) {
      const heading = document.getElementById(decodeURIComponent(tocLink.slice(1)));
      if (!heading) return;
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  };

  toggle.addEventListener("click", () => {
    const currentDrawer = document.getElementById(drawerId);
    currentDrawer.addEventListener("close", onDrawerClose);
    currentDrawer.addEventListener("click", onDrawerClick, true);
    toggle.focus({ preventScroll: true });
    currentDrawer.showModal();
    currentDrawer.scrollTop = 0;
    toggle.setAttribute("aria-expanded", "true");
  });

  window.matchMedia("(max-width: 767px)").addEventListener("change", ({ matches }) => {
    const openDrawer = document.querySelector("#mobile-nav[open]");
    if (!matches && openDrawer) closeDrawer(openDrawer);
  });
})();
