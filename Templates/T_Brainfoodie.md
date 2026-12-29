<%*
const result = await tp.user.createPost(tp);
if (!result) return;
const { title, created } = result;
const categories = [
    "Book",
    "Excerpt",
    "Essay",
    "Poem",
    "Parable",
    "Podcast",
    "Magazine",
    "Letter",
    "Speech",
    "TED Talk",
    "YouTube Video",
    "Movie",
    "Documentary"
];
const noAuthorCategories = ["Parable", "Magazine"];
const collectionAuthor = title.match(/^Collection:\s*(.+)$/)?.[1] ?? "";
const category = collectionAuthor
    ? "People"
    : await tp.system.suggester(categories, categories, false, "🤖 Which one? ");
if (!category) return;
let authorsOutput = "";
if (!noAuthorCategories.includes(category)) {
    const authorsInput = (await tp.system.prompt("👤 Author(s)? (comma-separated)", collectionAuthor)) || "";
    const authorsList = authorsInput.split(",").map(a => a.trim()).filter(a => a);
    authorsOutput = authorsList.length > 1 ? `[${authorsList.join(", ")}]` : (authorsList[0] ?? "");
}
const youtubeCover = "https://i.ytimg.com/vi/{id}/maxresdefault.jpg";
const tmdbCover = "https://image.tmdb.org/t/p/w500/{id}.jpg";
const coverPatterns = {
    Book: "https://books.google.com/books/publisher/content/images/frontcover/{id}?fife=w800-h1200",
    Speech: youtubeCover,
    Podcast: youtubeCover,
    "TED Talk": youtubeCover,
    "YouTube Video": youtubeCover,
    Movie: tmdbCover,
    Documentary: tmdbCover,
};
const coverPattern = coverPatterns[category];
const coverId = coverPattern
    ? (await tp.system.prompt(`🖼️ Cover id? ${coverPattern}`))?.trim() ?? ""
    : "";
const cover = coverId ? coverPattern.replace("{id}", coverId) : "";
-%>
---
created: <% created %>
title: <% title %>
category: <% category %>
<%* if (authorsOutput) { %>
authors: <% authorsOutput %>
<%* } %>
<%* if (cover) { %>
cover: "<% cover %>"
<%* } %>
---

<% tp.file.cursor() %>
