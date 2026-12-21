// Splits the description into leading words and the final word, so the chevron can be
// rendered inline right after the last word instead of at the end of the text block.
export const getDescriptionParts = (text: string): { leadingText: string; lastWord: string } => {
    const words = text.trim().split(" ");
    const lastWord = words.pop() || "";

    return {
        leadingText: words.join(" "),
        lastWord,
    };
};
