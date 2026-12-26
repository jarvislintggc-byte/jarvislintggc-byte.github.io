(() => {
  // Each Astro route provides its own story. Hydration can briefly change html.lang.
  const titles = { "zh-Hant": "我的近況", en: "A personal reflection", ja: "最近の思い" };

  const {locale,story} = JSON.parse(document.getElementById('portfolio-data').textContent);

  function install() {
    if (document.getElementById("home-reflection")) return;
    const template = document.createElement("template");
    template.innerHTML = `<dialog id="home-reflection" aria-label="我的近況">
    <div class="home-reflection-actions"><button type="button" class="home-reflection-close">×</button></div>
    <article tabindex="-1" autofocus></article>
  </dialog>`;
    const dialog = template.content.firstElementChild;
    const entrance = document.querySelector(".story-entrance");
    const trigger = entrance.querySelector(".home-bubble-trigger");
    const article = dialog.querySelector("article");
    const close = dialog.querySelector(".home-reflection-close");
    const closeLabels = { "zh-Hant": "關閉故事", en: "Close story", ja: "物語を閉じる" };
    function applyLanguage() {
      article.lang = locale;
      const paragraphs = story.map((text, index) => {
        const paragraph = document.createElement("p");
        if (index === 0) {
          const emphasis = document.createElement("strong");
          emphasis.textContent = text;
          paragraph.append(emphasis);
        } else {
          paragraph.textContent = text;
        }
        return paragraph;
      });
      article.replaceChildren(...paragraphs);
      dialog.scrollTop = 0;
      dialog.setAttribute("aria-label", titles[locale]);
      close.setAttribute("aria-label", closeLabels[locale]);
    }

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
      [data-framer-name="Download CV Button Container"] a { pointer-events: auto; }
      html:has(#home-reflection[open]) { overflow: hidden; }
      #home-reflection {
        box-sizing: border-box; width: min(44rem, calc(100% - 2rem));
        max-height: 86dvh; margin: auto; padding: clamp(18px, 3vw, 42px);
        overflow-y: auto; scrollbar-width: none; overscroll-behavior: contain; border: 0; border-radius: 14px;
        background: #201c1b; color: #fff9f0; font: 400 clamp(1rem, 1.2vw, 1.125rem)/1.75 system-ui, sans-serif;
      }
      #home-reflection::-webkit-scrollbar { display: none; }
      #home-reflection::backdrop { background: rgb(12 9 8 / 84%); }
      #home-reflection .home-reflection-actions { position: sticky; top: .75rem; height: 0; z-index: 1; }
      #home-reflection .home-reflection-close {
        position: absolute; inset-block-start: -.4rem; inset-inline-end: -.35rem;
        display: grid; place-items: center; inline-size: 44px; block-size: 44px;
        padding: 0; border: 1px solid #fff9f03b; border-radius: 50%;
        color: inherit; background: #292322; font: 400 1.6rem/1 system-ui, sans-serif; cursor: pointer;
      }
      #home-reflection .home-reflection-close:hover { background: #453936; }
      #home-reflection .home-reflection-close:focus-visible { outline: 2px solid #ffbc23; outline-offset: 2px; }
      #home-reflection article { outline: none; }
      #home-reflection article p:first-child { padding-inline-end: 3rem; }
      #home-reflection p { margin: 0 0 .85em; }
      #home-reflection p:last-child { margin-bottom: 0; }`;
    document.head.append(style);
    document.body.append(dialog);
    entrance.hidden = false;
    applyLanguage();
    trigger.onclick = () => {
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
    };
    dialog.onclick = () => dialog.close();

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

