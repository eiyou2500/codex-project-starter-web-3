function insertTreePath(root, path) {
  const parts = path.split("/").filter(Boolean);
  let node = root;

  parts.forEach((part, index) => {
    const isLast = index === parts.length - 1;
    if (isLast && part === ".gitkeep") {
      return;
    }
    if (!node[part]) {
      node[part] = { __file: isLast, __children: {} };
    }
    if (!isLast) {
      node[part].__file = false;
      node = node[part].__children;
    }
  });
}

/**
 * @param {string[]} paths
 * @returns {Set<string>}
 */
export function collectDirectoryPaths(paths) {
  const directories = new Set();
  for (const path of paths) {
    const parts = String(path || "").split("/").filter(Boolean);
    if (!parts.length) continue;
    const directoryParts = parts.slice(0, -1);
    let current = "";
    for (const part of directoryParts) {
      current = current ? `${current}/${part}` : part;
      directories.add(current);
    }
  }
  return directories;
}

/** @param {string[]} paths */
export function countDirectories(paths) {
  return collectDirectoryPaths(paths).size;
}

/**
 * @param {string} rootName
 * @param {string[]} paths
 * @returns {string}
 */
export function renderFileTree(rootName, paths) {
  const tree = {};
  for (const path of paths) {
    insertTreePath(tree, path);
  }

  const lines = [`${rootName}/`];

  function walk(node, prefix) {
    const entries = Object.entries(node).sort(([nameA, valueA], [nameB, valueB]) => {
      if (valueA.__file !== valueB.__file) return valueA.__file ? 1 : -1;
      return nameA.localeCompare(nameB, "ja");
    });

    entries.forEach(([name, value], index) => {
      const isLast = index === entries.length - 1;
      const branch = isLast ? "└── " : "├── ";
      const suffix = value.__file ? "" : "/";
      lines.push(`${prefix}${branch}${name}${suffix}`);
      if (!value.__file) {
        walk(value.__children, `${prefix}${isLast ? "    " : "│   "}`);
      }
    });
  }

  walk(tree, "");
  return lines.join("\n");
}
