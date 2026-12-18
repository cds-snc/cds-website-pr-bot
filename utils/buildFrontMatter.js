const YAML = require("yaml");

const oneLine = (value) =>
  String(value ?? "").replace(/[\r\n\u0085\u2028\u2029]+/g, " ");

// Each field is [key, value, style]. Serializing fields one at a time keeps the
// style the website's existing files use, so unchanged content produces no diff.
// style: a yaml scalar type, "JSON" (JSON is valid YAML), or omitted for plain.
const serializeField = ([key, value, style]) => {
  if (style === "JSON") return `${key}: ${JSON.stringify(value)}\n`;
  // YAML 1.1 quotes values like yes/on/~ so Hugo doesn't read them as booleans or null.
  const doc = new YAML.Document({}, { version: "1.1" });
  const node = doc.createNode(value);
  if (style) node.type = style;
  doc.set(key, node);
  return doc.toString({ lineWidth: 0, nullStr: "" });
};

const buildFrontMatter = (fields) =>
  "---\n" + fields.map(serializeField).join("") + "---\n";

module.exports = { buildFrontMatter, oneLine };
