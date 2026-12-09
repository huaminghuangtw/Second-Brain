---
modified: 2026-12-03
---


<!-- four-quarters-in-a-day -->

```dataviewjs
const CONFIG = {
    startTime: { hours: 4, minutes: 30 },
    endTime: { hours: 20, minutes: 30 },
    totalBlocks: 32
};

const now = dv.date("now");
const dayStart = now.startOf("day");
const toTime = ({ hours, minutes }) => dayStart.plus({ hours, minutes });

const startTime = toTime(CONFIG.startTime);
const endTime = toTime(CONFIG.endTime);

const currentIndex = Math.floor(
    (now - startTime) / (endTime - startTime) * CONFIG.totalBlocks
);

const QUARTER_MARKS = new Map([
    [0, "1️⃣"],
    [Math.floor(CONFIG.totalBlocks / 4), "2️⃣"],
    [Math.floor(CONFIG.totalBlocks / 2), "3️⃣"],
    [Math.floor(3 * CONFIG.totalBlocks / 4), "4️⃣"]
]);

const blocks = Array.from({ length: CONFIG.totalBlocks }, (_, i) =>
    i === currentIndex ? "🔻" : QUARTER_MARKS.get(i) ?? "⬛️"
);

const bar = dv.el("div", blocks.join(""));
bar.style.whiteSpace = "nowrap";
bar.style.letterSpacing = "0.26em";
```

---

```dataview
CALENDAR date
FROM "Daily-Bullet-Journal"
WHERE date
```

---

<!-- https://huam.ing/embed/death-clock -->

```dataviewjs
if (navigator.onLine) {
    const frame = dv.el("iframe", "", {
        attr: {
            src: "https://huam.ing/embed/death-clock",
            title: "Death Clock",
            loading: "lazy"
        }
    });

    Object.assign(frame.style, {
        width: "100%",
        height: "90px",
        border: "0"
    });
}
```

---

<!-- https://huam.ing/deep-work-machine -->

```dataviewjs
const { readFile } = require('fs').promises;

const today = dv.date("today");
const todayKey = new RegExp(`"${today.toISODate()}"\\s*:`);

const flowsPath = '/Users/huaminghuang/Library/Mobile Documents/com~apple~CloudDocs/Documents/JSONFiles/number-of-flows.json';
const wordsPath = `${app.vault.configDir}/vault-stats.json`;

const [flowsText, wordsText] = await Promise.all([
    readFile(flowsPath, 'utf-8'),
    app.vault.adapter.read(wordsPath)
]);

const METRICS = [
    { label: "🍅", path: flowsPath, text: flowsText, data: JSON.parse(flowsText), count: v => Array.isArray(v) ? v.length : 1 },
    { label: "✍️", path: wordsPath, text: wordsText, data: JSON.parse(wordsText).history, count: v => v.words }
];

const periods = [
    ["Last Week", today.minus({ weeks: 1 }).startOf("week"), today.minus({ weeks: 1 }).endOf("week")],
    ["This Week", today.startOf("week"), today],
    ["Yesterday", today.minus({ days: 1 }), today.minus({ days: 1 })],
    ["Today", today, today]
];

const getAverage = ({ data, count }, start, end) => {
    const dayCount = end.startOf("day").diff(start.startOf("day"), "days").days + 1;
    const total = Object.entries(data)
        .filter(([dateKey]) => {
            const date = dv.date(dateKey);
            return date >= start && date <= end;
        })
        .reduce((sum, [, value]) => sum + count(value), 0);
    return dayCount ? Math.round(total / dayCount) : 0;
};

const buildDateLink = ({ label, path, text }) => {
    const index = text.search(todayKey);
    if (index === -1) return label;
    const before = text.slice(0, index).split("\n");
    const absPath = path.startsWith('/') ? path : `${app.vault.adapter.basePath}/${path}`;
    return `[${label}](${encodeURI(`vscode://file${absPath}:${before.length}:${before[before.length - 1].length + 1}`)})`;
};

dv.table(
    ["", ...periods.map(([label]) => label)],
    METRICS.map(metric => [
        buildDateLink(metric),
        ...periods.map(([, start, end]) => getAverage(metric, start, end))
    ])
);
```

---

> [!example]- Drafts
>
> ```dataviewjs
> const { Utils } = await cJS();
>
> const rootFolder = (p) => p.file.folder.split("/")[0];
> const isDraft = (p) => rootFolder(p) === "Drafts" || (p.draft === true && Boolean(Utils.getPageCreatedAt(dv, p)));
>
> const drafts = dv.pages()
>     .where(isDraft)
>     .sort(p => Utils.getPageCreatedAt(dv, p), "desc")
>     .groupBy(rootFolder);
>
> for (const { key, rows } of drafts.sort(g => g.key)) {
>     dv.header(4, `❥ ${key}`);
>     dv.list(rows.map(p => dv.fileLink(p.file.path, false, Utils.getPageTitle(p))));
> }
> ```

> [!example]- Published
>
> ```dataviewjs
> const { Utils } = await cJS();
>
> const today = dv.date("today");
> const since = today.minus({ days: 7 });
>
> const daysAgo = (date) => {
>     const days = today.startOf("day").diff(date.startOf("day"), "days").days;
>     return days === 0 ? "Today" : `${days} day${days === 1 ? "" : "s"} ago`;
> };
>
> const published = dv.pages()
>     .where(p => p.draft !== true)
>     .where(p => {
>         const date = Utils.getPageCreatedAt(dv, p);
>         return date && date >= since && date <= today;
>     })
>     .sort(p => Utils.getPageCreatedAt(dv, p), "desc")
>     .groupBy(p => Utils.getPageCreatedAt(dv, p).toISODate());
>
> for (const { key, rows } of published.sort(g => g.key, "desc")) {
>     dv.header(4, `❥ ${daysAgo(dv.date(key))}`);
>     dv.list(rows.map(p => dv.fileLink(p.file.path, false, Utils.getPageTitle(p))));
> }
> ```

> [!example]- Vault
>
> ```dataviewjs
> const { Utils } = await cJS();
>
> function getLinkedPaths() {
>     // https://docs.obsidian.md/Reference/TypeScript+API/MetadataCache/resolvedLinks
>     return new Set(
>         Object.values(app.metadataCache.resolvedLinks).flatMap(Object.keys)
>     );
> }
>
> function findOrphanedImages(linkedPaths) {
>     return app.vault.getFiles()
>         .filter(file => file.path.includes("_attachments/") && !linkedPaths.has(file.path))
>         .map(file => dv.fileLink(file.path));
> }
>
> function findOrphanedNotes(linkedPaths) {
>     return app.vault.getMarkdownFiles()
>         .filter(file => file.path.startsWith("Evergreen-Notes/Permanent-Notes/"))
>         .filter(file => !linkedPaths.has(file.path))
>         .map(file => dv.fileLink(file.path));
> }
>
> function resolveLinkPath(targetPath, sourcePath) {
>     let path = targetPath;
>     try {
>         path = decodeURI(targetPath);
>     } catch {}
>
>     const parts = path.startsWith("/") ? [] : sourcePath.split("/").slice(0, -1);
>     for (const part of path.split("/")) {
>         if (!part || part === ".") continue;
>         if (part === "..") parts.pop();
>         else parts.push(part);
>     }
>     return parts.join("/");
> }
>
> function isValidLink(link, sourcePath) {
>     const targetPath = link.link;
>
>     // Heading anchors in the same file (e.g. [text](#heading)) are always valid
>     if (targetPath.startsWith("#")) return true;
>
>     // External URLs and app URIs are never vault links
>     if (/^[a-z][a-z0-9+.-]*:/i.test(targetPath)) return true;
>
>     // Links to a day in a journal (navigation, or a planned entry) are never bad links
>     const targetFile = targetPath.split("#")[0].split("/").pop();
>     if (sourcePath.startsWith("Daily-Bullet-Journal/") && /^\d{4}_\d{2}_\d{2}(\.md)?$/.test(targetFile)) return true;
>
>     // Markdown links (e.g. [text](../folder/note.md)) carry a path: resolve it against the source file
>     if (link.original?.includes("](")) {
>         const resolvedPath = resolveLinkPath(targetPath.split("#")[0], sourcePath);
>         return Boolean(
>             app.vault.getAbstractFileByPath(resolvedPath) ||
>             app.metadataCache.getFirstLinkpathDest(resolvedPath, sourcePath)
>         );
>     }
>
>     // https://docs.obsidian.md/Reference/TypeScript+API/MetadataCache/getFirstLinkpathDest
>     return Boolean(app.metadataCache.getFirstLinkpathDest(targetPath, sourcePath));
> }
>
> async function findBadLinksAndEmbeds() {
>     const badLinks = [];
>     const badEmbeds = [];
>
>     for (const file of app.vault.getMarkdownFiles()) {
>         // https://docs.obsidian.md/Reference/TypeScript+API/MetadataCache/getFileCache
>         const cache = app.metadataCache.getFileCache(file);
>         if (!cache) continue;
>
>         const base = { fileName: file.basename, filePath: file.path };
>
>         for (const link of (cache.links || [])) {
>             // e.g. [[Some Page That Doesn’t Exist]]
>             if (!isValidLink(link, file.path)) {
>                 badLinks.push({ ...base, lineNumber: link.position.start.line + 1 });
>             }
>         }
>
>         for (const embed of (cache.embeds || [])) {
>             // e.g. ![[Nonexistent Image.png]]
>             if (!isValidLink(embed, file.path)) {
>                 badEmbeds.push({ ...base, lineNumber: embed.position.start.line + 1 });
>             }
>         }
>     }
>
>     const buildDeepLinks = async (entries) => Promise.all(
>         entries.map(async ({ fileName, filePath, lineNumber }) => {
>             const uri = await Utils.buildObsidianOpenFileURI(filePath, lineNumber);
>             return `[${fileName}](${uri})`;
>         })
>     );
>
>     return {
>         linkResults: await buildDeepLinks(badLinks),
>         embedResults: await buildDeepLinks(badEmbeds)
>     };
> }
>
> const { linkResults, embedResults } = await findBadLinksAndEmbeds();
>
> dv.header(4, "❥ Bad Links");
> dv.list(linkResults);
>
> dv.header(4, "❥ Bad Embeds");
> dv.list(embedResults);
>
> const linkedPaths = getLinkedPaths();
>
> dv.header(4, "❥ Orphaned Images");
> dv.list(findOrphanedImages(linkedPaths));
>
> dv.header(4, "❥ Orphaned Notes");
> dv.list(findOrphanedNotes(linkedPaths));
>
> ```

> [!example]- Notes
>
> ```dataviewjs
> const notes = dv.pages('"Evergreen-Notes/Permanent-Notes"');
> const bwc = app.plugins.plugins["better-word-count"].api;
>
> await Promise.all(notes.map(async (p) => {
>     p._wordCount = await bwc.getWordCountPagePath(p.file.path);
>     const cache  = app.metadataCache.getFileCache(app.vault.getAbstractFileByPath(p.file.path));
>     p._headings  = cache?.headings?.length ?? 0;
>     p._inlinks   = p.file.inlinks.length;
> }));
>
> const WEIGHTS = { inlinks: 3, words: 1, headings: 2 };
> notes.forEach(p => {
>     p._score = WEIGHTS.inlinks   * p._inlinks
>              + WEIGHTS.words     * Math.log1p(p._wordCount)
>              + WEIGHTS.headings  * p._headings;
> });
>
> const top3 = (sortFn) => [...notes].sort(sortFn).slice(0, 3);
>
> dv.header(4, "❥ Composite Score");
> dv.list(top3((a, b) => b._score - a._score).map(p => `${p.file.link} (${p._score.toFixed(1)})`));
>
> dv.header(4, "❥ Most Words");
> dv.list(top3((a, b) => b._wordCount - a._wordCount).map(p => `${p.file.link} (${p._wordCount} words)`));
>
> dv.header(4, "❥ Most Inlinks");
> dv.list(top3((a, b) => b._inlinks - a._inlinks).map(p => `${p.file.link} (${p._inlinks} inlinks)`));
>
> dv.header(4, "❥ Most Structured");
> dv.list(top3((a, b) => b._headings - a._headings).map(p => `${p.file.link} (${p._headings} headings)`));
> ```

> [!example]- Retrospection
>
> ```dataviewjs
> const { Utils } = await cJS();
>
> const today = dv.date("today");
>
> const pages = await Utils.getJournalsURLs(dv,
>   p => p.date &&
>   p.date.day === today.day &&
>   p.date.month === today.month &&
>   p.date.year !== today.year
> );
>
> dv.list(pages.map(({ page }) => `${page.file.link}`));
> ```

> [!example]- Health
>
> ```dataviewjs
> const CONFIG = {
>     thresholds: {
>         sleepTime: { hours: 8, minutes: 0 },
>     }
> };
>
> const NO_DATA = "";
> const today = dv.date("today");
>
> function getAverage(data, metric) {
>     const valid = Array.from(data).filter(r => r[metric] !== NO_DATA);
>     if (!valid.length) return NO_DATA;
>     const totalMinutes = valid.reduce((sum, r) => sum + (r[metric].hours * 60 + r[metric].minutes), 0);
>     const avgMinutes = totalMinutes / valid.length;
>     return { hours: Math.floor(avgMinutes / 60), minutes: Math.round(avgMinutes % 60) };
> }
>
> function formatThreshold(value, threshold) {
>     if (value === NO_DATA) return value;
>     const icon = (value.hours * 60 + value.minutes) >= (threshold.hours * 60 + threshold.minutes) ? "✅" : "❌";
>     return `${icon} ${value.hours}h ${value.minutes}m`;
> }
>
> // Fetch one extra day (15 days ago) so the earliest entry’s sleep can be computed from the prior day’s bedTime
> const data = dv.pages('"Daily-Bullet-Journal"')
>     .where(p => p.date >= today.minus({ days: 15 }) && p.date <= today.minus({ days: 1 }))
>     .sort(p => p.date, 'desc')
>     .map((entry, i, entries) => {
>         const prev = entries[i + 1];
>         const sleepTime = prev?.bedTime && entry.wakeUpTime
>             ? { hours: Math.floor((entry.wakeUpTime - prev.bedTime) / 3600000), minutes: Math.round(((entry.wakeUpTime - prev.bedTime) % 3600000) / 60000) }
>             : NO_DATA;
>         return {
>             link: entry.file.link,
>             dayOfWeek: entry.date.weekdayLong,
>             sleepTime,
>         };
>     })
>     .slice(0, -1); // Remove the extra day (15 days ago)
>
> const avgSleep  = getAverage(data, 'sleepTime');
>
> dv.table(
>     ["", "🛌 Sleep Time"],
>     [
>         ...data.map(r => [
>             `${r.link} (${r.dayOfWeek})`,
>             formatThreshold(r.sleepTime, CONFIG.thresholds.sleepTime)
>           ]
>         ),
>         [
>             "==📊 14 天平均==",
>             avgSleep !== NO_DATA ? `==${formatThreshold(avgSleep, CONFIG.thresholds.sleepTime)}==` : NO_DATA
>         ]
>     ]
> );
> ```

---

```dataviewjs
const { Utils } = await cJS();

// https://huam.ing/dear-today-me

const fileContentLifePhilosophy = await dv.io.load("Dear-Today-Me/index.md");

const allParagraphs = fileContentLifePhilosophy.split("\n\n");

// Skip frontmatter, salutation, and closing lines
const selectedParagraphs = allParagraphs.slice(2, allParagraphs.length - 2);

const randomParagraph = Utils.getRandomItem(selectedParagraphs);

const lineNumber = fileContentLifePhilosophy.split("\n")
                    .findIndex(line => line.includes(randomParagraph)) + 1;

const editURI = await Utils.buildObsidianOpenFileURI(
    "Dear-Today-Me/index.md",
    lineNumber
);

dv.paragraph(`> ${randomParagraph}`);
Utils.renderEditLink(dv, editURI);

dv.el("hr", "");

// https://huam.ing/lists

const isListExport = ({ basename }, pathWithinRepo) =>
    pathWithinRepo === `${basename}/${basename}.json`;

const reminders = JSON.parse(
    await dv.io.load(Utils.getRandomFile("Evergreen-Lists", isListExport).path)
).reminders;

const reminderWithSubtasks = reminders.filter(
    r => r.subtasks.length > 0
);

const randomReminder = Utils.getRandomItem(reminderWithSubtasks);

const randomSubtask = Utils.getRandomItem(randomReminder.subtasks);

const editURI2 = `shortcuts://run-shortcut?` +
                `name=${encodeURIComponent("_Search Reminders")}&` +
                `input=${encodeURIComponent(randomSubtask.name)}`;

dv.header(2, randomReminder.list);
dv.paragraph(`**${randomReminder.name}**`);
dv.paragraph(`> ${randomSubtask.name}`);

if (randomSubtask.notes) {
    dv.paragraph(randomSubtask.notes);
}

Utils.renderEditLink(dv, editURI2);
```
