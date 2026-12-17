// \u0085, \u2028 and \u2029 are line breaks to YAML parsers as well
const LINE_BREAKS = "\\r\\n\\u0085\\u2028\\u2029";
const BREAK_RUN = new RegExp(`[${LINE_BREAKS}]+`, "g");
const BREAK_RUN_BEFORE_TEXT = new RegExp(`[${LINE_BREAKS}]+(?=[^${LINE_BREAKS}])`, "g");

const oneLine = (value) => String(value ?? "").replace(BREAK_RUN, " ").trim();

// Single-quoted scalar: line breaks removed, quotes doubled
const singleQuote = (value) => `'${oneLine(value).replace(/'/g, "''")}'`;

// Emit as-is when YAML reads it as plain text, otherwise single-quote it
const plainOrQuoted = (value) => {
  const text = oneLine(value);
  const isPlainSafe =
    text === "" ||
    (/^[^\s\-?:,[\]{}#&*!|>'"%@`]/.test(text) && !/: | #|:$/.test(text));
  return isPlainSafe ? text : singleQuote(text);
};

// For block scalars: fold embedded line breaks, keep trailing ones
const foldLines = (value) => String(value ?? "").replace(BREAK_RUN_BEFORE_TEXT, " ");

module.exports = { singleQuote, plainOrQuoted, foldLines };
