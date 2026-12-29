const COLLECTIONS = {
    Blog: { dateFormat: "YYYYMMDD" },
    Microblog: { dateFormat: "YYYY-MM-DD", promptsTitle: false },
    Brainfoodie: { collectionPrefix: "Collection:" },
    Drafts: { folder: "Drafts/", fileNamePrefix: "_" },
    "Permanent-Notes": { folder: "Evergreen-Notes/Permanent-Notes/" },
};

async function pickTitle(tp, collection, collectionPrefix) {
    const userInput = await tp.system.prompt(`✏️ Title? (${collection})`);
    if (!userInput) return null;

    if (tp.user.containsChinese(userInput)) return userInput;

    if (collectionPrefix && userInput.startsWith(collectionPrefix)) {
        return tp.user.toTitleCase(userInput);
    }

    const casings = {
        "Title Case": tp.user.toTitleCase,
        "Sentence Case": tp.user.toSentenceCase,
    };
    const casing = await tp.system.suggester(
        (name) => name,
        Object.keys(casings),
        false,
        "🤖 Which one?"
    );
    return casing ? casings[casing](userInput) : null;
}

async function pickFreeDate(tp, folder, dateFormat) {
    while (true) {
        const date = await tp.user.datePicker(tp);
        if (!date) return null;

        const fileName = moment(date, "YYYY-MM-DD").format(dateFormat);
        if (!tp.file.find_tfile(folder + fileName)) return { date, fileName };

        new Notice(`${folder}${fileName} already exists. Pick another date.`);
    }
}

async function createPost(tp) {
    const collection = tp.config.template_file.basename.replace("T_", "");
    const {
        dateFormat,
        folder = `${collection}/posts/`,
        fileNamePrefix = "",
        collectionPrefix,
        promptsTitle = true,
    } = COLLECTIONS[collection] ?? {};

    const title = promptsTitle
        ? await pickTitle(tp, collection, collectionPrefix)
        : '';
    if (title === null) return;

    let fileName = tp.user.slugify(title);
    if (dateFormat) {
        fileName = tp.date.now(dateFormat);
    } else if (tp.user.containsChinese(title)) {
        const userInput = await tp.system.prompt(`📁 Filename? (${collection})`);
        if (!userInput) return;
        fileName = tp.user.slugify(userInput);
    }
    fileName = fileNamePrefix + fileName;

    const file = tp.file.find_tfile(folder + fileName);
    let pickedDate = null;
    if (file) {
        const lineCount = (await app.vault.read(file)).split("\n").length;
        window.open(
            await window.customJS.Utils.buildObsidianOpenFileURI(file.path, lineCount)
        );

        if (!dateFormat) return;

        const picked = await pickFreeDate(tp, folder, dateFormat);
        if (!picked) return;
        pickedDate = picked.date;
        fileName = picked.fileName;
    }
    tp.user.setViewMode("source");
    await tp.file.move(folder + fileName);

    return {
        title,
        created: pickedDate ?? tp.date.now("YYYY-MM-DD"),
    };
}

module.exports = createPost;
