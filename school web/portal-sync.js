(function () {
  const DEFAULT_MEDIA = [
    {
      id: "m1",
      type: "image",
      title: "Pupils at My School",
      placement: "both",
      url: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=600&q=80",
      date: "2026-09-10"
    },
    {
      id: "m2",
      type: "image",
      title: "Classroom Learning",
      placement: "both",
      url: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=600&q=80",
      date: "2026-09-12"
    },
    {
      id: "m3",
      type: "image",
      title: "Pupils and Teachers",
      placement: "both",
      url: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&q=80",
      date: "2026-09-15"
    }
  ];

  const FALLBACK_IMG = "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=600&q=80";

  function getMediaPosts() {
    try {
      const saved = JSON.parse(localStorage.getItem("ms_mediaPosts"));
      return Array.isArray(saved) && saved.length ? saved : DEFAULT_MEDIA;
    } catch {
      return DEFAULT_MEDIA;
    }
  }

  function getYoutubeEmbed(url) {
    if (!url) return null;
    const match = String(url).match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    return match ? `https://www.youtube.com/embed/${match[1]}` : null;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderMediaElement(item, className) {
    const safeTitle = escapeHtml(item.title);
    const safeUrl = escapeHtml(item.url);
    if (item.type === "video") {
      const yt = getYoutubeEmbed(item.url);
      if (yt) {
        return `<iframe class="${className || ""}" src="${escapeHtml(yt)}" title="${safeTitle}" allowfullscreen style="width:100%;height:220px;border:none;border-radius:18px;"></iframe>`;
      }
      return `<video class="${className || ""}" src="${safeUrl}" controls preload="metadata" style="width:100%;height:220px;object-fit:cover;border-radius:18px;"></video>`;
    }
    return `<img class="${className || ""}" src="${safeUrl}" alt="${safeTitle}" onerror="this.onerror=null;this.src='${FALLBACK_IMG}'">`;
  }

  window.SchoolSync = {
    getMediaPosts,
    getYoutubeEmbed,
    escapeHtml,
    renderMediaElement,
    appendPostedMedia: function (containerId, placementFilter) {
      const container = document.getElementById(containerId);
      if (!container) return;
      const saved = (() => {
        try {
          return JSON.parse(localStorage.getItem("ms_mediaPosts")) || [];
        } catch {
          return [];
        }
      })();
      const posts = saved.filter(
        (m) => m.placement === "both" || m.placement === placementFilter
      );
      posts.forEach((item) => {
        const wrapper = document.createElement("div");
        wrapper.innerHTML = renderMediaElement(item, "");
        if (wrapper.firstElementChild) {
          container.appendChild(wrapper.firstElementChild);
        }
      });
    },
    renderDynamicGallery: function (containerId, placementFilter) {
      const container = document.getElementById(containerId);
      if (!container) return;
      const posts = getMediaPosts().filter(
        (m) => m.placement === "both" || m.placement === placementFilter
      );
      if (!posts.length) return;
      container.innerHTML = posts
        .map(
          (item) => `
          <article class="card">
            ${renderMediaElement(item, "")}
            <div class="card-body">
              <h3>${escapeHtml(item.title)}</h3>
              <p>${item.type === "video" ? "School Video" : "School Photo"} · ${escapeHtml(item.date || "")}</p>
            </div>
          </article>`
        )
        .join("");
    }
  };
})();