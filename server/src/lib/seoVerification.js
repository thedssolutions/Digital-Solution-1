export function normalizeVerificationValue(value, metaName) {
  const tag = value.match(/^\s*<meta\b([^>]*)\/?>\s*$/i);
  if (!tag) return value;

  const readAttribute = (name) => {
    const match = tag[1].match(
      new RegExp(
        `(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>]+))`,
        "i",
      ),
    );
    return match ? (match[1] ?? match[2] ?? match[3]) : null;
  };
  if (readAttribute("name")?.toLowerCase() !== metaName.toLowerCase())
    return value;
  return readAttribute("content") ?? value;
}
