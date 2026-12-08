
const STORAGE_KEY = "zenv_notes";

// Get all saved notes
export function getNotes() {
    try {
        const savedNotes = localStorage.getItem(STORAGE_KEY);

        if (!savedNotes) {
            return [];
        }

        const notes = JSON.parse(savedNotes);

        return Array.isArray(notes) ? notes : [];

    } catch (error) {
        console.error("Error retrieving notes:", error);
        return [];
    }
}

// Save notes to LocalStorage
export function saveNotes(notes) {
    try {
        if (!Array.isArray(notes)) {
            throw new Error("Notes must be an array");
        }

        localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));

        return true;

    } catch (error) {
        console.error("Error saving notes:", error);
        return false;
    }
}

// Add a new note
export function addNote(note) {
    if (!note || typeof note !== "object" || Array.isArray(note)) {
        return false;
    }

    const notes = getNotes();

    const newNote = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        ...note,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    notes.push(newNote);

    return saveNotes(notes);
}

// Update an existing note
export function updateNote(id, updatedData) {
    if (!id || !updatedData || typeof updatedData !== "object" || Array.isArray(updatedData)) {
        return false;
    }

    const notes = getNotes();

    const index = notes.findIndex(note => note.id === id);

    if (index === -1) {
        return false;
    }

    notes[index] = {
        ...notes[index],
        ...updatedData,
        id: notes[index].id,
        createdAt: notes[index].createdAt,
        updatedAt: new Date().toISOString()
    };

    return saveNotes(notes);
}

// Delete a note
export function deleteNote(id) {
    if (!id) {
        return false;
    }

    const notes = getNotes();

    const updatedNotes = notes.filter(note => note.id !== id);

    if (updatedNotes.length === notes.length) {
        return false;
    }

    return saveNotes(updatedNotes);
}

// Remove all notes
export function clearNotes() {
    try {
        localStorage.removeItem(STORAGE_KEY);
        return true;

    } catch (error) {
        console.error("Error clearing notes:", error);
        return false;
    }
}
