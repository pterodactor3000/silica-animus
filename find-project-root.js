const fs = require("node:fs");
const path = require("node:path");

function isInsideNodeModules(dir) {
  return path.resolve(dir).split(path.sep).includes("node_modules");
}

function findOutermostNodeModulesParent(startDir) {
  let dir = path.resolve(startDir);
  while (dir !== path.dirname(dir)) {
    if (path.basename(dir) === "node_modules") {
      const parent = path.dirname(dir);
      // Skip nested stores such as pnpm's node_modules/.pnpm/<id>/node_modules
      if (!isInsideNodeModules(parent)) {
        return parent;
      }
    }
    dir = path.dirname(dir);
  }
  return null;
}

function findInitCwd() {
  const initCwd = process.env.INIT_CWD;
  if (typeof initCwd !== "string" || initCwd.length === 0) {
    return null;
  }
  if (!fs.existsSync(initCwd)) {
    return null;
  }
  const resolved = path.resolve(initCwd);
  if (isInsideNodeModules(resolved)) {
    return null;
  }
  return resolved;
}

function findProjectRoot(startDir) {
  if (process.env.PROJECT_ROOT) {
    return process.env.PROJECT_ROOT;
  }

  const initCwd = findInitCwd();
  if (initCwd) {
    return initCwd;
  }

  const fromNodeModules = findOutermostNodeModulesParent(startDir);
  if (fromNodeModules) {
    return fromNodeModules;
  }

  return process.cwd();
}

module.exports = {
  findProjectRoot,
  findOutermostNodeModulesParent,
  isInsideNodeModules,
};
