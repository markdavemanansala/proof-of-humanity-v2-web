// Fork-only preview build. Apply the exact locally verified patch to the clean clone.
const { readFileSync, mkdirSync } = require("node:fs");
const { createHash } = require("node:crypto");
const { resolve } = require("node:path");
const { execFileSync } = require("node:child_process");
const root = __dirname;
const patch = resolve(root, "hide-v1-profiles.patch");
const expectedPatchHash = "e9ca8a17d122d5b5950bb276cfbbed5cf8eeafc066df29c9a67b4cfd42a86669";
const expectedFiles = {
  "CONTRIBUTING.md": "ca00dc9e56707acadc6c831cda0912c77c7c66a740857ce9efb85c42376b3281",
  "package.json": "5e0f2a66803e0358f9a7ebcbc6f9e1b002d0715bd45c717257030dd789e29fd8",
  "src/app/[pohid]/(profile)/page.tsx": "2498247a31fd07d4b262e21ad6f1b7cfabbd5615aff5d377cc4593c1a1defd4f",
  "src/app/[pohid]/[chain]/[request]/page.tsx": "0c484a991c82559b75193e53a4c4c86a86a288e010065bb51ad86c8e4f5e46ec",
  "src/app/[pohid]/claim/Info.tsx": "dd88a24d7ced93d262dd52cd2a4ad2a064a227d1a8b0edf8f74de3697ce863cb",
  "src/app/[pohid]/claim/page.tsx": "c5e6691a6a1dd644626ad1b826c883bce7d04c26138b01318c08c03c79112147",
  "src/components/Request/Grid.tsx": "cb69367576283d96562da89d03ce1806e8aae8a49bfef9e6b5db773a71aff9ab",
  "src/data/request.ts": "27442cf42a7857b4c8925cf989a149360b90b0392aa011b544a306f2bd69038c",
  "src/app/[pohid]/ProfileVisibilityNotice.tsx": "2882ce53b361b85c1b39fa1b7784630f1e4820dd41d109489822934a9fc0acde",
  "src/data/profileVisibility.ts": "8fddf729d1cb1cff3e6e719578f7289429eccd9ca3522be8b64b610530a8b138",
  "src/data/requestSearch.ts": "25d5a2c29b8f9ce867533ccda51e98040826f5d0b994cd8f6a3ce5609dab1913",
  "src/utils/requestVisibility.ts": "a90d673e7cbb9037bb92c42ca3d69a4ce0035af6445b70f41ad2db54a6c7d874",
  "tests/request-grid.test.cjs": "168693ae5545a0cfab70b412b2f5a24a8689eca46e28dc8eeb38426a59f3f3b0",
  "tests/request-discovery.test.cjs": "0ccc30ec76aebe9a81322f073f3d7a425f6bc0479e6eeccfcebe65b9626fadf9",
  "tests/profile-visibility.test.cjs": "1471bfc83e4bf90281e7aa151c9884504af9f87dccd8f5fa6d9ae66c86c07727",
  "tests/request-search.test.cjs": "8476ffd7bd52f1b543429ad754c5a0df7812077648483a3f0c2ad6c17c17a9c1"
};
const sha256 = (file) => createHash("sha256").update(readFileSync(file)).digest("hex");
if (process.versions.node.split(".")[0] !== "22") throw new Error("Preview requires Node 22");
if (sha256(patch) !== expectedPatchHash) throw new Error("Preview patch checksum mismatch");
execFileSync("git", ["apply", "--check", patch], { cwd: root, stdio: "inherit" });
if (process.argv.includes("--check")) {
  console.log("Preview patch checksum and clean application check passed.");
  process.exit(0);
}
execFileSync("git", ["apply", patch], { cwd: root, stdio: "inherit" });
for (const [name, expected] of Object.entries(expectedFiles)) {
  if (sha256(resolve(root, name)) !== expected) throw new Error(`Preview source mismatch: ${name}`);
}
console.log(`Verified ${Object.keys(expectedFiles).length} patched files against the locally tested source.`);
mkdirSync(resolve(root, "netlify/preview-functions"), { recursive: true });
const env = { ...process.env, CIRCLE_NODE_TOTAL: "2" };
const tests = Object.keys(expectedFiles).filter((name) => name.startsWith("tests/") && name.endsWith(".test.cjs"));
execFileSync(process.execPath, ["--test", ...tests], { cwd: root, env, stdio: "inherit" });
execFileSync(process.execPath, [".yarn/releases/yarn-1.22.22.cjs", "build"], { cwd: root, env, stdio: "inherit" });
