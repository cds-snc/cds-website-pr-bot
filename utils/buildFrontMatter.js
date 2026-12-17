const YAML = require("yaml");

// \u0085, \u2028 and \u2029 are line breaks to YAML parsers as well
const oneLine = (value) =>
  String(value ?? "")
    .replace(/[\r\n\u0085\u2028\u2029]+/g, " ")
    .trim();

// Serializes with a YAML library so CMS text can't add keys or break out of its field
const buildFrontMatter = (data) =>
  "---\n" +
  YAML.stringify(data, {
    defaultStringType: "QUOTE_SINGLE",
    defaultKeyType: "PLAIN",
    lineWidth: 0,
  }) +
  "---\n";

module.exports = { buildFrontMatter, oneLine };
