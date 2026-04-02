document.documentElement.classList.add("js-enabled");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const particleLayer = document.querySelector("#particle-layer");
const reveals = document.querySelectorAll(".reveal");
const statNumbers = document.querySelectorAll(".stat-number");
const tiltTargets = document.querySelectorAll("[data-tilt]");
const floatTargets = document.querySelectorAll("[data-float]");
const magneticTargets = document.querySelectorAll(".magnetic");
const navLinks = document.querySelectorAll(".nav-links a");
const yearNode = document.querySelector("#year");

if (yearNode) {
  yearNode.textContent = new Date().getFullYear();
}

if (!prefersReducedMotion && particleLayer) {
  const particleCount = 34;

  for (let index = 0; index < particleCount; index += 1) {
    const particle = document.createElement("span");
    particle.className = "particle";

    const size = (Math.random() * 5 + 2).toFixed(2);
    const left = (Math.random() * 100).toFixed(2);
    const top = (Math.random() * 100).toFixed(2);
    const moveX = `${(Math.random() - 0.5) * 160}px`;
    const moveY = `${-180 - Math.random() * 220}px`;
    const duration = `${14 + Math.random() * 16}s`;
    const delay = `${Math.random() * -28}s`;

    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${left}%`;
    particle.style.top = `${top}%`;
    particle.style.setProperty("--move-x", moveX);
    particle.style.setProperty("--move-y", moveY);
    particle.style.animationDuration = duration;
    particle.style.animationDelay = delay;

    particleLayer.appendChild(particle);
  }
}

const animateValue = (node) => {
  const target = Number(node.dataset.target || 0);
  const decimals = Number(node.dataset.decimals || 0);
  const duration = 1500;
  const startTime = performance.now();

  const step = (currentTime) => {
    const progress = Math.min((currentTime - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target * eased;

    node.textContent = value.toFixed(decimals);

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      node.textContent = target.toFixed(decimals);
    }
  };

  requestAnimationFrame(step);
};

if (!prefersReducedMotion) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-visible");

        if (entry.target.matches(".stat-card")) {
          const number = entry.target.querySelector(".stat-number");
          if (number && !number.dataset.animated) {
            number.dataset.animated = "true";
            animateValue(number);
          }
        }

        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.2, rootMargin: "0px 0px -5% 0px" }
  );

  reveals.forEach((item) => {
    revealObserver.observe(item);
  });
} else {
  reveals.forEach((item) => item.classList.add("is-visible"));
  statNumbers.forEach((node) => {
    const target = Number(node.dataset.target || 0);
    const decimals = Number(node.dataset.decimals || 0);
    node.textContent = target.toFixed(decimals);
  });
}

const resetTransform = (node) => {
  node.style.transform = "";
};

tiltTargets.forEach((card) => {
  card.addEventListener("mousemove", (event) => {
    if (prefersReducedMotion) {
      return;
    }

    const bounds = card.getBoundingClientRect();
    const relativeX = event.clientX - bounds.left;
    const relativeY = event.clientY - bounds.top;
    const rotateY = ((relativeX / bounds.width) - 0.5) * 8;
    const rotateX = (0.5 - (relativeY / bounds.height)) * 8;

    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
  });

  card.addEventListener("mouseleave", () => {
    resetTransform(card);
  });
});

floatTargets.forEach((panel) => {
  panel.addEventListener("mousemove", (event) => {
    if (prefersReducedMotion) {
      return;
    }

    const bounds = panel.getBoundingClientRect();
    const offsetX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 20;
    const offsetY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 20;

    panel.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
  });

  panel.addEventListener("mouseleave", () => {
    panel.style.transform = "";
  });
});

magneticTargets.forEach((button) => {
  button.addEventListener("mousemove", (event) => {
    if (prefersReducedMotion) {
      return;
    }

    const bounds = button.getBoundingClientRect();
    const offsetX = (event.clientX - bounds.left - bounds.width / 2) * 0.16;
    const offsetY = (event.clientY - bounds.top - bounds.height / 2) * 0.16;

    button.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
  });

  button.addEventListener("mouseleave", () => {
    button.style.transform = "";
  });
});

const sections = [...document.querySelectorAll("section[id]")];

if (sections.length && navLinks.length) {
  const setActiveLink = () => {
    const scrollPosition = window.scrollY + window.innerHeight * 0.2;

    let activeId = sections[0].id;

    sections.forEach((section) => {
      if (scrollPosition >= section.offsetTop) {
        activeId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${activeId}`;
      link.classList.toggle("is-active", isActive);
    });
  };

  setActiveLink();
  window.addEventListener("scroll", setActiveLink, { passive: true });
}
