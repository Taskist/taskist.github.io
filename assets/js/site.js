document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const nav = document.getElementById("nav");
    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const toggle = document.getElementById("nav-toggle");
    const links = document.getElementById("nav-links");
    const setMenu = (open) => {
        links.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    toggle.addEventListener("click", () => setMenu(!links.classList.contains("is-open")));
    links.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            setMenu(false);
        }
    });

    const reveals = document.querySelectorAll(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) {
        reveals.forEach((el) => el.classList.add("is-visible"));
    } else {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
        reveals.forEach((el, i) => {
            el.style.transitionDelay = `${(i % 4) * 70}ms`;
            io.observe(el);
        });
    }

    const showcase = document.getElementById("showcase");
    if (showcase && !reduceMotion) {
        let ticking = false;
        const update = () => {
            const rect = showcase.getBoundingClientRect();
            const progress = Math.min(Math.max(1 - (rect.top - 80) / (window.innerHeight * 0.7), 0), 1);
            showcase.style.setProperty("--tilt", `${(14 * (1 - progress)).toFixed(2)}deg`);
            showcase.style.setProperty("--scale", (0.94 + 0.06 * progress).toFixed(3));
            ticking = false;
        };
        update();
        window.addEventListener("scroll", () => {
            if (!ticking) {
                ticking = true;
                window.requestAnimationFrame(update);
            }
        }, { passive: true });
    }

    document.querySelectorAll(".tile").forEach((tile) => {
        tile.addEventListener("pointermove", (e) => {
            const r = tile.getBoundingClientRect();
            tile.style.setProperty("--mx", `${e.clientX - r.left}px`);
            tile.style.setProperty("--my", `${e.clientY - r.top}px`);
        });
    });

    const flash = (el, text) => {
        const label = el.matches("[data-copy-label]") ? el : el.querySelector("[data-copy-label]");
        if (!label) {
            return;
        }
        const original = label.textContent;
        label.textContent = text;
        setTimeout(() => { label.textContent = original; }, 1600);
    };
    const copy = (el, text) => {
        if (!navigator.clipboard) {
            flash(el, "Select & copy");
            return;
        }
        navigator.clipboard.writeText(text).then(() => flash(el, "Copied!"), () => flash(el, "Copy failed"));
    };
    document.querySelectorAll("[data-copy]").forEach((el) => {
        el.addEventListener("click", () => copy(el, el.dataset.copy));
    });
    document.querySelectorAll("[data-copy-target]").forEach((el) => {
        el.addEventListener("click", () => {
            const source = document.getElementById(el.dataset.copyTarget);
            const commands = source.innerText
                .split("\n")
                .filter((line) => line.startsWith("$ "))
                .map((line) => line.slice(2).replace(/\s+#.*$/, ""))
                .join("\n");
            copy(el, commands);
        });
    });

    const tabs = Array.from(document.querySelectorAll(".tour__tabs [role='tab']"));
    const panel = document.getElementById("panel-tour");
    const image = document.getElementById("tour-image");
    const caption = document.getElementById("tour-caption");
    const select = (tab) => {
        tabs.forEach((t) => {
            const active = t === tab;
            t.setAttribute("aria-selected", String(active));
            t.tabIndex = active ? 0 : -1;
        });
        panel.setAttribute("aria-labelledby", tab.id);
        caption.textContent = tab.dataset.caption;
        if (image.getAttribute("src") === tab.dataset.src) {
            return;
        }
        image.classList.add("is-fading");
        setTimeout(() => {
            image.src = tab.dataset.src;
            image.alt = tab.dataset.alt;
            image.classList.remove("is-fading");
        }, reduceMotion ? 0 : 200);
    };
    tabs.forEach((tab, i) => {
        tab.addEventListener("click", () => select(tab));
        tab.addEventListener("keydown", (e) => {
            const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
            if (step) {
                const next = tabs[(i + step + tabs.length) % tabs.length];
                next.focus();
                select(next);
            }
        });
    });
});
