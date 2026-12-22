const timeBucket = (minutes) => {
  if (minutes <= 15) return "quick";
  if (minutes <= 30) return "short";
  return "longer";
};

// Image links for the DIY cards. Replace any URL below with your preferred image URL.
const DIY_IMAGE_URLS = {
  bottle: "https://www.gs.by/uploads/wp-import/gorshki-dlya-rastenij-iz-plastikovyh-butylok-prostaya-instrukcziya/gorshki-iz-plastikovyh-butylok.jpg",
  jeans: "https://static.wixstatic.com/media/95a63b_198f4ed9046f4d919acfc3d8659e98aa~mv2.jpg/v1/fill/w_1000%2Ch_787%2Cal_c%2Cq_85%2Cusm_0.66_1.00_0.01/95a63b_198f4ed9046f4d919acfc3d8659e98aa~mv2.jpg",
  jar: "https://media.assettype.com/gulfnews%2F2024-11-21%2Fg3rnmy5a%2FPuck_Cutlery_Holder_web_18c67b4c061_original_ratio.jpg",
  box: "https://noithatdangkhoa.com/wp-content/uploads/2025/01/Hop-dung-giay-note-tu-hop-giay.jpg",
  shirt: "https://cdn-ak.f.st-hatena.com/images/fotolife/a/akisan01/20200909/20200909173246.jpg",
  can: "https://media.pianetadesign.it/images/2018/05/come-riutilizzare-i-barattoli-in-latta-barattoli.jpg",
  vase: "https://static1.cafeland.vn/cafelandnew/imagedata/tintuc/xuhuongcamnang/2015/07/tuan-02/tu-cat-binh-cam-hoa-tu-vo-chai-ruou-1436370395.jpg",
  chair: "https://assets.zyrosite.com/cdn-cgi/image/format%3Dauto%2Cw%3D2800%2Ch%3D1680%2Cfit%3Dcrop/AE0rDyn07LFgOo6W/20250808_1640_recycled-chair-plant-stand_simple_compose_01k25k4q5ke98tf83nxxg2fjef-AoPJr5X0w9izM0Wa.png",
  container: "https://cdn-ak.f.st-hatena.com/images/fotolife/O/Ordinary_days/20231122/20231122133806.jpg",
  paper: "https://cdn.shopify.com/s/files/1/0781/5482/5982/files/Kolay_ve_Etkileyici_Hediye_Paketleme_Fikirleri_9.jpg?v=1769256974",
  food: "https://images.squarespace-cdn.com/content/v1/5accfbda7c93273e08da09bf/1524081164648-OPM0PKDR1E1I1F6WIIXL/kitchen%2Bscrap%2Bvegetable%2Bstock"
};

const renderDiyCards = (ideas) => {
  const grid = document.getElementById("diy-grid");
  if (!ideas.length) {
    grid.innerHTML = `<div class="empty-state"><h3>No ideas found.</h3><p>Try changing your filters.</p></div>`;
    return;
  }
  grid.innerHTML = ideas
    .map((idea) => {
      const saved = window.BYTIStorage.isDiySaved(idea.id);
      return `
      <article class="col-md-6 col-xl-4" id="idea-${idea.id}">
        <div class="content-card diy-card h-100">
          <div class="diy-visual">
            <img class="diy-photo" src="${DIY_IMAGE_URLS[idea.image] || ""}" alt="${idea.title}" loading="lazy"
              onerror="this.onerror=null;this.style.display='none';this.parentElement.classList.add('image-missing');this.parentElement.textContent='Image unavailable — replace its URL in js/diy.js';">
          </div>
          <h3>${idea.title}</h3>
          <p>${idea.itemUsed} → ${idea.newPurpose}</p>
          <div class="d-flex flex-wrap gap-2 mb-3">
            <span class="pill">${idea.difficulty}</span>
            <span class="pill subtle">${idea.timeMinutes} minutes</span>
          </div>
          <div class="d-flex flex-wrap gap-2">
            <button class="btn btn-brand" type="button" data-steps="${idea.id}">View steps</button>
            <button class="btn btn-outline-brand" type="button" data-save-diy="${idea.id}" aria-pressed="${saved}">${
        saved ? "Saved" : "Save"
      }</button>
          </div>
        </div>
      </article>`;
    })
    .join("");
};

const initDiy = () => {
  const page = document.getElementById("diy-page");
  if (!page) return;

  const search = document.getElementById("diy-search");
  const category = document.getElementById("diy-category");
  const difficulty = document.getElementById("diy-difficulty");
  const time = document.getElementById("diy-time");
  const sort = document.getElementById("diy-sort");
  const params = new URLSearchParams(window.location.search);

  window.BYTIData.CATEGORIES.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat.id;
    opt.textContent = cat.name;
    category.appendChild(opt);
  });

  if (params.get("item")) {
    const item = window.BYTIData.getItemById(params.get("item"));
    if (item) search.value = item.name;
  }

  const apply = () => {
    let ideas = [...window.BYTIData.DIY_IDEAS];
    const q = search.value.trim().toLowerCase();
    if (q) {
      ideas = ideas.filter((idea) =>
        `${idea.title} ${idea.itemUsed} ${idea.newPurpose} ${idea.category}`.toLowerCase().includes(q)
      );
    }
    if (category.value !== "all") ideas = ideas.filter((idea) => idea.category === category.value);
    if (difficulty.value !== "all") ideas = ideas.filter((idea) => idea.difficulty === difficulty.value);
    if (time.value !== "all") ideas = ideas.filter((idea) => timeBucket(idea.timeMinutes) === time.value);
    if (sort.value === "time") ideas.sort((a, b) => a.timeMinutes - b.timeMinutes);
    else if (sort.value === "difficulty") {
      const rank = { easy: 1, medium: 2, hard: 3 };
      ideas.sort((a, b) => rank[a.difficulty] - rank[b.difficulty]);
    } else ideas.sort((a, b) => a.title.localeCompare(b.title));
    renderDiyCards(ideas);

    const focusId = params.get("idea");
    if (focusId) {
      const node = document.getElementById(`idea-${focusId}`);
      node?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  ["input", "change"].forEach((evt) => {
    search.addEventListener(evt, apply);
    category.addEventListener(evt, apply);
    difficulty.addEventListener(evt, apply);
    time.addEventListener(evt, apply);
    sort.addEventListener(evt, apply);
  });

  document.getElementById("diy-reset").addEventListener("click", () => {
    search.value = "";
    category.value = "all";
    difficulty.value = "all";
    time.value = "all";
    sort.value = "name";
    apply();
  });

  const modalEl = document.getElementById("diyModal");
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);

  page.addEventListener("click", (event) => {
    const saveBtn = event.target.closest("[data-save-diy]");
    const stepsBtn = event.target.closest("[data-steps]");
    if (saveBtn) {
      if (!window.BYTIAuth?.requireLogin()) return;
      const idea = window.BYTIData.DIY_IDEAS.find((item) => item.id === saveBtn.dataset.saveDiy);
      if (window.BYTIStorage.isDiySaved(idea.id)) {
        window.BYTIStorage.removeDiyIdea(idea.id);
        BYTI.toast("Removed from saved ideas.");
      } else {
        window.BYTIStorage.saveDiyIdea({
          id: idea.id,
          name: idea.title,
          title: idea.title,
          category: idea.category,
          action: "upcycle",
          newPurpose: idea.newPurpose,
        });
        BYTI.toast("Idea saved successfully!");
      }
      apply();
    }
    if (stepsBtn) {
      const idea = window.BYTIData.DIY_IDEAS.find((item) => item.id === stepsBtn.dataset.steps);
      modalEl.querySelector(".modal-title").textContent = idea.title;
      modalEl.querySelector(".modal-body").innerHTML = `
        <p><strong>Item used:</strong> ${idea.itemUsed}</p>
        <p><strong>Materials:</strong></p>
        <ul>${idea.materials.map((m) => `<li>${m}</li>`).join("")}</ul>
        <p><strong>Steps:</strong></p>
        <ol>${idea.steps.map((s) => `<li>${s}</li>`).join("")}</ol>`;
      modal.show();
    }
  });

  apply();
};

document.addEventListener("DOMContentLoaded", initDiy);
