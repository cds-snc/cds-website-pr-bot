const YAML = require("yaml");

const oneLine = (value) =>
  String(value ?? "")
    .replace(/[\r\n\u0085\u2028\u2029]+/g, " ")
    .trim();

const buildFrontMatter = (data) =>
  "---\n" +
  YAML.stringify(data, {
    defaultStringType: "QUOTE_SINGLE",
    defaultKeyType: "PLAIN",
    lineWidth: 0,
  }) +
  "---\n";

module.exports = { buildFrontMatter, oneLine };
