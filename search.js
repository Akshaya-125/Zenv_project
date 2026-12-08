
/*
 * MEMBER 5 - SEARCH FEATURE
 * File: js/search.js
 */

// Filter notes using the title
export function searchNotes(notes, searchText) {
    const query = searchText.trim().toLowerCase();

    if (!query) {
        return notes;
    }

    return notes.filter(note =>
        note.title.toLowerCase().includes(query)
    );
}
