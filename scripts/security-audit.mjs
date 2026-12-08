import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const checks = [];
async function source(path) { return readFile(new URL(path, import.meta.url), "utf8"); }
function finding(id, severity, title, detail, remediation) { checks.push({ id, severity, title, detail, remediation }); }

const api = await source("../src/services/api.ts");
const outline = await source("../src/services/outline.ts");
const rules = await source("../firestore.rules").catch(() => "");
const gitignore = await source("../.gitignore").catch(() => "");

if (/getOutlineClient\s*\(/.test(api) && /fetch\(baseUrl\s*\+\s*path/.test(outline)) {
  finding("VPN-001", "CRITICAL", "Outline Management API is called from the browser",
    "The frontend obtains an Outline API URL and uses fetch() against it. The management URL/token is therefore available to the browser session.",
    "Move every Outline operation to Cloud Functions or Cloud Run and keep the management URL/certificate settings in backend-only secrets.");
} else {
  finding("VPN-001", "PASS", "No known direct browser-to-Outline pattern found",
    "This static pattern check did not find the reviewed implementation. It is not proof that all exposure paths are removed.",
    "Review network requests, generated bundles, Firestore records, and backend authorization manually.");
}

if (/apiUrl/.test(api) && /listDocs\(["']servers["']\)/.test(api)) {
  finding("VPN-002", "HIGH", "Server API URL may be stored in client-readable Firestore",
    "The service reads server documents and contains apiUrl write/update logic. Admin Firestore access does not hide fields from authenticated admins.",
    "Remove the secret URL from browser-readable server documents and store it in backend-only Secret Manager configuration.");
}

if (!/function isAdmin\s*\(/.test(rules) || !/request\.auth\.uid/.test(rules)) {
  finding("VPN-003", "HIGH", "Firestore admin allowlist not detected",
    "The repository rules do not contain the expected authenticated UID allowlist pattern.",
    "Use restrictive Firestore rules and verify that the exact rules are published in Firebase Console.");
} else {
  finding("VPN-003", "REVIEW", "Firestore admin allowlist pattern found",
    "The repository includes an isAdmin() UID allowlist. This does not verify deployed rules or secure Outline credentials from the browser.",
    "Test with a non-admin authenticated account against the Firestore Emulator and the deployed Firebase project.");
}

if (!/^\s*\.env(?:\.\*)?\s*$/m.test(gitignore) || !/\.pem/.test(gitignore)) {
  finding("VPN-004", "MEDIUM", "Secret-file ignore patterns need review",
    "Expected .env and certificate ignore patterns were not both detected in .gitignore.",
    "Ignore local environment files and private certificate/key files; never store secrets in VITE_ variables.");
} else {
  finding("VPN-004", "PASS", "Common local secret files are ignored",
    "The current .gitignore includes environment and private certificate patterns. This does not remove secrets already committed.",
    "Review all Git history for any previously committed credentials.");
}

const sourceRoots = ["../src", "../public"];
const secretPatterns = [
  { id: "VPN-005", severity: "CRITICAL", title: "Possible Outline management URL literal", regex: /https:\/\/(?:\d{1,3}\.){3}\d{1,3}:\d+\/[A-Za-z0-9_-]{20,}/g },
  { id: "VPN-006", severity: "CRITICAL", title: "Private key material found in frontend source", regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g },
];
async function scanFiles(dir, files = []) {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  for (const entry of entries) {
    if (entry.name === "node_modules" || entry.name === ".git") continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) await scanFiles(fullPath, files);
    else if (/\.(?:ts|tsx|js|jsx|json|html|txt|pem|key)$/.test(entry.name)) files.push(fullPath);
  }
  return files;
}
for (const rootPath of sourceRoots) {
  const files = await scanFiles(new URL(rootPath, import.meta.url).pathname);
  for (const file of files) {
    const contents = await readFile(file, "utf8").catch(() => "");
    for (const pattern of secretPatterns) {
      pattern.regex.lastIndex = 0;
      if (pattern.regex.test(contents)) {
        finding(pattern.id, pattern.severity, pattern.title,
          `A matching high-risk literal was detected in ${path.relative(process.cwd(), file)}. The value is intentionally not printed.`,
          "Remove the secret from the repository and rotate/reissue it if it was exposed. Store credentials in backend-only Secret Manager storage.");
      }
    }
  }
}

console.log("\nVPN Admin static security review\n");
for (const item of checks) {
  console.log(`[${item.severity}] ${item.id} ${item.title}`);
  console.log(`  ${item.detail}`);
  console.log(`  Action: ${item.remediation}\n`);
}
const critical = checks.filter((x) => x.severity === "CRITICAL").length;
const high = checks.filter((x) => x.severity === "HIGH").length;
console.log(`Summary: ${critical} critical, ${high} high-priority finding(s).`);
console.log("This is static source analysis only. It does not test deployed Firebase rules, IAM, authentication settings, or the live Outline server.");
if (critical || high) process.exitCode = 1;
