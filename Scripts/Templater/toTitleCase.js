function toTitleCase(text) {
    const lowercaseWords = new Set([
        "a",
        "an",
        "and",
        "as",
        "at",
        "but",
        "by",
        "for",
        "if",
        "in",
        "nor",
        "of",
        "on",
        "or",
        "so",
        "the",
        "to",
        "up",
        "yet",
        "with",
        "from",
        "into",
        "onto",
        "per",
        "via",
        "amid",
        "atop",
        "below",
        "since",
        "until",
        "upon",
        "within",
        "without",
    ]);

    const wordPattern = /\b[\w’]+(?:-[\w’]+)*/g;
    const capitalize = (word) => word.charAt(0).toUpperCase() + word.slice(1);

    const lower = text.toString().replace(/'/g, "’").toLowerCase();
    const words = lower.match(wordPattern);
    const lastWord = words?.at(-1);

    return lower.replace(wordPattern, (word, offset) => {
        const staysLowercase =
            offset > 0 && word !== lastWord && lowercaseWords.has(word);
        return staysLowercase ? word : word.split("-").map(capitalize).join("-");
    });
}

module.exports = toTitleCase;
