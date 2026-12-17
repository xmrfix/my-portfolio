(() => {
  const root = document.documentElement;
  root.classList.add("js");

  // Split the hero name into letters for the load sequence
  const letters = document.querySelector(".letters");
  if (letters) {
    const text = letters.textContent;
    letters.textContent = "";
    [...text].forEach((ch, i) => {
      const s = document.createElement("span");
      s.className = "l";
      s.style.setProperty("--i", i);
      s.textContent = ch;
      letters.appendChild(s);
    });
  }

  // Menu
  const burger = document.querySelector(".burger");
  const menu = document.getElementById("mobile-menu");
  if (burger && menu) {
    const setOpen = (open) => {
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menu.hidden = !open;
    };
    burger.addEventListener("click", () => setOpen(menu.hidden));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { setOpen(false); burger.focus(); } });
  }

  // "Ask about this" preselects the service in the form
  const select = document.getElementById("service-select");
  document.querySelectorAll("[data-service]").forEach((a) => {
    a.addEventListener("click", () => { if (select) select.value = a.dataset.service; });
  });

  // Contact form: send without leaving the page
  const form = document.getElementById("contact-form");
  if (form) {
    const status = form.querySelector(".form-status");
    const button = form.querySelector("button[type=submit]");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      button.disabled = true;
      status.textContent = "Sending…";
      try {
        const res = await fetch(form.action, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new FormData(form),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success !== false) {
          form.reset();
          status.textContent = "Message sent. I’ll reply within one or two working days.";
        } else {
          status.textContent = "The message didn’t go through. Try again, or write to djamel.dev@outlook.com.";
        }
      } catch {
        status.textContent = "No connection. Check your internet and try again, or message me on WhatsApp.";
      } finally {
        button.disabled = false;
      }
    });
  }
})();
