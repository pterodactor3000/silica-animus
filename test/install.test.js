const { describe, it, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const install = require("../install.js");
const packageJson = require("../package.json");

const REPO_ROOT = path.join(__dirname, "..");
const INSTALL_SCRIPT = path.join(REPO_ROOT, "install.js");
const NESTED_SKILL_FILE = path.join(
  "rites-of-sanctified-alteration",
  "references",
  "slice-schema.md",
);

function createTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "silica-animus-install-"));
}

function withProjectRoot(projectRoot, callback) {
  const previous = process.env.PROJECT_ROOT;
  process.env.PROJECT_ROOT = projectRoot;
  try {
    return callback();
  } finally {
    if (previous === undefined) {
      delete process.env.PROJECT_ROOT;
    } else {
      process.env.PROJECT_ROOT = previous;
    }
  }
}

function withClearedRootEnv(callback) {
  const previousProjectRoot = process.env.PROJECT_ROOT;
  const previousInitCwd = process.env.INIT_CWD;
  delete process.env.PROJECT_ROOT;
  delete process.env.INIT_CWD;
  try {
    return callback();
  } finally {
    if (previousProjectRoot === undefined) {
      delete process.env.PROJECT_ROOT;
    } else {
      process.env.PROJECT_ROOT = previousProjectRoot;
    }
    if (previousInitCwd === undefined) {
      delete process.env.INIT_CWD;
    } else {
      process.env.INIT_CWD = previousInitCwd;
    }
  }
}

function withInitCwd(initCwd, callback) {
  const previous = process.env.INIT_CWD;
  process.env.INIT_CWD = initCwd;
  try {
    return callback();
  } finally {
    if (previous === undefined) {
      delete process.env.INIT_CWD;
    } else {
      process.env.INIT_CWD = previous;
    }
  }
}

function pnpmPackageDir(consumerRoot, version = packageJson.version) {
  return path.join(
    consumerRoot,
    "node_modules",
    ".pnpm",
    `@pterodactor3000+silica-animus@${version}`,
    "node_modules",
    "@pterodactor3000",
    "silica-animus",
  );
}

function stageInstallerPackage(packageDir) {
  fs.mkdirSync(packageDir, { recursive: true });
  fs.copyFileSync(INSTALL_SCRIPT, path.join(packageDir, "install.js"));
  fs.copyFileSync(
    path.join(REPO_ROOT, "find-project-root.js"),
    path.join(packageDir, "find-project-root.js"),
  );
  fs.copyFileSync(
    path.join(REPO_ROOT, "package.json"),
    path.join(packageDir, "package.json"),
  );
  fs.symlinkSync(path.join(REPO_ROOT, "skills"), path.join(packageDir, "skills"));
  fs.symlinkSync(path.join(REPO_ROOT, "rules"), path.join(packageDir, "rules"));
}

function spawnInstaller(packageDir, options = {}) {
  const env = { ...process.env, ...options.env };
  if (!Object.hasOwn(options.env || {}, "PROJECT_ROOT")) {
    delete env.PROJECT_ROOT;
  }
  if (!Object.hasOwn(options.env || {}, "INIT_CWD")) {
    delete env.INIT_CWD;
  }
  return spawnSync(process.execPath, [path.join(packageDir, "install.js")], {
    cwd: options.cwd,
    encoding: "utf8",
    env,
  });
}

function captureWarn(callback) {
  const warnings = [];
  const originalWarn = console.warn;
  console.warn = (message) => {
    warnings.push(message);
  };
  try {
    callback();
  } finally {
    console.warn = originalWarn;
  }
  return warnings;
}

function captureLog(callback) {
  const logs = [];
  const originalLog = console.log;
  console.log = (message) => {
    logs.push(message);
  };
  try {
    callback();
  } finally {
    console.log = originalLog;
  }
  return logs;
}

function writeFile(filePath, contents) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, contents);
}

function countSentinelPairs(content) {
  const beginCount = content.split(install.BEGIN).length - 1;
  const endCount = content.split(install.END).length - 1;
  return { beginCount, endCount };
}

describe("readPackageVersion", () => {
  it("returns the version from package.json", () => {
    assert.equal(install.readPackageVersion(), packageJson.version);
  });
});

describe("findProjectRoot", () => {
  it("returns PROJECT_ROOT when the environment variable is set", () => {
    withProjectRoot("/tmp/silica-animus-consumer", () => {
      assert.equal(install.findProjectRoot(), "/tmp/silica-animus-consumer");
    });
  });

  it("prefers PROJECT_ROOT over INIT_CWD", () => {
    withProjectRoot("/tmp/explicit-root", () => {
      withInitCwd("/tmp/init-cwd-root", () => {
        assert.equal(install.findProjectRoot(), "/tmp/explicit-root");
      });
    });
  });

  it("uses INIT_CWD when PROJECT_ROOT is unset and the package is not in node_modules", () => {
    const initCwd = createTempDir();
    try {
      withClearedRootEnv(() => {
        withInitCwd(initCwd, () => {
          assert.equal(install.findProjectRoot(), initCwd);
        });
      });
    } finally {
      fs.rmSync(initCwd, { recursive: true, force: true });
    }
  });

  it("walks out of a pnpm virtual store to the consumer project root", () => {
    const consumerRoot = createTempDir();
    const startDir = pnpmPackageDir(consumerRoot);
    const nestedStoreRoot = path.dirname(path.dirname(path.dirname(startDir)));
    fs.mkdirSync(startDir, { recursive: true });

    try {
      withClearedRootEnv(() => {
        assert.equal(install.findProjectRoot(startDir), consumerRoot);
        assert.notEqual(install.findProjectRoot(startDir), nestedStoreRoot);
      });
    } finally {
      fs.rmSync(consumerRoot, { recursive: true, force: true });
    }
  });

  it("walks out of a nested npm node_modules tree to the consumer project root", () => {
    const consumerRoot = createTempDir();
    const startDir = path.join(
      consumerRoot,
      "node_modules",
      "other-package",
      "node_modules",
      "@pterodactor3000",
      "silica-animus",
    );
    fs.mkdirSync(startDir, { recursive: true });

    try {
      withClearedRootEnv(() => {
        assert.equal(install.findProjectRoot(startDir), consumerRoot);
      });
    } finally {
      fs.rmSync(consumerRoot, { recursive: true, force: true });
    }
  });

  it("ignores INIT_CWD when it points inside node_modules and uses the consumer root instead", () => {
    const consumerRoot = createTempDir();
    const startDir = pnpmPackageDir(consumerRoot);
    fs.mkdirSync(startDir, { recursive: true });

    try {
      withClearedRootEnv(() => {
        withInitCwd(startDir, () => {
          assert.equal(install.findProjectRoot(startDir), consumerRoot);
        });
      });
    } finally {
      fs.rmSync(consumerRoot, { recursive: true, force: true });
    }
  });

  it("falls back to process.cwd when this package is not inside node_modules", () => {
    withClearedRootEnv(() => {
      const previousCwd = process.cwd();
      const tempDir = createTempDir();
      try {
        process.chdir(tempDir);
        assert.equal(install.findProjectRoot(), tempDir);
      } finally {
        process.chdir(previousCwd);
        fs.rmSync(tempDir, { recursive: true, force: true });
      }
    });
  });
});

describe("applyRulesBlock", () => {
  const teamRules = "# Team rules\nUse camelCase.";

  it("appends a sentinel block when the file is empty", () => {
    const result = install.applyRulesBlock("", teamRules);

    assert.equal(result, `\n\n${install.BEGIN}\n${teamRules}\n${install.END}\n`);
  });

  it("appends a sentinel block after existing content", () => {
    const result = install.applyRulesBlock("# Project\n\nKeep this.\n", teamRules);

    assert.match(result, /^# Project\n\nKeep this.\n\n/);
    assert.match(result, new RegExp(`${install.BEGIN}\\n${teamRules}\\n${install.END}\\n$`));
  });

  it("replaces an existing sentinel block and keeps surrounding content", () => {
    const existing = [
      "# Project",
      "",
      install.BEGIN,
      "old rules",
      install.END,
      "",
      "after block",
      "",
    ].join("\n");

    const result = install.applyRulesBlock(existing, teamRules);

    assert.equal(result.split(install.BEGIN).length - 1, 1);
    assert.equal(result.split(install.END).length - 1, 1);
    assert.match(result, /^# Project\n\n/);
    assert.match(result, /after block\n$/);
    assert.doesNotMatch(result, /old rules/);
    assert.match(result, /# Team rules\nUse camelCase\./);
  });

  it("appends a new block when BEGIN exists without a matching END", () => {
    const existing = `${install.BEGIN}\norphan block\n`;
    const result = install.applyRulesBlock(existing, teamRules);

    assert.equal(result.split(install.BEGIN).length - 1, 2);
    assert.match(result, /orphan block/);
  });

  it("trims surrounding whitespace from team rules inside the block", () => {
    const result = install.applyRulesBlock("", "\n  padded  \n");

    assert.match(result, new RegExp(`${install.BEGIN}\\npadded\\n${install.END}`));
  });
});

describe("copyDir", () => {
  let tempDir;

  beforeEach(() => {
    tempDir = createTempDir();
  });

  afterEach(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it("copies nested files and records paths relative to root", () => {
    const source = path.join(tempDir, "source");
    const target = path.join(tempDir, "project", ".cursor", "skills", "example");
    const root = path.join(tempDir, "project");
    writeFile(path.join(source, "SKILL.md"), "# skill\n");
    writeFile(path.join(source, "references", "notes.md"), "notes\n");
    const installedFiles = [];

    install.copyDir(source, target, installedFiles, root);

    assert.equal(
      fs.readFileSync(path.join(target, "SKILL.md"), "utf8"),
      "# skill\n",
    );
    assert.equal(
      fs.readFileSync(path.join(target, "references", "notes.md"), "utf8"),
      "notes\n",
    );
    assert.deepEqual(installedFiles.sort(), [
      path.join(".cursor", "skills", "example", "SKILL.md"),
      path.join(".cursor", "skills", "example", "references", "notes.md"),
    ].sort());
  });

  it("creates the target directory when it does not exist", () => {
    const source = path.join(tempDir, "source");
    fs.mkdirSync(source);
    const target = path.join(tempDir, "missing", "nested", "target");

    install.copyDir(source, target, [], tempDir);

    assert.equal(fs.existsSync(target), true);
    assert.equal(fs.statSync(target).isDirectory(), true);
  });
});

describe("installSkillConventions", () => {
  let tempDir;

  beforeEach(() => {
    tempDir = createTempDir();
  });

  afterEach(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it("copies conventions.md into both Cursor and Claude skill roots", () => {
    const installedFiles = [];

    install.installSkillConventions(tempDir, installedFiles);

    const cursorTarget = path.join(tempDir, ".cursor", "skills", "conventions.md");
    const claudeTarget = path.join(tempDir, ".claude", "skills", "conventions.md");
    const source = fs.readFileSync(
      path.join(REPO_ROOT, "skills", "conventions.md"),
      "utf8",
    );

    assert.equal(fs.readFileSync(cursorTarget, "utf8"), source);
    assert.equal(fs.readFileSync(claudeTarget, "utf8"), source);
    assert.deepEqual(installedFiles, [
      path.join(".cursor", "skills", "conventions.md"),
      path.join(".claude", "skills", "conventions.md"),
    ]);
  });
});

describe("installSkills", () => {
  let tempDir;

  beforeEach(() => {
    tempDir = createTempDir();
  });

  afterEach(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it("copies skill directories to both targets and skips conventions.md as a directory", () => {
    const installedFiles = [];

    install.installSkills(tempDir, installedFiles);

    const cursorSkill = path.join(
      tempDir,
      ".cursor",
      "skills",
      "rites-of-ignition",
      "SKILL.md",
    );
    const claudeSkill = path.join(
      tempDir,
      ".claude",
      "skills",
      "rites-of-ignition",
      "SKILL.md",
    );
    const nestedCursor = path.join(tempDir, ".cursor", "skills", NESTED_SKILL_FILE);
    const conventionsAsDir = path.join(tempDir, ".cursor", "skills", "conventions.md");

    assert.equal(fs.existsSync(cursorSkill), true);
    assert.equal(fs.existsSync(claudeSkill), true);
    assert.equal(fs.existsSync(nestedCursor), true);
    assert.equal(fs.existsSync(conventionsAsDir), false);
    assert.equal(
      installedFiles.some((file) => file.includes("rites-of-ignition")),
      true,
    );
  });

  it("replaces an existing skill directory instead of merging leftover files", () => {
    const leftover = path.join(
      tempDir,
      ".cursor",
      "skills",
      "rites-of-ignition",
      "stale.md",
    );
    writeFile(leftover, "stale\n");

    install.installSkills(tempDir, []);

    assert.equal(fs.existsSync(leftover), false);
    assert.equal(
      fs.existsSync(
        path.join(tempDir, ".cursor", "skills", "rites-of-ignition", "SKILL.md"),
      ),
      true,
    );
  });
});

describe("installRules", () => {
  let tempDir;

  beforeEach(() => {
    tempDir = createTempDir();
  });

  afterEach(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it("creates AGENTS.md and CLAUDE.md with a single sentinel block each", () => {
    const installedFiles = [];

    install.installRules(tempDir, installedFiles);

    for (const name of ["AGENTS.md", "CLAUDE.md"]) {
      const content = fs.readFileSync(path.join(tempDir, name), "utf8");
      const { beginCount, endCount } = countSentinelPairs(content);
      assert.equal(beginCount, 1);
      assert.equal(endCount, 1);
      assert.match(content, /Team Engineering Conventions/);
    }
    assert.deepEqual(installedFiles, ["AGENTS.md", "CLAUDE.md"]);
  });

  it("preserves user content and does not duplicate files on a second install", () => {
    writeFile(path.join(tempDir, "AGENTS.md"), "# Local rules\n\nDo not drop.\n");
    const installedFiles = [];

    install.installRules(tempDir, installedFiles);
    install.installRules(tempDir, installedFiles);

    const content = fs.readFileSync(path.join(tempDir, "AGENTS.md"), "utf8");
    const { beginCount, endCount } = countSentinelPairs(content);
    assert.match(content, /# Local rules\n\nDo not drop\./);
    assert.equal(beginCount, 1);
    assert.equal(endCount, 1);
    assert.deepEqual(installedFiles, ["AGENTS.md", "CLAUDE.md"]);
  });
});

describe("writeManifest", () => {
  let tempDir;

  beforeEach(() => {
    tempDir = createTempDir();
  });

  afterEach(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it("writes package metadata and the installed file list", () => {
    const before = Date.now();
    const installedFiles = ["AGENTS.md", path.join(".cursor", "skills", "conventions.md")];

    install.writeManifest(tempDir, installedFiles);

    const manifestPath = path.join(tempDir, ".cursor", install.MANIFEST);
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    const installedAt = Date.parse(manifest.installedAt);

    assert.equal(manifest.package, install.PACKAGE_NAME);
    assert.equal(manifest.version, packageJson.version);
    assert.deepEqual(manifest.files, installedFiles);
    assert.equal(Number.isNaN(installedAt), false);
    assert.equal(installedAt >= before - 1000, true);
    assert.equal(installedAt <= Date.now() + 1000, true);
    assert.match(fs.readFileSync(manifestPath, "utf8"), /\n$/);
  });
});

describe("main", () => {
  let tempDir;

  beforeEach(() => {
    tempDir = createTempDir();
  });

  afterEach(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it("installs skills, conventions, rules, and a manifest into PROJECT_ROOT", () => {
    const logs = withProjectRoot(tempDir, () => captureLog(() => install.main()));

    const manifest = JSON.parse(
      fs.readFileSync(path.join(tempDir, ".cursor", install.MANIFEST), "utf8"),
    );
    const agents = fs.readFileSync(path.join(tempDir, "AGENTS.md"), "utf8");
    const cursorNested = path.join(tempDir, ".cursor", "skills", NESTED_SKILL_FILE);
    const claudeNested = path.join(tempDir, ".claude", "skills", NESTED_SKILL_FILE);

    assert.equal(fs.existsSync(cursorNested), true);
    assert.equal(fs.existsSync(claudeNested), true);
    assert.equal(
      fs.existsSync(path.join(tempDir, ".cursor", "skills", "conventions.md")),
      true,
    );
    assert.equal(
      fs.existsSync(path.join(tempDir, ".claude", "skills", "conventions.md")),
      true,
    );
    assert.match(agents, new RegExp(install.BEGIN));
    assert.equal(manifest.files.includes("AGENTS.md"), true);
    assert.equal(manifest.files.includes("CLAUDE.md"), true);
    assert.equal(
      manifest.files.includes(path.join(".cursor", "skills", "conventions.md")),
      true,
    );
    assert.equal(
      manifest.files.every((relativePath) =>
        fs.existsSync(path.join(tempDir, relativePath)),
      ),
      true,
    );
    assert.equal(manifest.files.includes(install.MANIFEST), false);
    assert.equal(
      logs.at(-1),
      `...installed ${manifest.files.length} file(s)`,
    );
  });

  it("is idempotent: a second run keeps a single rules block", () => {
    withProjectRoot(tempDir, () => {
      captureLog(() => install.main());
      captureLog(() => install.main());
    });

    const agents = fs.readFileSync(path.join(tempDir, "AGENTS.md"), "utf8");
    const { beginCount, endCount } = countSentinelPairs(agents);
    assert.equal(beginCount, 1);
    assert.equal(endCount, 1);
  });
});

describe("runPostinstall", () => {
  it("warns and does not throw when install cannot write the project root", () => {
    const tempDir = createTempDir();
    const fileRoot = path.join(tempDir, "not-a-directory");
    fs.writeFileSync(fileRoot, "nope\n");

    try {
      const warnings = withProjectRoot(fileRoot, () =>
        captureWarn(() => install.runPostinstall()),
      );

      assert.equal(warnings.length, 1);
      assert.match(
        warnings[0],
        new RegExp(`^${install.PACKAGE_NAME}: postinstall warning: `),
      );
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });
});

describe("install.js CLI", () => {
  it("installs into PROJECT_ROOT and exits 0", () => {
    const tempDir = createTempDir();
    try {
      const result = spawnSync(process.execPath, [INSTALL_SCRIPT], {
        encoding: "utf8",
        env: { ...process.env, PROJECT_ROOT: tempDir },
      });

      assert.equal(result.status, 0);
      assert.equal(result.error, undefined);
      assert.match(
        result.stdout,
        /\.\.\.installed \d+ file\(s\)/,
      );
      assert.equal(
        fs.existsSync(path.join(tempDir, ".cursor", install.MANIFEST)),
        true,
      );
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it("discovers the consumer root from an npm node_modules install path", () => {
    const consumerRoot = createTempDir();
    const packageDir = path.join(
      consumerRoot,
      "node_modules",
      "@pterodactor3000",
      "silica-animus",
    );

    try {
      stageInstallerPackage(packageDir);
      const result = spawnInstaller(packageDir, { cwd: consumerRoot });

      assert.equal(result.status, 0, result.stderr);
      assert.equal(fs.existsSync(path.join(consumerRoot, "AGENTS.md")), true);
      assert.equal(
        fs.existsSync(path.join(consumerRoot, ".cursor", install.MANIFEST)),
        true,
      );
      assert.equal(
        fs.existsSync(
          path.join(consumerRoot, ".claude", "skills", "rites-of-ignition", "SKILL.md"),
        ),
        true,
      );
      assert.equal(
        fs.existsSync(path.join(packageDir, "AGENTS.md")),
        false,
      );
    } finally {
      fs.rmSync(consumerRoot, { recursive: true, force: true });
    }
  });

  it("discovers the consumer root from a pnpm virtual store install path", () => {
    const consumerRoot = createTempDir();
    const packageDir = pnpmPackageDir(consumerRoot);
    const nestedStoreRoot = path.dirname(path.dirname(path.dirname(packageDir)));

    try {
      stageInstallerPackage(packageDir);
      const result = spawnInstaller(packageDir, {
        cwd: packageDir,
        env: { INIT_CWD: consumerRoot },
      });

      assert.equal(result.status, 0, result.stderr);
      assert.equal(fs.existsSync(path.join(consumerRoot, "AGENTS.md")), true);
      assert.equal(
        fs.existsSync(path.join(consumerRoot, ".cursor", install.MANIFEST)),
        true,
      );
      assert.equal(fs.existsSync(path.join(nestedStoreRoot, "AGENTS.md")), false);
      assert.equal(fs.existsSync(path.join(packageDir, "AGENTS.md")), false);
    } finally {
      fs.rmSync(consumerRoot, { recursive: true, force: true });
    }
  });

  it("walks out of a pnpm virtual store when INIT_CWD is unset", () => {
    const consumerRoot = createTempDir();
    const packageDir = pnpmPackageDir(consumerRoot);
    const nestedStoreRoot = path.dirname(path.dirname(path.dirname(packageDir)));

    try {
      stageInstallerPackage(packageDir);
      const result = spawnInstaller(packageDir, { cwd: packageDir });

      assert.equal(result.status, 0, result.stderr);
      assert.equal(fs.existsSync(path.join(consumerRoot, "AGENTS.md")), true);
      assert.equal(fs.existsSync(path.join(nestedStoreRoot, "AGENTS.md")), false);
    } finally {
      fs.rmSync(consumerRoot, { recursive: true, force: true });
    }
  });
});
