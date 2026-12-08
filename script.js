"use strict";
document.documentElement.classList.add("has-js");
const revealItems = document.querySelectorAll("[data-reveal]");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const skillSearch = document.querySelector("#skill-search");
const skillCards = [...document.querySelectorAll("[data-skill-card]")];
const skillFilters = [...document.querySelectorAll(".skill-filter")];
const skillEmpty = document.querySelector("#skill-empty");
let activeSkillCategory = "all";

function filterSkills() {
  const query = skillSearch.value.trim().toLocaleLowerCase();
  let visibleSkills = 0;

  skillCards.forEach((card) => {
    const matchesCategory =
      activeSkillCategory === "all" || card.dataset.category === activeSkillCategory;
    const matchesSearch = card.textContent.toLocaleLowerCase().includes(query);
    const isVisible = matchesCategory && matchesSearch;

    card.hidden = !isVisible;
    visibleSkills += Number(isVisible);
  });

  skillEmpty.hidden = visibleSkills > 0;
}

skillSearch.addEventListener("input", filterSkills);

skillFilters.forEach((filter) => {
  filter.addEventListener("click", () => {
    activeSkillCategory = filter.dataset.category;

    skillFilters.forEach((button) => {
      const isActive = button === filter;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    filterSkills();
  });
});

const projectFilterLinks = document.querySelectorAll("[data-project-filter]");
const projectCards = document.querySelectorAll("[data-project-category]");
const projectTabs = document.querySelectorAll(".project-tab");
const projectStatusText = document.querySelector("#project-status-text");
const projectStatusCount = document.querySelector("#project-status-count");

const projectCategoryInfo = {
  software: {
    name: "Software Development",
    description: "projects built with frontend frameworks, backend runtimes, and databases.",
  },
  "data-analytics": {
    name: "Data Analytics & EDA",
    description: "projects in retail analytics, machine learning, fraud-risk analysis, salary benchmarking, conversational analytics, and streaming-platform EDA.",
  },
};

function filterProjects(category) {
  const info = projectCategoryInfo[category];
  if (!info) {
    return;
  }

  let visibleCount = 0;
  projectCards.forEach((project) => {
    const isVisible = project.dataset.projectCategory === category;
    project.hidden = !isVisible;
    visibleCount += Number(isVisible && project.classList.contains("project-feature"));
  });

  projectTabs.forEach((tab) => {
    const isActive = tab.dataset.projectFilter === category;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-pressed", String(isActive));
  });

  document.querySelector('[data-count="software"]').textContent =
    String(document.querySelectorAll('[data-project-category="software"]:not(.project-empty-state)').length);
  document.querySelector('[data-count="data-analytics"]').textContent = String(
    document.querySelectorAll('[data-project-category="data-analytics"].project-feature').length
  );
  projectStatusText.innerHTML = `<strong>${info.name}</strong> — ${info.description}`;
  projectStatusCount.textContent = `${visibleCount} ${visibleCount === 1 ? "Project" : "Projects"}`;
}

projectFilterLinks.forEach((link) => {
  link.addEventListener("click", () => {
    filterProjects(link.dataset.projectFilter);
  });
});

function filterProjectsFromHash() {
  const category = {
    "#analytics-projects": "data-analytics",
    "#car-price-prediction-project": "data-analytics",
    "#redflag-fraud-detection-project": "data-analytics",
    "#bangalore-tech-salary-decoder-project": "data-analytics",
    "#whatsapp-chat-intelligence-project": "data-analytics",
    "#bingeplay-streaming-analytics-project": "data-analytics",
    "#software-projects": "software",
    "#projects": "data-analytics",
  }[window.location.hash];

  if (category) {
    filterProjects(category);
  } else {
    filterProjects("data-analytics");
  }
}

window.addEventListener("hashchange", filterProjectsFromHash);
filterProjectsFromHash();

const desktopProjectLayout = window.matchMedia("(min-width: 981px)");
const projectFeatures = [...document.querySelectorAll(".project-feature")];

projectFeatures.forEach((projectFeature, index) => {
  const reportContent = projectFeature.querySelector(".report-content");
  const summaryCard = reportContent?.querySelector(".summary-card");
  const detailCards = reportContent?.querySelectorAll(".report-card:not(.summary-card)");
  if (!reportContent || !summaryCard || !detailCards?.length) {
    return;
  }

  const reportId = `project-report-${index + 1}`;
  reportContent.id = reportId;
  reportContent.classList.add("is-collapsed");

  const toggleButton = document.createElement("button");
  toggleButton.className = "report-toggle";
  toggleButton.type = "button";
  toggleButton.textContent = "Show More";
  toggleButton.setAttribute("aria-expanded", "false");
  toggleButton.setAttribute("aria-controls", reportId);
  toggleButton.addEventListener("click", () => {
    const isExpanded = reportContent.classList.toggle("is-expanded");
    reportContent.classList.toggle("is-collapsed", !isExpanded);
    toggleButton.textContent = isExpanded ? "Show Less" : "Show More";
    toggleButton.setAttribute("aria-expanded", String(isExpanded));
  });
  reportContent.insertAdjacentElement("afterend", toggleButton);
});

if (projectFeatures.length > 0) {
  const syncProjectColumnHeight = (projectFeature) => {
    const projectVisualColumn = projectFeature.querySelector(".project-visual-column");
    const projectFeatureContent = projectFeature.querySelector(".project-feature-content");
    if (!projectVisualColumn || !projectFeatureContent) {
      return;
    }

    if (projectFeature.dataset.syncVisualHeight === "false") {
      projectVisualColumn.style.removeProperty("height");
      return;
    }

    if (desktopProjectLayout.matches) {
      projectVisualColumn.style.height = `${Math.ceil(
        projectFeatureContent.getBoundingClientRect().height
      )}px`;
    } else {
      projectVisualColumn.style.removeProperty("height");
    }
  };

  const syncAllProjectColumnHeights = () => {
    projectFeatures.forEach(syncProjectColumnHeight);
  };

  requestAnimationFrame(syncAllProjectColumnHeights);
  desktopProjectLayout.addEventListener("change", syncAllProjectColumnHeights);

  if ("ResizeObserver" in window) {
    const projectContentObserver = new ResizeObserver((entries) => {
      entries.forEach((entry) => {
        syncProjectColumnHeight(entry.target.closest(".project-feature"));
      });
    });
    projectFeatures.forEach((projectFeature) => {
      const projectFeatureContent = projectFeature.querySelector(".project-feature-content");
      if (projectFeatureContent) {
        projectContentObserver.observe(projectFeatureContent);
      }
    });
  } else {
    window.addEventListener("resize", syncAllProjectColumnHeights);
  }
}

const chartLightbox = document.querySelector("#chart-lightbox");
const chartLightboxImage = document.querySelector("#chart-lightbox-image");
const chartLightboxCaption = document.querySelector("#chart-lightbox-caption");
const chartLightboxClose = document.querySelector(".chart-lightbox-close");

if (chartLightbox && chartLightboxImage && chartLightboxCaption && chartLightboxClose) {
  document.querySelectorAll("[data-chart-open]").forEach((button) => {
    button.addEventListener("click", () => {
      const image = button.querySelector("img");
      if (!image) {
        return;
      }

      const caption =
        button.closest("figure")?.querySelector("figcaption")?.textContent.trim() ||
        button.getAttribute("aria-label") ||
        image.alt;

      chartLightboxImage.src = image.currentSrc || image.src;
      chartLightboxImage.alt = image.alt;
      chartLightboxCaption.textContent = caption;
      chartLightbox.showModal();
    });
  });

  chartLightboxClose.addEventListener("click", () => chartLightbox.close());
  chartLightbox.addEventListener("click", (event) => {
    if (event.target === chartLightbox) {
      chartLightbox.close();
    }
  });
  chartLightbox.addEventListener("cancel", (event) => {
    event.preventDefault();
    chartLightbox.close();
  });
  chartLightbox.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && chartLightbox.open) {
      event.preventDefault();
      chartLightbox.close();
    }
  });
}
