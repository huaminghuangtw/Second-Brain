<%*
const result = await tp.user.createPost(tp);
if (!result) return;
const { title, created } = result;
const location = (await tp.system.prompt("📍 Location? (optional)")) || "";
-%>
---
created: <% created %>
draft: true
title: <% title %>
<%* if (location) { %>
location: <% location %>
<%* } %>
---

<% tp.file.cursor() %>
