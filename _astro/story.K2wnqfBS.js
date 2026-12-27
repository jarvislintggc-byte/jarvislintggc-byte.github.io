(() => {
  function install() {
    const entrance = document.querySelector(".story-entrance");
    const trigger = entrance.querySelector(".home-bubble-trigger");
    const dialog = document.getElementById("home-reflection");
    const article = dialog.querySelector("article");
    const chapters = [...article.querySelectorAll(".story-chapter")];
    const previous = dialog.querySelector(".story-previous");
    const next = dialog.querySelector(".story-next");
    const progress = dialog.querySelector("output");
    const marks = dialog.querySelectorAll(".story-progress i");
    let current = 0;

    function turn(direction) {
      if (direction < 0 && current === 0) return;
      chapters[current].hidden = true;
      current = (current + direction) % chapters.length;
      const chapter = chapters[current];
      chapter.hidden = false;
      article.scrollTop = 0;
      if (current === 0 && document.activeElement === previous) next.focus({preventScroll:true});
      previous.disabled = current === 0;
      next.querySelector("span").textContent = current === chapters.length - 1 ? next.dataset.restart : next.dataset.next;
      marks.forEach((mark, index) => mark.classList.toggle("read", index <= current));
      progress.setAttribute("aria-label", chapter.querySelector(".chapter-label").textContent + " " + chapter.querySelector("h2").textContent);
      progress.textContent = String(current + 1).padStart(2, "0");
    }

    previous.onclick = () => turn(-1);
    next.onclick = () => turn(1);
    dialog.addEventListener("keydown", event => {
      if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        turn(event.key === "ArrowRight" ? 1 : -1);
      }
    });

    // Leave vertical reading, text selection and pinch zoom to the browser.
    let start;
    article.addEventListener("touchstart", event => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    }, {passive:true});
    article.addEventListener("touchcancel", () => { start = null; });
    article.addEventListener("touchend", event => {
      if (!start || event.touches.length) return;
      const dx = event.changedTouches[0].clientX - start.clientX;
      const dy = event.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2.5 && window.getSelection()?.isCollapsed) {
        turn(dx < 0 ? 1 : -1);
      }
    }, {passive:true});

    function openStory() {
      if (!dialog.open) dialog.showModal();
    }
    trigger.onclick = openStory;
    dialog.querySelector(".home-reflection-close").onclick = () => dialog.close();
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const {left, right, top, bottom} = dialog.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
    });
    dialog.addEventListener("close", () => {
      if (location.hash === "#story") history.replaceState(history.state, "", location.pathname + location.search);
    });
    // The original /my-story/ links resolve to the home page with this hash.
    window.addEventListener("hashchange", () => {
      if (location.hash === "#story") openStory();
      else if (dialog.open) dialog.close();
    });

    const font = document.createElement("link");
    font.rel = "stylesheet";
    font.href = "https://fonts.googleapis.com/css2?family=Klee+One:wght@600&display=swap&text=" +
      encodeURIComponent(trigger.getAttribute("aria-label"));
    document.head.append(font);

    const style = document.createElement("style");
    style.textContent = `
      .story-entrance { position: fixed; z-index: 10; inset: 0; pointer-events: none; }
      .home-bubble-trigger { opacity: var(--bubble-opacity, 1); filter: blur(var(--bubble-blur, 0px)); }
      .home-bubble-trigger[data-dispersed] { visibility: hidden; pointer-events: none; transition-property: opacity, filter, visibility; }
      @media (prefers-reduced-motion: reduce) {
        .home-bubble-trigger { filter: none; }
      }
      [data-framer-name="Download CV Button Container"] { pointer-events: none; }
      [data-framer-name="Download CV Button Container"] a { pointer-events: auto; }`;
    document.head.append(style);
    entrance.hidden = false;
    if (location.hash === "#story") openStory();

    let frame = 0;
    function updateBubble() {
      frame = 0;
      const hero = document.querySelector("#section-1, #hero-section");
      const title = hero && [...hero.querySelectorAll("h1")].find(heading => heading.offsetWidth);
      if (!title) return;
      const top = title.getBoundingClientRect().top;
      const progress = window.scrollY > 0 ? Math.min(1, Math.max(0, (132 - top) / 108)) : 0;
      trigger.style.setProperty("--bubble-opacity", String(1 - progress));
      trigger.style.setProperty("--bubble-blur", `${progress * 18}px`);
      trigger.toggleAttribute("data-blurring", progress > 0);
      trigger.toggleAttribute("data-dispersed", progress === 1);
      trigger.inert = progress === 1;
    }

    function scheduleBubbleUpdate() {
      if (!frame) frame = requestAnimationFrame(updateBubble);
    }

    window.addEventListener("scroll", scheduleBubbleUpdate, { passive: true });
    window.addEventListener("resize", scheduleBubbleUpdate);
    window.addEventListener("pageshow", scheduleBubbleUpdate);
    document.fonts.ready.then(scheduleBubbleUpdate);
    scheduleBubbleUpdate();
  }

  install();
})();

