
/*
 * MEMBER 5 - APPLICATION INTEGRATION
 * File: js/app.js
 */

import { searchNotes } from "./search.js";

// Load the Edit/Delete functionality
import "./editDelete.js";

// Use the same LocalStorage key as addNote.js and editDelete.js
const STORAGE_KEY = "notes";

// Get HTML elements
const searchInput = document.getElementById("searchInput");
const notesContainer = document.getElementById("notesContainer");
const emptyState = document.getElementById("emptyState");
const noteCardTemplate = document.getElementById("noteCardTemplate");

const addNoteBtn = document.getElementById("addNoteBtn");
const noteModal = document.getElementById("noteModal");
const noteForm = document.getElementById("noteForm");
const noteTitle = document.getElementById("noteTitle");
const noteDescription = document.getElementById("noteDescription");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelBtn = document.getElementById("cancelBtn");

// Validate required HTML elements
if (
    !searchInput ||
    !notesContainer ||
    !emptyState ||
    !noteCardTemplate ||
    !addNoteBtn ||
    !noteModal ||
    !noteForm ||
    !noteTitle ||
    !noteDescription
) {
    console.error("Some required HTML elements are missing.");
}

// Retrieve notes from LocalStorage
function getNotes() {
    try {
        const savedNotes = JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        );

        return Array.isArray(savedNotes) ? savedNotes : [];
    } catch (error) {
        console.error("Unable to retrieve notes:", error);
        return [];
    }
}

// Save notes to LocalStorage
function saveNotes(notes) {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(notes)
        );

        return true;
    } catch (error) {
        console.error("Unable to save notes:", error);
        alert("Unable to save note!");
        return false;
    }
}

// Format note date
function formatDate(dateValue) {
    if (!dateValue) {
        return "";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    return date.toLocaleDateString();
}

// Display notes on the page
function displayNotes(notes) {
    // Remove previously displayed cards
    notesContainer
        .querySelectorAll(".note-card")
        .forEach(card => card.remove());

    // Handle empty state
    if (notes.length === 0) {
        emptyState.style.display = "block";

        const message = emptyState.querySelector("p");

        if (message) {
            message.textContent = searchInput.value.trim()
                ? "No matching notes found."
                : "No notes available. Add your first note!";
        }

        return;
    }

    emptyState.style.display = "none";

    notes.forEach(note => {
        // Clone the note card template
        const card = noteCardTemplate.content
            .firstElementChild.cloneNode(true);

        // Set note details
        card.querySelector(".note-title").textContent =
            note.title || "";

        card.querySelector(".note-description").textContent =
            note.description || "";

        card.querySelector(".note-date").textContent =
            formatDate(note.updatedAt || note.createdAt);

        // Connect Edit button with editDelete.js
        const editButton = card.querySelector(".edit-btn");

        editButton.dataset.action = "edit";
        editButton.dataset.id = note.id;

        // Connect Delete button with editDelete.js
        const deleteButton = card.querySelector(".delete-btn");

        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = note.id;

        // Add card to the page
        notesContainer.appendChild(card);
    });
}

// Display all notes or filtered notes
function renderNotes() {
    const notes = getNotes();
    const searchText = searchInput.value;

    const filteredNotes = searchNotes(notes, searchText);

    displayNotes(filteredNotes);
}

// Open Add Note modal
addNoteBtn.addEventListener("click", () => {
    noteModal.style.display = "flex";
    noteTitle.focus();
});

// Close modal
function closeModal() {
    noteModal.style.display = "none";
    noteForm.reset();
}

if (closeModalBtn) {
    closeModalBtn.addEventListener("click", closeModal);
}

if (cancelBtn) {
    cancelBtn.addEventListener("click", closeModal);
}

// Add a new note
noteForm.addEventListener("submit", event => {
    event.preventDefault();

    const title = noteTitle.value.trim();
    const description = noteDescription.value.trim();

    if (!title || !description) {
        alert("Please enter both title and description!");
        return;
    }

    const notes = getNotes();

    const newNote = {
        id: Date.now().toString(),
        title: title,
        description: description,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    notes.push(newNote);

    if (saveNotes(notes)) {
        // Notify other modules
        document.dispatchEvent(
            new CustomEvent("noteAdded", {
                detail: newNote
            })
        );

        closeModal();
        renderNotes();
    }
});

// Search notes while typing
searchInput.addEventListener("input", renderNotes);

// Refresh after Add Note module changes
document.addEventListener("noteAdded", renderNotes);

// Refresh after Edit/Delete module changes
document.addEventListener("notes:changed", renderNotes);

// Initial display
renderNotes();

console.log("Notes application initialized successfully.");
