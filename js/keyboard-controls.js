(() => {
  const enableKeyboardButton = (button, label) => {
    button.setAttribute("role", "button");
    button.setAttribute("aria-label", label);
    button.tabIndex = 0;

    button.addEventListener("keydown", (event) => {
      if (event.key === " " || event.key === "Enter") event.preventDefault();
      if (event.key === "Enter" && !event.repeat) button.click();
    });

    button.addEventListener("keyup", (event) => {
      if (event.key === " ") button.click();
    });
  };

  const themeToggle = document.querySelector(".dark-mode-btn");
  if (themeToggle) {
    const modeLabels = { auto: "跟随系统", false: "浅色", true: "深色" };
    const themeLabel = (mode) => `切换深浅色，当前：${modeLabels[mode] ?? modeLabels.auto}`;
    enableKeyboardButton(themeToggle, themeLabel(localStorage.getItem("dark_mode")));
    document.body.addEventListener("reimu:theme-set", ({ detail }) => {
      themeToggle.setAttribute("aria-label", themeLabel(detail.mode));
    });
  }

  const content = document.getElementById("content");
  if (content) {
    const updateCodeExpanded = (toggle) => {
      const block = toggle.closest(".highlight");
      const expanded = !block.classList.contains("code-closed");
      toggle.setAttribute("aria-expanded", String(expanded));
      block.querySelectorAll("pre").forEach((code) => { code.inert = !expanded; });
    };

    const enhanceCodeControls = () => {
      content.querySelectorAll(".highlight .code-copy:not([role])").forEach((copy) => {
        enableKeyboardButton(copy, "复制代码");
      });
      content.querySelectorAll(".highlight .code-expand:not([role])").forEach((toggle) => {
        enableKeyboardButton(toggle, "展开或折叠代码");
        updateCodeExpanded(toggle);
      });
      content.querySelectorAll('.highlight .code-link[href=""]').forEach((link) => {
        link.removeAttribute("href");
      });
    };

    content.addEventListener("click", (event) => {
      const toggle = event.target.closest(".highlight .code-expand");
      if (toggle) updateCodeExpanded(toggle);
    });
    enhanceCodeControls();
    // Reimu inserts the controls after PJAX replaces the article.
    new MutationObserver(enhanceCodeControls).observe(content, { childList: true, subtree: true });
  }

  const backToTop = document.querySelector(".sidebar-top");
  if (backToTop) {
    enableKeyboardButton(backToTop, "回到顶部");

    const updateBackToTop = () => {
      const atTop = window.scrollY < 10;
      if (atTop && document.activeElement === backToTop) {
        const heading = document.querySelector("#logo h1");
        if (heading) {
          heading.tabIndex = -1;
          heading.focus({ preventScroll: true });
        }
      }
      backToTop.inert = atTop;
    };

    updateBackToTop();
    window.addEventListener("scroll", updateBackToTop, { passive: true });
    window.addEventListener("pjax:complete", updateBackToTop);
  }
})();
