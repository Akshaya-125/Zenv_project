
// =====================================
// NOTES APPLICATION
// MEMBER 2 - ADD NOTES FEATURE
// File Name: addNote.js
// =====================================

function addNote() {

    // Get input values
    const titleElement = document.getElementById("noteTitle");
    const descriptionElement = document.getElementById("noteDescription");

    // Check input elements
    if (!titleElement || !descriptionElement) {
        alert("Error: Note input fields not found!");
        return;
    }

    const title = titleElement.value.trim();
    const description = descriptionElement.value.trim();

    // Validate empty inputs
    if (title === "" || description === "") {
        alert("Please enter both title and description!");
        return;
    }

    // Generate unique ID
    const note = {
        id: Date.now(),
        title: title,
        description: description
    };

    // Retrieve existing notes
    let notes = [];

    try {
        notes = JSON.parse(localStorage.getItem("notes")) || [];

        if (!Array.isArray(notes)) {
            notes = [];
        }
    } catch (error) {
        notes = [];
    }

    // Add new note
    notes.push(note);

    // Save notes in LocalStorage
    try {
        localStorage.setItem("notes", JSON.stringify(notes));
    } catch (error) {
        alert("Unable to save note!");
        return;
    }

    // Clear input fields
    titleElement.value = "";
    descriptionElement.value = "";

    // Display success message
    alert("Note added successfully!");

    // Display note in console
    console.log("New Note Added:", note);

    // Notify other application modules
    document.dispatchEvent(
        new CustomEvent("noteAdded", {
            detail: note
        })
    );
}
