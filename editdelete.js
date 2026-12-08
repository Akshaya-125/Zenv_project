(function () {
  "use strict";

  const STORAGE_KEY = "notes";

  function getNotes() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(data) ? data : [];
    } catch (err) {
      console.error("Could not read notes from storage:", err);
      return [];
    }
  }

  function saveNotes(notes) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }

  function findNote(id) {
    return getNotes().find((note) => String(note.id) === String(id)) || null;
  }

  function notifyChange(type, note) {
    document.dispatchEvent(
      new CustomEvent("notes:changed", { detail: { type, note } })
    );
  }

  function editNote(id, { title, description }) {
    const notes = getNotes();
    const index = notes.findIndex((n) => String(n.id) === String(id));

    if (index === -1) {
      throw new Error("Note not found.");
    }

    const newTitle = (title ?? notes[index].title ?? "").trim();
    const newDescription = (description ?? notes[index].description ?? "").trim();

    if (!newTitle) {
      throw new Error("Title cannot be empty.");
    }
    if (newTitle.length > 100) {
      throw new Error("Title must be 100 characters or less.");
    }

    notes[index] = {
      ...notes[index],
      title: newTitle,
      description: newDescription,
      updatedAt: new Date().toISOString(),
    };

    saveNotes(notes);
    notifyChange("edit", notes[index]);
    return notes[index];
  }

  function deleteNote(id) {
    const notes = getNotes();
    const index = notes.findIndex((n) => String(n.id) === String(id));

    if (index === -1) {
      throw new Error("Note not found.");
    }

    const [removed] = notes.splice(index, 1);
    saveNotes(notes);
    notifyChange("delete", removed);
    return removed;
  }

  function injectStyles() {
    if (document.getElementById("edit-delete-styles")) return;

    const style = document.createElement("style");
    style.id = "edit-delete-styles";
    style.textContent = `
      .ed-overlay {
        position: fixed; inset: 0; background: rgba(0,0,0,0.45);
        display: flex; align-items: center; justify-content: center;
        z-index: 1000;
      }
      .ed-modal {
        background: #fff; color: #222; width: min(92vw, 440px);
        border-radius: 10px; padding: 20px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.25);
        font-family: system-ui, sans-serif;
      }
      .ed-modal h2 { margin: 0 0 14px; font-size: 1.2rem; }
      .ed-modal label { display: block; font-size: 0.9rem; margin: 10px 0 4px; }
      .ed-modal input, .ed-modal textarea {
        width: 100%; box-sizing: border-box; padding: 8px 10px;
        border: 1px solid #ccc; border-radius: 6px; font: inherit;
      }
      .ed-modal textarea { min-height: 110px; resize: vertical; }
      .ed-error { color: #c62828; font-size: 0.85rem; min-height: 1.2em; margin-top: 8px; }
      .ed-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 14px; }
      .ed-btn {
        padding: 8px 14px; border: none; border-radius: 6px; cursor: pointer; font: inherit;
      }
      .ed-btn-secondary { background: #e0e0e0; }
      .ed-btn-primary   { background: #1976d2; color: #fff; }
      .ed-btn-danger    { background: #d32f2f; color: #fff; }
    `;
    document.head.appendChild(style);
  }

  function createModal(innerHTML) {
    injectStyles();

    const overlay = document.createElement("div");
    overlay.className = "ed-overlay";
    overlay.innerHTML = `<div class="ed-modal" role="dialog" aria-modal="true">${innerHTML}</div>`;

    function close() {
      document.removeEventListener("keydown", onKey);
      overlay.remove();
    }
    function onKey(e) {
      if (e.key === "Escape") close();
    }

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) close();
    });
    document.addEventListener("keydown", onKey);

    document.body.appendChild(overlay);
    return { overlay, close };
  }

  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str ?? "";
    return div.innerHTML;
  }

  function openEditModal(id) {
    const note = findNote(id);
    if (!note) {
      console.warn("Edit failed: note not found", id);
      return;
    }

    const { overlay, close } = createModal(`
      <h2>Edit Note</h2>
      <form class="ed-form" novalidate>
        <label for="ed-title">Title</label>
        <input id="ed-title" name="title" maxlength="100"
               value="${escapeHTML(note.title)}" required />

        <label for="ed-description">Description</label>
        <textarea id="ed-description" name="description">${escapeHTML(note.description)}</textarea>

        <div class="ed-error" aria-live="polite"></div>

        <div class="ed-actions">
          <button type="button" class="ed-btn ed-btn-secondary" data-ed="cancel">Cancel</button>
          <button type="submit" class="ed-btn ed-btn-primary">Save Changes</button>
        </div>
      </form>
    `);

    const form = overlay.querySelector(".ed-form");
    const titleInput = overlay.querySelector("#ed-title");
    const errorBox = overlay.querySelector(".ed-error");

    titleInput.focus();
    titleInput.select();

    overlay.querySelector('[data-ed="cancel"]').addEventListener("click", close);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      try {
        editNote(id, {
          title: form.title.value,
          description: form.description.value,
        });
        close();
      } catch (err) {
        errorBox.textContent = err.message;
        titleInput.focus();
      }
    });
  }

  function confirmAndDelete(id) {
    const note = findNote(id);
    if (!note) {
      console.warn("Delete failed: note not found", id);
      return;
    }

    const { overlay, close } = createModal(`
      <h2>Delete Note?</h2>
      <p>Are you sure you want to delete
        "<strong>${escapeHTML(note.title)}</strong>"?
        This cannot be undone.</p>
      <div class="ed-actions">
        <button type="button" class="ed-btn ed-btn-secondary" data-ed="cancel">Cancel</button>
        <button type="button" class="ed-btn ed-btn-danger" data-ed="confirm">Delete</button>
      </div>
    `);

    const cancelBtn = overlay.querySelector('[data-ed="cancel"]');
    cancelBtn.focus();
    cancelBtn.addEventListener("click", close);

    overlay.querySelector('[data-ed="confirm"]').addEventListener("click", () => {
      try {
        deleteNote(id);
      } catch (err) {
        console.error(err);
      }
      close();
    });
  }

  function init() {
    document.addEventListener("click", (e) => {
      const button = e.target.closest("[data-action]");
      if (!button) return;

      const id = button.dataset.id;
      if (button.dataset.action === "edit") openEditModal(id);
      if (button.dataset.action === "delete") confirmAndDelete(id);
    });
  }

  const api = { editNote, deleteNote, openEditModal, confirmAndDelete, init };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    window.NotesEditDelete = api;
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }
})();
