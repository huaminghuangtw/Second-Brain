class Utils {
    getRandomItem(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    getRandomFile(folderPath, predicate) {
        const prefix = `${folderPath}/`;
        const matches = app.vault.getFiles().filter(
            (file) =>
                file.path.startsWith(prefix) &&
                predicate(file, file.path.slice(prefix.length))
        );

        return this.getRandomItem(matches);
    }

    renderEditLink(dv, uri) {
        dv.paragraph(`<div align="right"><a href="${uri}"><sub>Edit</sub></a></div>`);
    }

    buildObsidianOpenFileURI(filePath, lineNumber = null) {
        return (
            `obsidian://adv-uri?` +
            `filepath=${encodeURIComponent(filePath)}&` +
            `viewmode=source&` +
            `openmode=true` +
            (lineNumber == null ? "" : `&line=${lineNumber}&column=9999`)
        );
    }
}
