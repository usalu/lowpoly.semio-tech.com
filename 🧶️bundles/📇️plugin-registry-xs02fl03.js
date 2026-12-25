const $defs$1 = { "PluginCatalogIdV1": { "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]*$" }, "PluginCatalogTextsV1": { "maxItems": 128 } };
const schema$2 = {
  $defs: $defs$1,
  "x-semio-admission": { "maxJsonBytes": 2097152, "maxEdges": 4096, "maxWork": 65536, "maxRows": 512, "maxDurationMs": 3e4, "schemes": ["http:", "https:"] }
};
const PLUGIN_CATALOG_POLICY_V1 = Object.freeze(schema$2["x-semio-admission"]);
const idPattern$1 = new RegExp(schema$2.$defs.PluginCatalogIdV1.pattern, "u");
const refused = (detail) => {
  throw new Error(`plugin-catalog-invalid: ${detail}`);
};
function admitPluginCatalogV1(input, control) {
  const policy = PLUGIN_CATALOG_POLICY_V1;
  for (const [value, maximum] of [[control.maxBytes, policy.maxJsonBytes], [control.maxRows, policy.maxRows], [control.maxEdges, policy.maxEdges], [control.maxWork, policy.maxWork]]) if (!Number.isSafeInteger(value) || value <= 0 || value > maximum) return refused("finite authority");
  if (typeof control.now !== "function" || typeof control.cancelled !== "function" || typeof control.progress !== "function" || !Number.isFinite(control.deadlineMs)) return refused("execution authority");
  const start = control.now();
  if (!Number.isFinite(start) || control.deadlineMs - start > policy.maxDurationMs) return refused("deadline authority");
  let work = 0, edges = 0, completed = 0;
  const check = (units = 1) => {
    if (control.cancelled()) return refused("cancelled");
    const now = control.now();
    if (!Number.isFinite(now) || now >= control.deadlineMs) return refused("deadline");
    work += units;
    if (work > control.maxWork) return refused("work credits");
  };
  const object = (value, keys, required = keys) => {
    check();
    if (!value || typeof value !== "object" || Array.isArray(value)) return refused("row shape");
    const row = value;
    const names2 = Object.keys(row);
    if (names2.length > keys.length || names2.some((key) => !keys.includes(key)) || required.some((key) => !Object.hasOwn(row, key))) return refused("row fields");
    return row;
  };
  const string = (value, identity = false, maximum = identity ? 256 : 2048) => {
    check();
    if (typeof value !== "string" || value.length === 0 || value.length > maximum * 2) return refused("string length");
    check(value.length);
    if ([...value].length > maximum || identity && !idPattern$1.test(value)) return refused("string fields");
    return value;
  };
  const list = (value, identity = false) => {
    check();
    if (!Array.isArray(value) || value.length > schema$2.$defs.PluginCatalogTextsV1.maxItems) return refused("edge count");
    edges += value.length;
    if (edges > control.maxEdges) return refused("edge credits");
    const result2 = value.map((item) => string(item, identity));
    if (new Set(result2).size !== result2.length) return refused("duplicate edge");
    return Object.freeze(result2);
  };
  check();
  const root = object(input, ["version", "targets", "hosts", "playgrounds"]);
  if (root.version !== 1) return refused("version");
  const groups = [root.targets, root.hosts, root.playgrounds];
  if (groups.some((group) => !Array.isArray(group) || group.length > control.maxRows)) return refused("row count");
  const total = groups.reduce((count, group) => count + group.length, 0);
  if (total > control.maxRows) return refused("row credits");
  const next = () => {
    check();
    control.progress({ completed: ++completed, total, work });
    check();
  };
  const identities = /* @__PURE__ */ new Set(), urls = /* @__PURE__ */ new Set();
  const targets = root.targets.map((value) => {
    const row = object(value, ["pluginId", "wasmOut", "moduleUrl", "role", "dependsOn", "contributes", "consumes", "activationEvents", "capabilities", "extends"], ["pluginId", "wasmOut", "moduleUrl", "role", "dependsOn", "contributes", "consumes", "activationEvents", "capabilities"]);
    const pluginId = string(row.pluginId, true), moduleUrl = string(row.moduleUrl, false, 4096);
    if (identities.has(pluginId)) return refused("duplicate plugin identity");
    let url;
    try {
      url = new URL(moduleUrl);
    } catch {
      return refused("module URL");
    }
    if (!policy.schemes.includes(url.protocol) || url.username || url.password || !url.hostname || url.pathname.endsWith("/") || url.href !== moduleUrl || urls.has(moduleUrl)) return refused("module URL authority");
    if (row.role !== "plugin" && row.role !== "extension") return refused("role");
    identities.add(pluginId);
    urls.add(moduleUrl);
    const dependsOn = list(row.dependsOn, true), parent = row.role === "extension" ? string(row.extends, true) : void 0;
    if (row.role === "plugin" && row.extends !== void 0 || parent !== void 0 && dependsOn[0] !== parent) return refused("extension parent identity");
    const target = Object.freeze({ pluginId, moduleUrl, wasmOut: string(row.wasmOut), role: row.role, dependsOn, capabilities: list(row.capabilities), ...parent === void 0 ? {} : { extends: parent }, contributes: list(row.contributes), consumes: list(row.consumes), activationEvents: list(row.activationEvents) });
    next();
    return target;
  });
  for (const row of targets) for (const dependency of row.dependsOn) {
    check();
    if (!identities.has(dependency)) return refused("missing dependency identity");
  }
  const hostIds = /* @__PURE__ */ new Set();
  const hosts = root.hosts.map((value) => {
    const row = object(value, ["pluginId", "landingAppId", "hostAppId"]), pluginId = string(row.pluginId, true);
    if (!identities.has(pluginId) || hostIds.has(pluginId)) return refused("host owner identity");
    hostIds.add(pluginId);
    const result2 = Object.freeze({ pluginId, landingAppId: string(row.landingAppId, true), hostAppId: string(row.hostAppId, true) });
    next();
    return result2;
  });
  const names = /* @__PURE__ */ new Set();
  const playgrounds = root.playgrounds.map((value) => {
    const row = object(value, ["variant", "pluginId", "guests", "aliases", "app"], ["variant", "pluginId", "aliases"]);
    const pluginId = string(row.pluginId, true), variant = string(row.variant, true), aliases = list(row.aliases);
    const guests = row.guests === void 0 ? void 0 : list(row.guests, true);
    if (!identities.has(pluginId) || guests?.some((guest) => !identities.has(guest))) return refused("playground owner identity");
    for (const name of [variant, ...aliases]) {
      check();
      if (names.has(name) || identities.has(name) && name !== pluginId) return refused("ambiguous playground identity");
      names.add(name);
    }
    const result2 = Object.freeze({ pluginId, variant, aliases, ...guests === void 0 ? {} : { guests }, ...row.app === void 0 ? {} : { app: string(row.app) } });
    next();
    return result2;
  });
  const result = Object.freeze({ version: 1, targets: Object.freeze(targets), hosts: Object.freeze(hosts), playgrounds: Object.freeze(playgrounds) });
  check();
  if (new TextEncoder().encode(JSON.stringify(result)).byteLength > control.maxBytes) return refused("byte credits");
  check();
  if (total === 0) {
    control.progress({ completed: 0, total: 0, work });
    check();
  }
  return result;
}
function pluginCatalogV1(rows) {
  const targets = new Map(rows.targets.map((row) => [row.pluginId, row]));
  const moduleUrl = (id, role) => {
    const row = targets.get(id);
    return row?.role === role ? row.moduleUrl : refused(`module ${id} is absent`);
  };
  return Object.freeze({ plugins: Object.freeze(rows.targets.filter((row) => row.role === "plugin")), extensions: Object.freeze(rows.targets.filter((row) => row.role === "extension")), hosts: rows.hosts, playgrounds: rows.playgrounds, moduleUrl: (id) => moduleUrl(id, "plugin"), extensionModuleUrl: (id) => moduleUrl(id, "extension") });
}
const $defs = { "DeploymentCatalogV1": { "properties": { "modules": { "items": { "properties": { "pluginId": { "type": "string", "pattern": "^[a-z0-9]+(?:-[a-z0-9]+)*$(?![\\s\\S])", "maxLength": 128 } } } } } }, "DeploymentModuleRoutesV1": { "properties": { "plugin": { "const": "/🔌️plugin-modules" }, "extension": { "const": "/🧩️extension-modules" } } }, "PluginModuleIdentityV1": { "maxLength": 256 }, "PluginModuleDigestV1": { "pattern": "^[0-9a-f]{64}$" }, "TrustedPluginModulePathV1": { "maxLength": 1024, "pattern": "^(?:(?!\\.{1,2}/)[^/\\\\\\u0000-\\u001f\\u007f?#%]+/){0,15}(?!\\.{1,2}$)[^/\\\\\\u0000-\\u001f\\u007f?#%]+$" }, "TrustedPluginModuleFileV1": { "required": ["path", "byteLength", "sha256", "blake3"], "properties": { "byteLength": { "maximum": 67108864 } } }, "TrustedPluginModuleBundleV1": { "required": ["schema", "pluginId", "packageId", "version", "sourceComponentSha256", "sourceDescriptorByteSha256", "moduleDirectory", "entry", "files"], "properties": { "schema": { "const": "semio.os.plugin-module/v1" }, "moduleDirectory": { "maxLength": 128, "pattern": "^(?!\\.{1,2}$)[^/\\\\\\u0000-\\u001f\\u007f?#%]+$" }, "files": { "minItems": 4, "maxItems": 256 } } }, "TrustedPluginModuleIndexEntryV1": { "required": ["pluginId", "packageId", "version", "componentSha256", "descriptorByteSha256", "receiptSha256", "dependencies", "dialectArtifactKinds", "extendsPluginId", "bundleSha256", "bundleByteLength", "entry"], "properties": { "dependencies": { "maxItems": 256 }, "dialectArtifactKinds": { "maxItems": 1024 }, "bundleByteLength": { "maximum": 65536 } } }, "TrustedPluginModuleIndexV1": { "required": ["schema", "generationId", "modules"], "properties": { "schema": { "const": "semio.os.plugin-module-index/v1" }, "modules": { "maxItems": 4096 } } } };
const schemaModule = {
  $defs
};
const plugin = "/🔌️plugin-modules";
const extension = "/🧩️extension-modules";
const moduleRoutes = {
  plugin,
  extension
};
const type = "string";
const pattern = "^(?![📁📂📄])(?:\\p{Extended_Pictographic}\\uFE0F(?:\\u200D\\p{Extended_Pictographic}\\uFE0F)*|[0-9#*]\\uFE0F\\u20E3)[a-z0-9]+(?:-[a-z0-9]+)*$";
const maxLength = 192;
const schema$1 = {
  type,
  pattern,
  maxLength
};
function installationDirectoryParserV1(contract) {
  if (!contract || contract.type !== "string" || false || !Number.isSafeInteger(contract.maxLength) || contract.maxLength < 1) throw new Error("Invalid installation directory schema snapshot");
  const pattern2 = new RegExp(contract.pattern, "u"), limit = contract.maxLength;
  return (value) => {
    if (typeof value !== "string" || value.length > limit * 2 || [...value].length > limit || value !== value.normalize("NFC") || !pattern2.test(value)) throw new Error("Installation directory requires one explicit non-generic emoji and a portable slug");
    return value;
  };
}
const admit = installationDirectoryParserV1(schema$1);
const segmenter = new Intl.Segmenter("und", { granularity: "grapheme" });
function parseInstallationDirectoryV1(value) {
  return admit(value);
}
function installationDirectoryEmoji(value) {
  return [...segmenter.segment(parseInstallationDirectoryV1(value))][0].segment.replaceAll("️", "");
}
const schema = schemaModule.$defs.DeploymentCatalogV1;
const idSpec = schema.properties.modules.items.properties.pluginId;
const idPattern = new RegExp(idSpec.pattern, "u");
function parseModuleRoutes(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Invalid module routes");
  const value = input, properties = schemaModule.$defs.DeploymentModuleRoutesV1.properties;
  if (Object.keys(value).sort().join(",") !== "extension,plugin" || value.plugin !== properties.plugin.const || value.extension !== properties.extension.const) throw new Error("Module routes must match their exact schema authority");
  return Object.freeze({ plugin: value.plugin, extension: value.extension });
}
const MODULE_ROUTES = parseModuleRoutes(moduleRoutes);
const MODULE_PLUGIN_ROUTE = MODULE_ROUTES.plugin;
const MODULE_EXTENSION_ROUTE = MODULE_ROUTES.extension;
function parseModuleDirectories(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Invalid module deployment catalog");
  const value = input;
  if (Object.keys(value).sort().join(",") !== "modules,version" || value.version !== 1 || !Array.isArray(value.modules) || value.modules.length > 256) throw new Error("Invalid module deployment catalog fields");
  const ids = /* @__PURE__ */ new Set(), emojis = /* @__PURE__ */ new Set();
  return Object.freeze(value.modules.map((entry) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry) || Object.keys(entry).sort().join(",") !== "directoryName,pluginId") throw new Error("Invalid module deployment row");
    if (typeof entry.pluginId !== "string" || entry.pluginId.length > idSpec.maxLength || !idPattern.test(entry.pluginId)) throw new Error("Invalid public module identity");
    const directoryName = parseInstallationDirectoryV1(entry.directoryName), emoji = installationDirectoryEmoji(directoryName);
    if (ids.has(entry.pluginId) || emojis.has(emoji)) throw new Error("Duplicate module identity or sibling emoji");
    ids.add(entry.pluginId);
    emojis.add(emoji);
    return Object.freeze({ pluginId: entry.pluginId, directoryName });
  }));
}
const MODULE_BRIDGE_FILE = "🌉️bridge.js";
const MODULE_VENDOR_DIRECTORY = "🪞️vendor";
function moduleDirectoryName(pluginId, inventory) {
  const matches = inventory.filter((entry) => entry.pluginId === pluginId);
  if (matches.length !== 1) throw new Error(`Expected one declared module directory for ${JSON.stringify(pluginId)}`);
  const row = matches[0];
  installationDirectoryEmoji(row.directoryName);
  return row.directoryName;
}
export {
  MODULE_PLUGIN_ROUTE as M,
  parseModuleDirectories as a,
  MODULE_BRIDGE_FILE as b,
  MODULE_EXTENSION_ROUTE as c,
  admitPluginCatalogV1 as d,
  pluginCatalogV1 as e,
  MODULE_VENDOR_DIRECTORY as f,
  moduleDirectoryName as m,
  parseInstallationDirectoryV1 as p,
  schemaModule as s
};
