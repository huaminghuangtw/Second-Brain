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
    "Documentary",
    "People"
];
const noAuthorCategories = ["Parable", "Magazine"];
const category = title.startsWith("Collection")
    ? "People"
    : await tp.system.suggester(categories, categories, false, "🤖 Which one? ");
if (!category) return;
const collectionAuthor = title.match(/^Collection:\s*(.+)$/)?.[1] ?? "";
let authorsOutput = "";
if (!noAuthorCategories.includes(category)) {
    const authorsInput = (await tp.system.prompt("👤 Author(s)? (comma-separated)", collectionAuthor)) || "";
    const authorsList = authorsInput.split(",").map(a => a.trim()).filter(a => a);
    authorsOutput = authorsList.length > 1 ? `[${authorsList.join(", ")}]` : (authorsList[0] ?? "");
}
const cover = (await tp.system.prompt("🖼️ Cover URL (optional)"))?.trim() ?? "";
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
