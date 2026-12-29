const $defs$3 = { "PluginCatalogIdV1": { "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]*$" }, "PluginCatalogTextsV1": { "maxItems": 128 }, "PluginCatalogTargetV1": { "properties": { "tags": { "maxItems": 256, "items": { "maxLength": 256, "pattern": "^[a-z0-9]+(-[a-z0-9]+)*$" } } } } };
const schema$5 = {
  $defs: $defs$3,
  "x-semio-admission": { "maxJsonBytes": 2097152, "maxEdges": 4096, "maxWork": 65536, "maxRows": 512, "maxDurationMs": 3e4, "schemes": ["http:", "https:"] }
};
const PLUGIN_CATALOG_POLICY_V1 = Object.freeze(schema$5["x-semio-admission"]);
const idPattern$1 = new RegExp(schema$5.$defs.PluginCatalogIdV1.pattern, "u");
const tagContract = schema$5.$defs.PluginCatalogTargetV1.properties.tags;
const tagPattern = new RegExp(tagContract.items.pattern, "u");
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
  const object2 = (value, keys, required2 = keys) => {
    check();
    if (!value || typeof value !== "object" || Array.isArray(value)) return refused("row shape");
    const row = value;
    const names2 = Object.keys(row);
    if (names2.length > keys.length || names2.some((key) => !keys.includes(key)) || required2.some((key) => !Object.hasOwn(row, key))) return refused("row fields");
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
    if (!Array.isArray(value) || value.length > schema$5.$defs.PluginCatalogTextsV1.maxItems) return refused("edge count");
    edges += value.length;
    if (edges > control.maxEdges) return refused("edge credits");
    const result2 = value.map((item) => string(item, identity));
    if (new Set(result2).size !== result2.length) return refused("duplicate edge");
    return Object.freeze(result2);
  };
  check();
  const root = object2(input, ["version", "targets", "hosts", "playgrounds"]);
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
    const row = object2(value, ["pluginId", "wasmOut", "moduleUrl", "role", "dependsOn", "contributes", "consumes", "activationEvents", "capabilities", "extends", "tags"], ["pluginId", "wasmOut", "moduleUrl", "role", "dependsOn", "contributes", "consumes", "activationEvents", "capabilities"]);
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
    const tags2 = row.tags === void 0 ? void 0 : list(row.tags);
    if (tags2 && (tags2.length > tagContract.maxItems || tags2.some((tag) => tag.length > tagContract.items.maxLength || !tagPattern.test(tag)))) return refused("plugin tags");
    const target = Object.freeze({ pluginId, moduleUrl, wasmOut: string(row.wasmOut), role: row.role, dependsOn, capabilities: list(row.capabilities), ...parent === void 0 ? {} : { extends: parent }, contributes: list(row.contributes), consumes: list(row.consumes), activationEvents: list(row.activationEvents), ...tags2 === void 0 ? {} : { tags: tags2 } });
    next();
    return target;
  });
  for (const row of targets) for (const dependency of row.dependsOn) {
    check();
    if (!identities.has(dependency)) return refused("missing dependency identity");
  }
  const hostIds = /* @__PURE__ */ new Set();
  const hosts = root.hosts.map((value) => {
    const row = object2(value, ["pluginId", "landingAppId", "hostAppId"]), pluginId = string(row.pluginId, true);
    if (!identities.has(pluginId) || hostIds.has(pluginId)) return refused("host owner identity");
    hostIds.add(pluginId);
    const result2 = Object.freeze({ pluginId, landingAppId: string(row.landingAppId, true), hostAppId: string(row.hostAppId, true) });
    next();
    return result2;
  });
  const names = /* @__PURE__ */ new Set();
  const playgrounds = root.playgrounds.map((value) => {
    const row = object2(value, ["variant", "pluginId", "guests", "aliases", "app"], ["variant", "pluginId", "aliases"]);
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
  const moduleUrl = (id2, role) => {
    const row = targets.get(id2);
    return row?.role === role ? row.moduleUrl : refused(`module ${id2} is absent`);
  };
  return Object.freeze({ plugins: Object.freeze(rows.targets.filter((row) => row.role === "plugin")), extensions: Object.freeze(rows.targets.filter((row) => row.role === "extension")), hosts: rows.hosts, playgrounds: rows.playgrounds, moduleUrl: (id2) => moduleUrl(id2, "plugin"), extensionModuleUrl: (id2) => moduleUrl(id2, "extension") });
}
const definitions = { "DirectTileTemplateV1": { "maxLength": 4096, "pattern": "^https://(?=[^\\s]*\\{z\\})(?=[^\\s]*\\{x\\})(?=[^\\s]*\\{y\\})[^\\s]+$" }, "TileProxyTransportLimitsV1": { "default": { "tileBytes": 2097152, "templateBytes": 262144, "requestMs": 3e4, "templateTtlMs": 6048e5, "zoomCeiling": 30, "missTtlMs": 6e4, "errorTtlMs": 5e3, "negativeEntries": 4096, "retryAfterMs": 3e5, "upstreamConcurrency": 6, "upstreamQueue": 1024 } } };
const schema$4 = {
  definitions
};
const TILE_PROXY_TRANSPORT_LIMITS_V1 = Object.freeze({ ...schema$4.definitions.TileProxyTransportLimitsV1.default });
const directTileTemplate = new RegExp(schema$4.definitions.DirectTileTemplateV1.pattern, "u");
function isDirectTileTemplateV1(value) {
  return typeof value === "string" && value.length <= schema$4.definitions.DirectTileTemplateV1.maxLength && directTileTemplate.test(value);
}
function readPublishedPageOrigins() {
  let raw;
  try {
    raw = void 0;
  } catch {
    return {};
  }
  if (!raw) return {};
  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("SEMIO_PLAY_PAGE_ORIGINS must be a route map");
  return Object.freeze(parsed);
}
function readDirectRoutes() {
  let raw;
  try {
    raw = void 0;
  } catch {
    return {};
  }
  if (!raw) return {};
  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("SEMIO_DIRECT_ROUTES must be a route map");
  return Object.freeze(parsed);
}
function directRouteTile(path, routes2 = readDirectRoutes(), base = readRuntimeBasePath()) {
  const local = base !== "/" && path.startsWith(base) ? path.slice(base.length - 1) : path;
  for (const [route, row] of Object.entries(routes2)) {
    if (!local.startsWith(`${route}/`)) continue;
    const tile = /^\/(\{z\}|\d+)\/(\{x\}|\d+)\/(\{y\}|\d+)\.\w+(?:[?#].*)?$/u.exec(local.slice(route.length));
    if (tile) return { ...row, z: tile[1], x: tile[2], y: tile[3] };
  }
  return void 0;
}
const tileUrl = (template, { z, x, y }) => template.replace("{z}", z).replace("{x}", x).replace("{y}", y);
function directRouteUrl(path, routes2 = readDirectRoutes(), base = readRuntimeBasePath()) {
  const tile = directRouteTile(path, routes2, base);
  return tile && isDirectTileTemplateV1(tile.upstream) && !(Number(tile.z) > tile.maxZoom) ? tileUrl(tile.upstream, tile) : void 0;
}
async function readTileTemplate(fetcher, endpoint, cache) {
  const response = await fetcher(endpoint, { cache, credentials: "omit", signal: AbortSignal.timeout(TILE_PROXY_TRANSPORT_LIMITS_V1.requestMs) });
  if (!response.ok || !response.body) {
    await response.body?.cancel();
    throw new Error(`TileJSON failed: ${response.status}`);
  }
  const reader = response.body.getReader(), decoder = new TextDecoder();
  let text2 = "", length = 0;
  for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
    length += chunk.value.byteLength;
    if (length > TILE_PROXY_TRANSPORT_LIMITS_V1.templateBytes) {
      await reader.cancel();
      throw new Error("TileJSON exceeds its byte budget");
    }
    text2 += decoder.decode(chunk.value, { stream: true });
  }
  const template = JSON.parse(text2 + decoder.decode()).tiles?.[0];
  if (!isDirectTileTemplateV1(template)) throw new Error("TileJSON names no https {z}/{x}/{y} template");
  return template;
}
function untilAborted(promise, signal) {
  if (!signal) return promise;
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const abort = () => reject(signal.reason);
    signal.addEventListener("abort", abort, { once: true });
    void promise.then(resolve, reject).finally(() => signal.removeEventListener("abort", abort));
  });
}
function createDirectTileFetch(fetcher, now = Date.now) {
  const templates = /* @__PURE__ */ new Map();
  const templateOf = (endpoint, expired) => {
    let state = templates.get(endpoint);
    if (!state) templates.set(endpoint, state = { askedAt: 0, heldUntil: 0 });
    const held = state;
    if (held.template !== expired && held.template !== void 0) return Promise.resolve(held.template);
    if (held.pending) return held.pending;
    if (now() < held.heldUntil || expired !== void 0 && now() - held.askedAt < TILE_PROXY_TRANSPORT_LIMITS_V1.missTtlMs) return Promise.resolve(held.template);
    held.askedAt = now();
    held.pending = readTileTemplate(fetcher, endpoint, expired === void 0 ? "default" : "no-cache").then(
      (template) => held.template = template,
      () => {
        held.heldUntil = now() + TILE_PROXY_TRANSPORT_LIMITS_V1.errorTtlMs;
        return held.template;
      }
    ).finally(() => held.pending = void 0);
    return held.pending;
  };
  return async (tile, { method, signal, cache }) => {
    if (Number(tile.z) > tile.maxZoom) return new Response(null, { status: 404 });
    const init = { method, signal, cache, credentials: "omit" };
    if (isDirectTileTemplateV1(tile.upstream)) return fetcher(tileUrl(tile.upstream, tile), init);
    const template = await untilAborted(templateOf(tile.upstream), signal);
    if (template === void 0) return new Response(null, { status: 503 });
    const response = await fetcher(tileUrl(template, tile), init);
    if (response.status !== 404 && response.status !== 410) return response;
    const next = await untilAborted(templateOf(tile.upstream, template), signal);
    if (next === void 0 || next === template) return response;
    await response.body?.cancel();
    return fetcher(tileUrl(next, tile), init);
  };
}
function runtimeBasePath(documentBaseUri, moduleUrl, production = false) {
  let source;
  try {
    source = documentBaseUri !== void 0 ? new URL(".", documentBaseUri) : production && moduleUrl !== void 0 ? new URL("../", moduleUrl) : void 0;
  } catch {
    return "/";
  }
  if (source === void 0 || source.protocol !== "http:" && source.protocol !== "https:") return "/";
  try {
    return decodeURI(source.pathname);
  } catch {
    return source.pathname;
  }
}
let lastBaseUri, lastBasePath = "/";
const RUNTIME_BASE_META = "semio-runtime-base";
const RUNTIME_ASSET_ROUTES_META = "semio-runtime-assets";
function readRuntimeBasePath() {
  const page = globalThis.document;
  const stated = page?.querySelector?.(`meta[name="${RUNTIME_BASE_META}"]`)?.getAttribute("content");
  if (stated) return runtimeBasePath(new URL(stated, page.baseURI).href);
  const baseUri = page?.baseURI;
  if (baseUri !== void 0) {
    if (baseUri !== lastBaseUri) {
      lastBasePath = runtimeBasePath(baseUri);
      lastBaseUri = baseUri;
    }
    return lastBasePath;
  }
  let production = false;
  try {
    production = true;
  } catch {
    production = false;
  }
  return runtimeBasePath(void 0, import.meta.url, production);
}
function belowRuntimeBase(path, pathname, base) {
  const prefix = base.slice(0, -1);
  return base === "/" || pathname === prefix || pathname.startsWith(base) ? path : `${prefix}${path}`;
}
function publishedPageUrl(path, origins = readPublishedPageOrigins(), base = readRuntimeBasePath(), routes2 = readDirectRoutes()) {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  if (directRouteTile(path, routes2, base)) return directRouteUrl(path, routes2, base) ?? path;
  const encoded = path.split(/[?#]/, 1)[0];
  if (/%(?:2f|5c)/iu.test(encoded)) return path;
  let pathname;
  try {
    pathname = decodeURIComponent(encoded);
  } catch {
    return path;
  }
  const key = Object.keys(origins).sort((a, b) => b.length - a.length).find((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  const origin = key === void 0 ? void 0 : origins[key];
  return origin === void 0 ? belowRuntimeBase(path, pathname, base) : `${origin.replace(/\/$/, "")}${path}`;
}
function samePagePath(url, pageOrigin) {
  if (!/^[a-z][a-z0-9+.-]*:/i.test(url)) return url;
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return void 0;
  }
  return parsed.origin === pageOrigin ? `${parsed.pathname}${parsed.search}${parsed.hash}` : void 0;
}
function relocatePublishedRequestUrl(url, pageOrigin, origins = readPublishedPageOrigins(), base = readRuntimeBasePath(), routes2 = readDirectRoutes()) {
  const path = samePagePath(url, pageOrigin);
  if (path === void 0) return url;
  const next = publishedPageUrl(path, origins, base, routes2);
  return next === path ? url : next;
}
const publishedFetchInstalled = /* @__PURE__ */ Symbol.for("semio.publishedPageFetch");
function installPublishedPageFetch() {
  const origins = readPublishedPageOrigins();
  const scope2 = globalThis;
  const routes2 = readDirectRoutes();
  if (Object.keys(origins).length === 0 && Object.keys(routes2).length === 0 && readRuntimeBasePath() === "/" || typeof scope2.fetch !== "function" || typeof scope2.location?.origin !== "string") return;
  const holder = scope2;
  if (holder[publishedFetchInstalled]) return;
  holder[publishedFetchInstalled] = true;
  const native = scope2.fetch.bind(scope2);
  const pageOrigin = scope2.location.origin;
  const directTiles = createDirectTileFetch(native);
  const stated = scope2.document?.querySelector?.(`meta[name="${RUNTIME_ASSET_ROUTES_META}"]`)?.getAttribute("content");
  let assetRoutes;
  if (stated != null) {
    try {
      const value = JSON.parse(stated);
      assetRoutes = Array.isArray(value) ? value.filter((route) => typeof route === "string" && route.startsWith("/") && !route.startsWith("//")) : [];
    } catch {
      assetRoutes = [];
    }
  }
  scope2.fetch = ((input, init) => {
    const request2 = typeof Request !== "undefined" && input instanceof Request ? input : void 0;
    const method = (init?.method ?? request2?.method ?? "GET").toUpperCase();
    if (method !== "GET" && method !== "HEAD") return native(input, init);
    const path = samePagePath(request2?.url ?? String(input), pageOrigin);
    const base = readRuntimeBasePath();
    const tile = path === void 0 ? void 0 : directRouteTile(path, routes2, base);
    if (tile) return directTiles(tile, { method, signal: init?.signal ?? request2?.signal, cache: init?.cache ?? request2?.cache });
    let pathname = assetRoutes && path ? path.split(/[?#]/u, 1)[0] : "";
    if (pathname.includes("%")) try {
      pathname = decodeURI(pathname);
    } catch {
    }
    const assetBase = assetRoutes === void 0 || assetRoutes.some((route) => route.endsWith("/") ? pathname.startsWith(route) : pathname === route) ? base : "/";
    if (request2) {
      const next2 = relocatePublishedRequestUrl(request2.url, pageOrigin, origins, assetBase, routes2);
      return next2 === request2.url ? native(request2, init) : native(new Request(new URL(next2, request2.url), request2), init);
    }
    const raw = typeof input === "string" ? input : input instanceof URL ? input.href : "";
    const next = raw ? relocatePublishedRequestUrl(raw, pageOrigin, origins, assetBase, routes2) : "";
    return native(next || input, init);
  });
}
installPublishedPageFetch();
const $defs$2 = { "DeploymentCatalogV1": { "properties": { "modules": { "items": { "properties": { "pluginId": { "type": "string", "pattern": "^[a-z0-9]+(?:-[a-z0-9]+)*$(?![\\s\\S])", "maxLength": 128 } } } } } }, "DeploymentModuleRoutesV1": { "properties": { "plugin": { "const": "/🔌️plugin-modules" }, "extension": { "const": "/🧩️extension-modules" } } }, "PluginModuleIdentityV1": { "maxLength": 256 }, "PluginModuleDigestV1": { "pattern": "^[0-9a-f]{64}$" }, "TrustedPluginModulePathV1": { "maxLength": 1024, "pattern": "^(?:(?!\\.{1,2}/)[^/\\\\\\u0000-\\u001f\\u007f?#%]+/){0,15}(?!\\.{1,2}$)[^/\\\\\\u0000-\\u001f\\u007f?#%]+$" }, "TrustedPluginModuleFileV1": { "required": ["path", "byteLength", "sha256", "blake3"], "properties": { "byteLength": { "maximum": 67108864 } } }, "TrustedPluginModuleBundleV1": { "required": ["schema", "pluginId", "packageId", "version", "sourceComponentSha256", "sourceDescriptorByteSha256", "moduleDirectory", "entry", "files"], "properties": { "schema": { "const": "semio.os.plugin-module/v1" }, "moduleDirectory": { "maxLength": 128, "pattern": "^(?!\\.{1,2}$)[^/\\\\\\u0000-\\u001f\\u007f?#%]+$" }, "files": { "minItems": 4, "maxItems": 256 } } }, "TrustedPluginModuleIndexEntryV1": { "required": ["pluginId", "packageId", "version", "componentSha256", "descriptorByteSha256", "receiptSha256", "dependencies", "dialectArtifactKinds", "extendsPluginId", "bundleSha256", "bundleByteLength", "entry"], "properties": { "dependencies": { "maxItems": 256, "items": { "required": ["pluginId", "version"], "properties": { "version": { "description": "The exact version pin from the admitted package descriptor.", "type": "string", "maxLength": 63, "pattern": "^=(?:0|[1-9][0-9]{0,19})(?:\\.(?:0|[1-9][0-9]{0,19})){2}(?![\\s\\S])" } } } }, "dialectArtifactKinds": { "maxItems": 1024 }, "bundleByteLength": { "maximum": 65536 } } }, "TrustedPluginModuleIndexV1": { "required": ["schema", "generationId", "modules"], "properties": { "schema": { "const": "semio.os.plugin-module-index/v1" }, "modules": { "maxItems": 4096 } } } };
const schemaModule = {
  $defs: $defs$2
};
const plugin = "/🔌️plugin-modules";
const extension = "/🧩️extension-modules";
const routes = {
  plugin,
  extension
};
const type$1 = "string";
const pattern = "^(?![📁📂📄])(?:\\p{Extended_Pictographic}\\uFE0F(?:\\u200D\\p{Extended_Pictographic}\\uFE0F)*|[0-9#*]\\uFE0F\\u20E3)[a-z0-9]+(?:-[a-z0-9]+)*$";
const maxLength = 192;
const schema$3 = {
  type: type$1,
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
const admit = installationDirectoryParserV1(schema$3);
const segmenter = new Intl.Segmenter("und", { granularity: "grapheme" });
function parseInstallationDirectoryV1(value) {
  return admit(value);
}
function installationDirectoryEmoji(value) {
  return [...segmenter.segment(parseInstallationDirectoryV1(value))][0].segment.replaceAll("️", "");
}
const schema$2 = schemaModule.$defs.DeploymentCatalogV1;
const idSpec = schema$2.properties.modules.items.properties.pluginId;
const idPattern = new RegExp(idSpec.pattern, "u");
function parseModuleRoutes(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Invalid module routes");
  const value = input, properties2 = schemaModule.$defs.DeploymentModuleRoutesV1.properties;
  if (Object.keys(value).sort().join(",") !== "extension,plugin" || value.plugin !== properties2.plugin.const || value.extension !== properties2.extension.const) throw new Error("Module routes must match their exact schema authority");
  return Object.freeze({ plugin: value.plugin, extension: value.extension });
}
const MODULE_ROUTES = parseModuleRoutes(routes);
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
const scriptRel = "modulepreload";
const assetsURL = function(dep) {
  return "/" + dep;
};
const seen = {};
const __vitePreload = function preload(baseModule, deps, importerUrl) {
  let promise = Promise.resolve();
  if (deps && deps.length > 0) {
    let allSettled = function(promises$2) {
      return Promise.all(promises$2.map((p) => Promise.resolve(p).then((value$1) => ({
        status: "fulfilled",
        value: value$1
      }), (reason) => ({
        status: "rejected",
        reason
      }))));
    };
    document.getElementsByTagName("link");
    const cspNonceMeta = document.querySelector("meta[property=csp-nonce]"), cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
    promise = allSettled(deps.map((dep) => {
      dep = assetsURL(dep);
      if (dep in seen)
        return;
      seen[dep] = true;
      const isCss = dep.endsWith(".css"), cssSelector = isCss ? '[rel="stylesheet"]' : "";
      if (document.querySelector(`link[href="${dep}"]${cssSelector}`))
        return;
      const link = document.createElement("link");
      link.rel = isCss ? "stylesheet" : scriptRel;
      if (!isCss)
        link.as = "script";
      link.crossOrigin = "";
      link.href = dep;
      if (cspNonce)
        link.setAttribute("nonce", cspNonce);
      document.head.appendChild(link);
      if (isCss)
        return new Promise((res, rej) => {
          link.addEventListener("load", res);
          link.addEventListener("error", () => rej(Error(`Unable to preload CSS for ${dep}`)));
        });
    }));
  }
  function handlePreloadError(err$2) {
    const e$1 = new Event("vite:preloadError", { cancelable: true });
    e$1.payload = err$2;
    window.dispatchEvent(e$1);
    if (!e$1.defaultPrevented)
      throw err$2;
  }
  return promise.then((res) => {
    for (const item of res || []) {
      if (item.status !== "rejected")
        continue;
      handlePreloadError(item.reason);
    }
    return baseModule().catch(handlePreloadError);
  });
};
function record$3(value, keys) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) throw new Error("Artifact reference value must be an object");
  const row = value;
  if (Object.keys(row).length !== keys.length || keys.some((key) => !Object.hasOwn(row, key))) throw new Error("Artifact reference fields do not match");
  return row;
}
function parseArtifactDialect(value) {
  const row = record$3(value, ["artifactKind", "standard", "subset"]);
  if (typeof row.artifactKind !== "string" || typeof row.standard !== "string" || typeof row.subset !== "string") throw new Error("artifact dialect components must be strings");
  return { artifactKind: row.artifactKind, standard: row.standard, subset: row.subset };
}
function parseArtifactRef(value) {
  const row = record$3(value, ["artifactId", "dialect"]);
  if (typeof row.artifactId !== "string") throw new Error("artifact identifier must be a string");
  return { artifactId: row.artifactId, dialect: parseArtifactDialect(row.dialect) };
}
const IV0 = 1779033703;
const IV1 = 3144134277;
const IV2 = 1013904242;
const IV3 = 2773480762;
const BLAKE3_IV = new Uint32Array([IV0, IV1, IV2, IV3, 1359893119, 2600822924, 528734635, 1541459225]);
const BLAKE3_CHUNK_START = 1;
const BLAKE3_CHUNK_END = 2;
const BLAKE3_PARENT = 4;
const BLAKE3_ROOT = 8;
const BLAKE3_CHUNK_LEN = 1024;
const BLAKE3_BLOCK_LEN = 64;
const BLAKE3_OUT_LEN = 32;
const BLAKE3_MAX_DEPTH = 54;
const BLAKE3_SCHEDULE = (() => {
  const permutation = [2, 6, 3, 10, 7, 0, 4, 13, 1, 11, 12, 5, 9, 14, 15, 8];
  const schedule = new Uint8Array(7 * 16);
  let order2 = Array.from({ length: 16 }, (_, index) => index);
  for (let round = 0; round < 7; round++) {
    schedule.set(order2, round * 16);
    order2 = permutation.map((index) => order2[index]);
  }
  return schedule;
})();
const LITTLE_ENDIAN = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;
function blake3Compress(cv, co, m, mo, counter, blockLen, flags, out, oo, full) {
  const c0 = cv[co], c1 = cv[co + 1], c2 = cv[co + 2], c3 = cv[co + 3], c4 = cv[co + 4], c5 = cv[co + 5], c6 = cv[co + 6], c7 = cv[co + 7];
  let s0 = c0, s1 = c1, s2 = c2, s3 = c3, s4 = c4, s5 = c5, s6 = c6, s7 = c7;
  let s8 = IV0, s9 = IV1, s10 = IV2, s11 = IV3;
  let s12 = counter | 0, s13 = Math.floor(counter / 4294967296) | 0, s14 = blockLen, s15 = flags;
  const S = BLAKE3_SCHEDULE;
  for (let r = 0; r < 112; r += 16) {
    s0 = s0 + s4 + m[mo + S[r]] | 0;
    s12 ^= s0;
    s12 = s12 >>> 16 | s12 << 16;
    s8 = s8 + s12 | 0;
    s4 ^= s8;
    s4 = s4 >>> 12 | s4 << 20;
    s0 = s0 + s4 + m[mo + S[r + 1]] | 0;
    s12 ^= s0;
    s12 = s12 >>> 8 | s12 << 24;
    s8 = s8 + s12 | 0;
    s4 ^= s8;
    s4 = s4 >>> 7 | s4 << 25;
    s1 = s1 + s5 + m[mo + S[r + 2]] | 0;
    s13 ^= s1;
    s13 = s13 >>> 16 | s13 << 16;
    s9 = s9 + s13 | 0;
    s5 ^= s9;
    s5 = s5 >>> 12 | s5 << 20;
    s1 = s1 + s5 + m[mo + S[r + 3]] | 0;
    s13 ^= s1;
    s13 = s13 >>> 8 | s13 << 24;
    s9 = s9 + s13 | 0;
    s5 ^= s9;
    s5 = s5 >>> 7 | s5 << 25;
    s2 = s2 + s6 + m[mo + S[r + 4]] | 0;
    s14 ^= s2;
    s14 = s14 >>> 16 | s14 << 16;
    s10 = s10 + s14 | 0;
    s6 ^= s10;
    s6 = s6 >>> 12 | s6 << 20;
    s2 = s2 + s6 + m[mo + S[r + 5]] | 0;
    s14 ^= s2;
    s14 = s14 >>> 8 | s14 << 24;
    s10 = s10 + s14 | 0;
    s6 ^= s10;
    s6 = s6 >>> 7 | s6 << 25;
    s3 = s3 + s7 + m[mo + S[r + 6]] | 0;
    s15 ^= s3;
    s15 = s15 >>> 16 | s15 << 16;
    s11 = s11 + s15 | 0;
    s7 ^= s11;
    s7 = s7 >>> 12 | s7 << 20;
    s3 = s3 + s7 + m[mo + S[r + 7]] | 0;
    s15 ^= s3;
    s15 = s15 >>> 8 | s15 << 24;
    s11 = s11 + s15 | 0;
    s7 ^= s11;
    s7 = s7 >>> 7 | s7 << 25;
    s0 = s0 + s5 + m[mo + S[r + 8]] | 0;
    s15 ^= s0;
    s15 = s15 >>> 16 | s15 << 16;
    s10 = s10 + s15 | 0;
    s5 ^= s10;
    s5 = s5 >>> 12 | s5 << 20;
    s0 = s0 + s5 + m[mo + S[r + 9]] | 0;
    s15 ^= s0;
    s15 = s15 >>> 8 | s15 << 24;
    s10 = s10 + s15 | 0;
    s5 ^= s10;
    s5 = s5 >>> 7 | s5 << 25;
    s1 = s1 + s6 + m[mo + S[r + 10]] | 0;
    s12 ^= s1;
    s12 = s12 >>> 16 | s12 << 16;
    s11 = s11 + s12 | 0;
    s6 ^= s11;
    s6 = s6 >>> 12 | s6 << 20;
    s1 = s1 + s6 + m[mo + S[r + 11]] | 0;
    s12 ^= s1;
    s12 = s12 >>> 8 | s12 << 24;
    s11 = s11 + s12 | 0;
    s6 ^= s11;
    s6 = s6 >>> 7 | s6 << 25;
    s2 = s2 + s7 + m[mo + S[r + 12]] | 0;
    s13 ^= s2;
    s13 = s13 >>> 16 | s13 << 16;
    s8 = s8 + s13 | 0;
    s7 ^= s8;
    s7 = s7 >>> 12 | s7 << 20;
    s2 = s2 + s7 + m[mo + S[r + 13]] | 0;
    s13 ^= s2;
    s13 = s13 >>> 8 | s13 << 24;
    s8 = s8 + s13 | 0;
    s7 ^= s8;
    s7 = s7 >>> 7 | s7 << 25;
    s3 = s3 + s4 + m[mo + S[r + 14]] | 0;
    s14 ^= s3;
    s14 = s14 >>> 16 | s14 << 16;
    s9 = s9 + s14 | 0;
    s4 ^= s9;
    s4 = s4 >>> 12 | s4 << 20;
    s3 = s3 + s4 + m[mo + S[r + 15]] | 0;
    s14 ^= s3;
    s14 = s14 >>> 8 | s14 << 24;
    s9 = s9 + s14 | 0;
    s4 ^= s9;
    s4 = s4 >>> 7 | s4 << 25;
  }
  out[oo] = s0 ^ s8;
  out[oo + 1] = s1 ^ s9;
  out[oo + 2] = s2 ^ s10;
  out[oo + 3] = s3 ^ s11;
  out[oo + 4] = s4 ^ s12;
  out[oo + 5] = s5 ^ s13;
  out[oo + 6] = s6 ^ s14;
  out[oo + 7] = s7 ^ s15;
  if (!full) return;
  out[oo + 8] = s8 ^ c0;
  out[oo + 9] = s9 ^ c1;
  out[oo + 10] = s10 ^ c2;
  out[oo + 11] = s11 ^ c3;
  out[oo + 12] = s12 ^ c4;
  out[oo + 13] = s13 ^ c5;
  out[oo + 14] = s14 ^ c6;
  out[oo + 15] = s15 ^ c7;
}
class Blake3Hasher {
  cv = BLAKE3_IV.slice();
  chunkCounter = 0;
  blocksCompressed = 0;
  block = new Uint8Array(BLAKE3_BLOCK_LEN);
  blockWords = new Uint32Array(this.block.buffer);
  blockLen = 0;
  stack = new Uint32Array(BLAKE3_MAX_DEPTH * 8);
  stackLen = 0;
  aligned = new Uint32Array(BLAKE3_CHUNK_LEN / 4);
  parent = new Uint32Array(16);
  startFlag() {
    return this.blocksCompressed === 0 ? BLAKE3_CHUNK_START : 0;
  }
  loadBlockWords() {
    if (!LITTLE_ENDIAN) {
      const bytes = this.block;
      for (let i = 0; i < 16; i++) this.blockWords[i] = bytes[i * 4] | bytes[i * 4 + 1] << 8 | bytes[i * 4 + 2] << 16 | bytes[i * 4 + 3] << 24;
    }
    return this.blockWords;
  }
  pushChunk() {
    let totalChunks = this.chunkCounter + 1;
    const stack = this.stack;
    const parent = this.parent;
    const cv = this.cv;
    while ((totalChunks & 1) === 0) {
      this.stackLen--;
      parent.set(stack.subarray(this.stackLen * 8, this.stackLen * 8 + 8), 0);
      parent.set(cv, 8);
      blake3Compress(BLAKE3_IV, 0, parent, 0, 0, BLAKE3_BLOCK_LEN, BLAKE3_PARENT, cv, 0, false);
      totalChunks = Math.floor(totalChunks / 2);
    }
    stack.set(cv, this.stackLen * 8);
    this.stackLen++;
    cv.set(BLAKE3_IV);
    this.chunkCounter++;
    this.blocksCompressed = 0;
  }
  update(input) {
    let offset2 = 0;
    const length = input.length;
    const aligned = LITTLE_ENDIAN && (input.byteOffset & 3) === 0 ? new Uint32Array(input.buffer, input.byteOffset, length >>> 2) : null;
    while (offset2 < length) {
      if (this.blockLen === BLAKE3_BLOCK_LEN) {
        const flags = this.startFlag() | (this.blocksCompressed === 15 ? BLAKE3_CHUNK_END : 0);
        blake3Compress(this.cv, 0, this.loadBlockWords(), 0, this.chunkCounter, BLAKE3_BLOCK_LEN, flags, this.cv, 0, false);
        this.blockLen = 0;
        if (++this.blocksCompressed === 16) this.pushChunk();
      }
      if (this.blockLen === 0 && this.blocksCompressed < 15) {
        const direct = Math.min(15 - this.blocksCompressed, Math.floor((length - offset2 - 1) / BLAKE3_BLOCK_LEN));
        if (direct > 0) {
          let words;
          let wordOffset;
          if (aligned !== null && (offset2 & 3) === 0) {
            words = aligned;
            wordOffset = offset2 >>> 2;
          } else {
            const bytes = direct * BLAKE3_BLOCK_LEN;
            const view2 = new Uint8Array(this.aligned.buffer, 0, bytes);
            view2.set(input.subarray(offset2, offset2 + bytes));
            if (!LITTLE_ENDIAN) for (let i = 0; i < bytes >>> 2; i++) this.aligned[i] = view2[i * 4] | view2[i * 4 + 1] << 8 | view2[i * 4 + 2] << 16 | view2[i * 4 + 3] << 24;
            words = this.aligned;
            wordOffset = 0;
          }
          for (let block = 0; block < direct; block++) {
            blake3Compress(this.cv, 0, words, wordOffset + block * 16, this.chunkCounter, BLAKE3_BLOCK_LEN, this.startFlag(), this.cv, 0, false);
            this.blocksCompressed++;
          }
          offset2 += direct * BLAKE3_BLOCK_LEN;
          continue;
        }
      }
      const take = Math.min(BLAKE3_BLOCK_LEN - this.blockLen, length - offset2);
      this.block.set(input.subarray(offset2, offset2 + take), this.blockLen);
      this.blockLen += take;
      offset2 += take;
    }
  }
  digest(outLen = BLAKE3_OUT_LEN) {
    this.block.fill(0, this.blockLen);
    const words = new Uint32Array(this.loadBlockWords());
    let inputCv = this.cv.slice();
    let counter = this.chunkCounter;
    let blockLen = this.blockLen;
    let flags = this.startFlag() | BLAKE3_CHUNK_END;
    const chaining = new Uint32Array(8);
    for (let index = this.stackLen - 1; index >= 0; index--) {
      blake3Compress(inputCv, 0, words, 0, counter, blockLen, flags, chaining, 0, false);
      words.set(this.stack.subarray(index * 8, index * 8 + 8), 0);
      words.set(chaining, 8);
      inputCv = BLAKE3_IV.slice();
      counter = 0;
      blockLen = BLAKE3_BLOCK_LEN;
      flags = BLAKE3_PARENT;
    }
    const out = new Uint8Array(outLen);
    const output = new Uint32Array(16);
    for (let outputBlock = 0, written = 0; written < outLen; outputBlock++) {
      blake3Compress(inputCv, 0, words, 0, outputBlock, blockLen, flags | BLAKE3_ROOT, output, 0, true);
      for (let i = 0; i < 16 && written < outLen; i++) for (let shift = 0; shift < 32 && written < outLen; shift += 8) out[written++] = output[i] >>> shift & 255;
    }
    return out;
  }
}
function blake3Hex(bytes) {
  const hasher = new Blake3Hasher();
  hasher.update(bytes);
  return Array.from(hasher.digest(), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
const allocationKeys = ["primary", "admission", "forwardedAdmission", "scopedAdmission", "forwardedQuote", "scopedQuote", "forwardedPost", "scopedPost", "forwardedCancel", "scopedCancel", "receipt", "extent"];
function allocationPrimary(value) {
  return value.primary ?? (value.type === "encode" ? value.forwardedQuote ?? value.scopedQuote ?? value.extentRefusal ?? value.forwardedRefusal ?? value.scopedRefusal : value.quoteRefusal ?? value.extentRefusal ?? value.settlementRefusal) ?? void 0;
}
function retirementPrimary(value) {
  let node = value, fallback;
  while (node !== void 0) {
    if (node.primary !== void 0) return node.primary;
    fallback = node.receiptRefusal ?? node.workRefusal ?? node.allocationRefusal ?? fallback;
    node = node.child;
  }
  return fallback;
}
function receivingPrimary(value) {
  const direct = value.primary ?? value.quoteRefusal ?? value.allocationRefusal ?? value.workRefusal ?? value.workOverrun;
  if (direct !== void 0) return direct;
  if (value.allocationFailure !== void 0) for (const key of allocationKeys) {
    const error2 = value.allocationFailure[key];
    if (error2 !== null) return error2;
  }
  return (value.nativeAllocation === void 0 ? void 0 : allocationPrimary(value.nativeAllocation)) ?? value.receiptRefusal ?? value.receiptCompletion ?? (value.retirementFailure === void 0 ? void 0 : retirementPrimary(value.retirementFailure));
}
function causePrimary(cause2) {
  switch (cause2.type) {
    case "value":
      return cause2.value;
    case "receiving":
      return receivingPrimary(cause2.value);
    case "retirement":
      return retirementPrimary(cause2.value);
    case "valueEffect":
      return cause2.child ?? cause2.producerRefusal ?? cause2.workRefusal ?? receivingPrimary(cause2.receiving);
    case "receivingEffect":
      return (cause2.child === null ? void 0 : receivingPrimary(cause2.child)) ?? cause2.producerRefusal ?? cause2.workRefusal ?? receivingPrimary(cause2.receiving);
    case "retirementEffect":
      return (cause2.child === null ? void 0 : retirementPrimary(cause2.child)) ?? cause2.producerRefusal ?? cause2.workRefusal ?? receivingPrimary(cause2.receiving);
  }
}
function effectPrimary(value) {
  return value.primary ?? value.context ?? value.invariant ?? value.physicalInvariant ?? value.capacityInvariant ?? value.markerFailure ?? value.work ?? value.workOverrun ?? value.local ?? value.physical ?? (value.physicalReceipt === null ? void 0 : receivingPrimary(value.physicalReceipt)) ?? (value.allocation === null ? void 0 : allocationPrimary(value.allocation));
}
class NativeSnapshotFailure {
  cause;
  allocation;
  encodeEffect;
  receiptRefusal;
  contextRefusal;
  workRefusal;
  settlementRefusal;
  progress;
  constructor(parts) {
    this.cause = parts.cause;
    this.allocation = parts.allocation;
    this.encodeEffect = parts.encodeEffect;
    this.receiptRefusal = parts.receiptRefusal;
    this.contextRefusal = parts.contextRefusal;
    this.workRefusal = parts.workRefusal;
    this.settlementRefusal = parts.settlementRefusal;
    this.progress = parts.progress;
  }
  /** 🚨️ Moves the original semantic error and its actual receipt into complete custody. */
  static fromValueError(value) {
    return new NativeSnapshotFailure({ cause: { type: "value", value }, allocation: null, encodeEffect: null, receiptRefusal: null, contextRefusal: null, workRefusal: null, settlementRefusal: null, progress: value.retainedProgress });
  }
  /** 🔎️ Borrows the same priority projection as the native owner without discarding other causes. */
  get primaryValue() {
    return (this.cause === null ? void 0 : causePrimary(this.cause)) ?? (this.encodeEffect === null ? void 0 : effectPrimary(this.encodeEffect)) ?? (this.allocation === null ? void 0 : allocationPrimary(this.allocation)) ?? this.receiptRefusal ?? this.contextRefusal ?? this.workRefusal ?? this.settlementRefusal ?? void 0;
  }
  /** 🏷️ Borrows the original semantic discriminator rather than classifying prose. */
  get kind() {
    return this.primaryValue?.kind ?? "invalidValue";
  }
  /** 🗣️ Projects only the selected display message while all original causes remain owned. */
  get message() {
    return this.primaryValue?.message ?? "original native snapshot refused";
  }
  /** 🧾️ Borrows the original enclosing physical receipt. */
  get retainedProgress() {
    return this.progress;
  }
}
function valueRefusalKindFromWire(value) {
  switch (value) {
    case "invalidValue":
    case "canceled":
    case "ownershipLimit":
    case "allocationFailed":
    case "workLimit":
    case "depthLimit":
    case "unsupportedOwner":
    case "invariantViolated":
      return value;
    default:
      return void 0;
  }
}
class ValueError extends Error {
  retainedReceipt = { copiedItems: 0, copiedBytes: 0, retainedCapacityBytes: 0, releasedBytes: 0 };
  /** 🆕️ Preserve original failure effects without creating a replacement wallet. */
  get retainedProgress() {
    return this.retainedReceipt;
  }
  /** 📥️ Attach the receipt of this original failed turn. */
  withRetainedProgress(progress2) {
    this.retainedReceipt = progress2;
    return this;
  }
  kind;
  constructor(kind2, message) {
    super(message);
    this.kind = kind2;
    this.name = "ValueError";
  }
  /** 🪆️ Decorates the dotted display path without changing the semantic identity. */
  under(segment) {
    return new ValueError(this.kind, `${segment}.${this.message}`).withRetainedProgress(this.retainedReceipt);
  }
  /** 🗣️ Projects prose only at a declared terminal text boundary. */
  intoMessage() {
    return this.message;
  }
  /** 🔤️ Renders the same owned message as the native implementation. */
  toString() {
    return this.message;
  }
}
function kind(text2) {
  const value = valueRefusalKindFromWire(text2);
  if (value === void 0) throw new ValueError("invalidValue", "unknown refusal kind");
  return value;
}
async function copyText(text2, control) {
  return control.scopedStage(async () => {
    await control.beginStage(text2.length);
    let bytes = 0, advanced = 0;
    for (let index = 0; index < text2.length; ) {
      const word = text2.charCodeAt(index);
      let units = 1;
      if (word < 128) bytes++;
      else if (word < 2048) bytes += 2;
      else if (word >= 55296 && word <= 56319) {
        const next = text2.charCodeAt(index + 1);
        if (!(next >= 56320 && next <= 57343)) throw new ValueError("invalidValue", "refusal text has an unpaired surrogate");
        bytes += 4;
        units = 2;
      } else if (word >= 56320 && word <= 57343) throw new ValueError("invalidValue", "refusal text has an unpaired surrogate");
      else bytes += 3;
      index += units;
      if (index - advanced >= 256 || index === text2.length) {
        await control.advance(index - advanced);
        advanced = index;
      }
    }
    await control.charge(bytes);
    return text2;
  });
}
async function encodeValueRefusalKindControlled(value, control) {
  await control.checkpoint();
  await control.charge(64);
  return { kind: "text", value: await copyText(kind(value), control) };
}
async function decodeValueRefusalKindControlled(value, control) {
  return control.scopedStage(async () => {
    await control.beginStage(1);
    if (value.kind !== "text") throw new ValueError("invalidValue", "expected refusal kind text");
    const result = kind(value.value);
    await control.step();
    return result;
  });
}
async function encodeValueErrorControlled(error2, control) {
  return control.scopedStage(async () => {
    await control.beginStage(3);
    await control.charge(64 + 3 * 64);
    const kindValue = await encodeValueRefusalKindControlled(error2.kind, control);
    const kindName = await copyText("kind", control);
    await control.step();
    const message = await copyText(error2.message, control);
    await control.charge(64);
    const messageName = await copyText("message", control);
    await control.step();
    const receipt = await encodeRetainedProgressControlled(error2.retainedProgress, control);
    const receiptName = await copyText("retainedProgress", control);
    await control.step();
    return { kind: "object", members: [{ name: kindName, value: kindValue }, { name: messageName, value: { kind: "text", value: message } }, { name: receiptName, value: receipt }] };
  });
}
async function decodeValueErrorControlled(value, control) {
  return control.scopedStage(async () => {
    await control.beginStage(3);
    if (value.kind !== "object") throw new ValueError("invalidValue", "expected refusal record");
    if (value.members.length !== 3) throw new ValueError("invalidValue", "expected exactly kind, message and retainedProgress");
    let kindValue, messageValue, retainedValue;
    for (const member of value.members) {
      if (member.name === "kind" && kindValue === void 0) kindValue = member.value;
      else if (member.name === "message" && messageValue === void 0) messageValue = member.value;
      else if (member.name === "retainedProgress" && retainedValue === void 0) retainedValue = member.value;
      else throw new ValueError("invalidValue", "unknown or duplicate refusal member");
      await control.step();
    }
    if (kindValue === void 0) throw new ValueError("invalidValue", "missing refusal kind");
    const valueKind = await decodeValueRefusalKindControlled(kindValue, control);
    if (messageValue?.kind !== "text") throw new ValueError("invalidValue", "expected refusal message text");
    await control.charge(64);
    if (retainedValue === void 0) throw new ValueError("invalidValue", "missing refusal retained receipt");
    const receipt = await decodeRetainedProgressControlled(retainedValue, control);
    return new ValueError(valueKind, await copyText(messageValue.value, control)).withRetainedProgress(receipt);
  });
}
const retainedAxes = ["copiedItems", "copiedBytes", "retainedCapacityBytes", "releasedBytes"];
async function encodeRetainedProgressControlled(receipt, control) {
  return control.scopedStage(async () => {
    await control.beginStage(4);
    await control.charge(64 + 4 * 64);
    const members = [];
    for (const axis of retainedAxes) {
      const value = receipt[axis];
      if (!Number.isSafeInteger(value) || value < 0) throw new ValueError("invalidValue", "refusal retained receipt requires exact unsigned axes");
      const name = await copyText(axis, control);
      await control.charge(64);
      members.push({ name, value: { kind: "unsigned", value: BigInt(value) } });
      await control.step();
    }
    return { kind: "object", members };
  });
}
async function decodeRetainedProgressControlled(value, control) {
  return control.scopedStage(async () => {
    await control.beginStage(4);
    if (value.kind !== "object" || value.members.length !== 4) throw new ValueError("invalidValue", "refusal retained receipt requires four axes");
    const receipt = {};
    for (const member of value.members) {
      const axis = retainedAxes.find((axis2) => axis2 === member.name);
      if (axis === void 0 || receipt[axis] !== void 0 || member.value.kind !== "unsigned" || member.value.value < 0n || member.value.value > BigInt(Number.MAX_SAFE_INTEGER)) throw new ValueError("invalidValue", "refusal retained receipt has an unknown, repeated or inexact axis");
      receipt[axis] = Number(member.value.value);
      await control.step();
    }
    if (retainedAxes.some((axis) => receipt[axis] === void 0)) throw new ValueError("invalidValue", "refusal retained receipt is missing an axis");
    return receipt;
  });
}
const view = new DataView(new ArrayBuffer(8));
function parseBinary64(value) {
  if (value === null || typeof value !== "object" || !("bits" in value) || typeof value.bits !== "bigint" || value.bits < 0n || value.bits > 18446744073709551615n) throw new ValueError("invalidValue", "binary64 requires an unsigned 64-bit word");
  return { bits: value.bits };
}
function binary64Value(value) {
  view.setBigUint64(0, parseBinary64(value).bits);
  return view.getFloat64(0);
}
function invalid$1(message) {
  throw new ValueError("invalidValue", message);
}
async function ownDiagnosticText(text2, c) {
  return c.scopedStage(async () => {
    await c.beginStage(text2.length);
    let bytes = 0, last = 0;
    for (let p = 0; p < text2.length; ) {
      const word = text2.charCodeAt(p);
      let units = 1;
      if (word < 128) bytes++;
      else if (word < 2048) bytes += 2;
      else if (word >= 55296 && word <= 56319) {
        const next = text2.charCodeAt(p + 1);
        if (!(next >= 56320 && next <= 57343)) invalid$1("diagnostic text has an unpaired surrogate");
        bytes += 4;
        units = 2;
      } else if (word >= 56320 && word <= 57343) invalid$1("diagnostic text has an unpaired surrogate");
      else bytes += 3;
      p += units;
      if (p - last >= 256 || p === text2.length) {
        await c.advance(p - last);
        last = p;
      }
    }
    await c.charge(bytes);
    return text2;
  });
}
async function fields(value, names, c) {
  return c.scopedStage(async () => {
    await c.checkpoint();
    if (value.kind !== "object" || value.members.length > names.length) invalid$1("expected closed diagnostic object");
    await c.beginStage(value.members.length);
    await c.charge(names.length * 8);
    const result = new Array(names.length);
    for (const member of value.members) {
      const index = names.indexOf(member.name);
      if (index < 0 || result[index] !== void 0) invalid$1("unknown or duplicate diagnostic field");
      result[index] = member.value;
      await c.step();
    }
    return result;
  });
}
function required$1(value) {
  if (value === void 0) invalid$1("missing diagnostic field");
  return value;
}
function present(value) {
  return value !== void 0 && value.kind !== "null";
}
async function text$1(value, c) {
  const item = required$1(value);
  if (item.kind !== "text") invalid$1("expected diagnostic text");
  return ownDiagnosticText(item.value, c);
}
async function strings(value, c) {
  return c.scopedStage(async () => {
    if (!present(value)) {
      await c.checkpoint();
      return [];
    }
    if (value.kind !== "array") invalid$1("expected diagnostic string array");
    await c.beginStage(value.items.length);
    await c.charge(value.items.length * 32);
    const result = [];
    for (const item of value.items) {
      result.push(await text$1(item, c));
      await c.step();
    }
    return result;
  });
}
async function span$1(value, c) {
  const row = await fields(value, ["line", "column", "length"], c);
  await c.charge(24);
  const numbers = [];
  for (const field2 of row) {
    const item = required$1(field2);
    let number;
    if (item.kind === "float") {
      if (typeof item.value.bits !== "bigint" || item.value.bits < 0n || item.value.bits > 18446744073709551615n) invalid$1("expected exact u32 diagnostic span");
      number = binary64Value(item.value);
    } else if (item.kind === "unsigned" || item.kind === "signed") number = Number(item.value);
    else invalid$1("expected exact u32 diagnostic span");
    if (!Number.isInteger(number) || number < 0 || number > 4294967295) invalid$1("expected exact u32 diagnostic span");
    numbers.push(number);
    await c.checkpoint();
  }
  return { line: numbers[0], column: numbers[1], length: numbers[2] };
}
async function expected(value, c) {
  const row = await fields(value, ["tokens", "keywords", "keys"], c);
  await c.charge(72);
  return { tokens: await strings(row[0], c), keywords: await strings(row[1], c), keys: await strings(row[2], c) };
}
const scopeNames = ["pluginId", "appId", "instanceId", "module", "bodyKey"];
async function scope(value, c) {
  await c.charge(80);
  const result = {};
  if (!present(value)) {
    await c.checkpoint();
    return result;
  }
  const row = await fields(value, scopeNames, c);
  for (let index = 0; index < scopeNames.length; index++) {
    const item = row[index];
    if (present(item)) result[scopeNames[index]] = await text$1(item, c);
  }
  return result;
}
function severity(value) {
  if (value !== "info" && value !== "warning" && value !== "error" && value !== "fatal") invalid$1("unknown diagnostic severity");
  return value;
}
async function decodeDiagnosticControlled(value, c) {
  return c.scopedStage(async () => {
    const row = await fields(value, ["code", "severity", "span", "message", "expected", "scope"], c);
    await c.charge(192);
    const code = await text$1(row[0], c), level = severity(await text$1(row[1], c)), source = await span$1(required$1(row[2]), c), message = await text$1(row[3], c), wanted = present(row[4]) ? await expected(row[4], c) : void 0;
    const result = { code, severity: level, span: source, message, scope: await scope(row[5], c) };
    if (wanted !== void 0) result.expected = wanted;
    await c.checkpoint();
    return result;
  });
}
function invalid() {
  return new ValueError("invalidValue", "native snapshot failure differs from its closed transport schema");
}
function object(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) throw invalid();
  return value;
}
function field(key, codec, name = key, read) {
  return { key, name, codec };
}
function record$2(fields2, finish = (parts) => parts, assemblyBytes = 0) {
  return {
    fieldCount: fields2.length,
    async encode(value, c) {
      return c.scopedStage(async () => {
        await c.beginStage(fields2.length);
        const source = object(value);
        await c.charge(64 + fields2.length * 64);
        const members = [];
        for (const item of fields2) {
          const child = await item.codec.encode(item.read === void 0 ? source[item.key] : item.read(source), c);
          const name = await ownDiagnosticText(item.name, c);
          members.push({ name, value: child });
          await c.step();
        }
        return { kind: "object", members };
      });
    },
    async decode(value, c) {
      return c.scopedStage(async () => {
        await c.beginStage(fields2.length);
        if (value.kind !== "object" || value.members.length !== fields2.length) throw invalid();
        await c.charge(64 + fields2.length * 8);
        const positions = new Array(fields2.length);
        for (const member of value.members) {
          const index = fields2.findIndex((item) => item.name === member.name);
          if (index < 0 || positions[index] !== void 0) throw invalid();
          positions[index] = member.value;
          await c.step();
        }
        await c.charge(64 + fields2.length * 8 + assemblyBytes);
        const parts = {};
        for (let index = 0; index < fields2.length; index++) {
          const item = fields2[index], source = positions[index];
          if (item === void 0 || source === void 0) throw invalid();
          const owned = await item.codec.decode(source, c);
          if (owned !== void 0) parts[item.key] = owned;
        }
        await c.checkpoint();
        return finish(parts);
      });
    }
  };
}
const error = { async encode(value, c) {
  if (!(value instanceof ValueError)) throw invalid();
  return encodeValueErrorControlled(value, c);
}, async decode(value, c) {
  return decodeValueErrorControlled(value, c);
} };
const progress = { async encode(value, c) {
  return encodeRetainedProgressControlled(object(value), c);
}, async decode(value, c) {
  return decodeRetainedProgressControlled(value, c);
} };
const unsigned = { async encode(value, c) {
  await c.checkpoint();
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) throw invalid();
  await c.charge(64);
  return { kind: "unsigned", value: BigInt(value) };
}, async decode(value, c) {
  await c.checkpoint();
  if (value.kind !== "unsigned" || value.value < 0n || value.value > BigInt(Number.MAX_SAFE_INTEGER)) throw invalid();
  return Number(value.value);
} };
const boolean = { async encode(value, c) {
  await c.checkpoint();
  if (typeof value !== "boolean") throw invalid();
  await c.charge(64);
  return { kind: "boolean", value };
}, async decode(value, c) {
  await c.checkpoint();
  if (value.kind !== "boolean") throw invalid();
  return value.value;
} };
function optional(inner, missing = "null") {
  return { async encode(value, c) {
    if (value === void 0 && missing === "null") throw invalid();
    if (value === null || value === void 0) {
      await c.checkpoint();
      await c.charge(64);
      return { kind: "null" };
    }
    return inner.encode(value, c);
  }, async decode(value, c) {
    await c.checkpoint();
    return value.kind === "null" ? missing === "undefined" ? void 0 : null : inner.decode(value, c);
  } };
}
function literal(text2) {
  return { async encode(value, c) {
    await c.checkpoint();
    if (value !== text2) throw invalid();
    await c.charge(64);
    return { kind: "text", value: await ownDiagnosticText(text2, c) };
  }, async decode(value, c) {
    await c.checkpoint();
    if (value.kind !== "text" || value.value !== text2) throw invalid();
    return text2;
  } };
}
function lazy(read) {
  return { encode: (value, c) => read().encode(value, c), decode: (value, c) => read().decode(value, c) };
}
function tagged(variants) {
  const maximum = Math.max(...Object.values(variants).map((value) => value.fieldCount ?? 0));
  return {
    async encode(value, c) {
      const tag = object(value).type;
      if (typeof tag !== "string" || !Object.hasOwn(variants, tag)) throw invalid();
      const selected = variants[tag];
      if (selected === void 0) throw invalid();
      return selected.encode(value, c);
    },
    async decode(value, c) {
      const selected = await c.scopedStage(async () => {
        if (value.kind !== "object" || value.members.length > maximum) throw invalid();
        await c.beginStage(value.members.length);
        let tag;
        for (const member of value.members) {
          if (member.name === "type") {
            if (tag !== void 0 || member.value.kind !== "text") throw invalid();
            tag = member.value.value;
          }
          await c.step();
        }
        if (tag === void 0 || !Object.hasOwn(variants, tag)) throw invalid();
        const result = variants[tag];
        if (result === void 0) throw invalid();
        return result;
      });
      return selected.decode(value, c);
    }
  };
}
const request = record$2(["bytes", "ownedBytes", "nextOwnedBytes", "maximumBytes"].map((key) => field(key, unsigned)));
const nullableError = optional(error), ownedError = optional(error, "undefined");
const allocationProgressFields = [field("priorAdmittedBytes", optional(unsigned)), field("requestedBytes", optional(unsigned)), field("maximumBytes", optional(unsigned)), field("admittedBytes", unsigned), field("actualCapacityBytes", optional(unsigned))];
function completeAllocationProgress(value) {
  const count = Number(value.priorAdmittedBytes !== null) + Number(value.requestedBytes !== null) + Number(value.maximumBytes !== null);
  if (count !== 0 && count !== 3) throw invalid();
  return value;
}
const rawAllocationProgress = record$2(allocationProgressFields, completeAllocationProgress);
const allocationProgress = { async encode(value, c) {
  return rawAllocationProgress.encode(completeAllocationProgress(object(value)), c);
}, decode: (value, c) => rawAllocationProgress.decode(value, c) };
const allocationErrors = ["primary", "admission", "forwardedAdmission", "scopedAdmission", "forwardedQuote", "scopedQuote", "forwardedPost", "scopedPost", "forwardedCancel", "scopedCancel", "receipt", "extent"];
const allocationFailure = record$2([...allocationErrors.map((key) => field(key, nullableError)), field("progress", allocationProgress)]);
const decodeAllocation = record$2([field("type", literal("decode")), field("request", optional(request)), field("admitted", boolean), ...["primary", "quoteRefusal", "extentRefusal", "settlementRefusal"].map((key) => field(key, nullableError)), field("actual", optional(unsigned))]);
const encodeAllocation = record$2([field("type", literal("encode")), field("request", optional(request)), field("admitted", boolean), ...["primary", "forwardedQuote", "scopedQuote", "extentRefusal", "forwardedRefusal", "scopedRefusal"].map((key) => field(key, nullableError)), field("actual", optional(unsigned))]);
const allocation = tagged({ encode: encodeAllocation, decode: decodeAllocation });
const encodeEffect = record$2([...["primary", "context", "invariant", "physicalInvariant", "capacityInvariant", "markerFailure", "work", "workOverrun", "local", "physical"].map((key) => field(key, nullableError)), field("physicalReceipt", optional(lazy(() => receivingPrimaryCodec))), field("allocation", optional(encodeAllocation))]);
function finishRetirement(parts) {
  const node = parts;
  const primary = node.primary ?? node.workRefusal ?? node.receiptRefusal ?? node.allocationRefusal;
  parts.retainedProgress = node.progressOverride ?? node.child?.retainedProgress ?? primary?.retainedProgress ?? { copiedItems: 0, copiedBytes: 0, retainedCapacityBytes: 0, releasedBytes: 0 };
  return parts;
}
const retirement = record$2([...["primary", "workRefusal", "receiptRefusal", "allocationRefusal"].map((key) => field(key, ownedError)), field("progressOverride", optional(progress)), field("child", optional(lazy(() => retirement), "undefined"))], finishRetirement, 64);
const receivingFields = [...["primary", "quoteRefusal", "allocationRefusal", "workRefusal", "workOverrun"].map((key) => field(key, ownedError)), field("allocationFailure", optional(allocationFailure, "undefined")), field("receiptRefusal", ownedError), field("receiptCompletion", ownedError), field("nativeAllocation", optional(decodeAllocation, "undefined")), field("retirementFailure", optional(retirement, "undefined")), field("retainedProgress", progress, "progress")];
const receivingPrimaryCodec = record$2(receivingFields, (parts) => parts, 64);
const receivingCause = record$2([field("type", literal("receiving")), ...receivingFields.map((item) => ({ ...item, read: (source) => object(source.value)[item.key] }))], (parts) => {
  delete parts.type;
  return { type: "receiving", value: parts };
}, 64);
const effectCause = (type2, child) => record$2([field("type", literal(type2)), field("child", optional(child)), field("producerRefusal", nullableError), field("workRefusal", nullableError), field("receiving", receivingPrimaryCodec)]);
const cause = tagged({ value: record$2([field("type", literal("value")), field("value", error)]), receiving: receivingCause, retirement: record$2([field("type", literal("retirement")), field("value", retirement)]), valueEffect: effectCause("valueEffect", error), receivingEffect: effectCause("receivingEffect", receivingPrimaryCodec), retirementEffect: effectCause("retirementEffect", retirement) });
record$2([field("cause", optional(cause)), field("allocation", optional(allocation)), field("encodeEffect", optional(encodeEffect)), ...["receiptRefusal", "contextRefusal", "workRefusal", "settlementRefusal"].map((key) => field(key, nullableError)), field("progress", progress)], (parts) => new NativeSnapshotFailure(parts), 64);
function record$1(value, keys) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) throw new Error("IO contract value must be an object");
  const row = value;
  if (Object.keys(row).length !== keys.length || keys.some((key) => !Object.hasOwn(row, key))) throw new Error("IO contract fields do not match");
  return row;
}
function dialectCoordinate(dialect) {
  return `${dialect.artifactKind}@${dialect.standard}/${dialect.subset}`;
}
function parseDialectCoordinate(coordinate) {
  const at = coordinate.indexOf("@");
  if (at < 0) throw new Error("dialect coordinate is missing '@'");
  const slash = coordinate.lastIndexOf("/");
  if (slash <= at) throw new Error("dialect coordinate is missing '/'");
  const dialect = { artifactKind: coordinate.slice(0, at), standard: coordinate.slice(at + 1, slash), subset: coordinate.slice(slash + 1) };
  if (!dialect.artifactKind || !dialect.standard || !dialect.subset) throw new Error("dialect coordinate has an empty component");
  return dialect;
}
function artifactRefUri(reference) {
  return `${reference.artifactId}!${dialectCoordinate(reference.dialect)}`;
}
function parseIoFidelity(value) {
  if (value !== "Exact" && value !== "Canonical" && value !== "Semantic" && value !== "Lossy") throw new Error("IO fidelity must be Exact, Canonical, Semantic, or Lossy");
  return value;
}
function parseIoEntryDescriptor(value) {
  const row = record$1(value, ["from", "into", "fidelity", "sniffs"]);
  if (typeof row.sniffs !== "boolean") throw new Error("IO entry sniffs must be a boolean");
  return { from: parseArtifactDialect(row.from), into: parseArtifactDialect(row.into), fidelity: parseIoFidelity(row.fidelity), sniffs: row.sniffs };
}
function parseIoEntryDescriptors(value) {
  if (value === void 0) return [];
  if (!Array.isArray(value)) throw new Error("IO entries must be an array");
  return value.map(parseIoEntryDescriptor);
}
const encoder = new TextEncoder();
encoder.encode("SQLite format 3\0");
const WORLD3D_ANNOTATIONS_MAX = 512;
const WORLD3D_SCALAR_VALUES_MAX = 4e6;
const WORLD3D_LEGEND_TICKS_DEFAULT = 5;
const WORLD3D_ANGLE_RADIUS_PX_DEFAULT = 48;
const WORLD3D_SCALAR_NO_DATA_HEX = "#808080";
const TONES = /* @__PURE__ */ new Set(["neutral", "primary", "secondary", "tertiary", "success", "warning", "danger", "info"]);
const MARKER_SHAPES = /* @__PURE__ */ new Set(["dot", "cross", "ring"]);
const RAMPS = /* @__PURE__ */ new Set(["viridis", "inferno", "coolwarm", "grayscale"]);
const GRANULARITIES = /* @__PURE__ */ new Set(["shape", "face", "edge", "vertex"]);
function record(value, allowed) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return null;
  const entries = value;
  for (const key of Object.keys(entries)) if (!allowed.includes(key)) return null;
  return entries;
}
function finite(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function vec(value, length) {
  if (!Array.isArray(value) || value.length !== length || !value.every(finite)) return null;
  return value;
}
function nonZero(vector) {
  return vector[0] !== 0 || vector[1] !== 0 || vector[2] !== 0;
}
function text(value) {
  const entries = record(value, ["en", "de"]);
  if (!entries || typeof entries.en !== "string" || typeof entries.de !== "string") return null;
  return entries.en.trim() && entries.de.trim() ? { en: entries.en, de: entries.de } : null;
}
function tone(value, fallback) {
  if (value === void 0) return fallback ?? null;
  return typeof value === "string" && TONES.has(value) ? value : null;
}
function authored(value) {
  if (value === void 0) return {};
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value) ? { color: value } : null;
}
function id(value) {
  return typeof value === "string" && value.length > 0 ? value : null;
}
function annotation(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return null;
  const kind2 = value.kind;
  const paint = authored(value.color);
  if (!paint) return null;
  if (kind2 === "dimension") {
    const entries = record(value, ["kind", "id", "from", "to", "offset", "text", "tone", "color"]);
    const [identity, from, to, offset2, label, color] = entries ? [id(entries.id), vec(entries.from, 3), vec(entries.to, 3), vec(entries.offset, 3), text(entries.text), tone(entries.tone, "neutral")] : [];
    if (!identity || !from || !to || !offset2 || !label || !color) return null;
    return from[0] === to[0] && from[1] === to[1] && from[2] === to[2] ? null : { kind: kind2, id: identity, from, to, offset: offset2, text: label, tone: color, ...paint };
  }
  if (kind2 === "angle") {
    const entries = record(value, ["kind", "id", "vertex", "directionA", "directionB", "radiusPx", "text", "tone", "color"]);
    if (!entries) return null;
    const radiusPx = entries.radiusPx === void 0 ? WORLD3D_ANGLE_RADIUS_PX_DEFAULT : entries.radiusPx;
    const [identity, vertex, directionA, directionB, label, color] = [id(entries.id), vec(entries.vertex, 3), vec(entries.directionA, 3), vec(entries.directionB, 3), text(entries.text), tone(entries.tone, "neutral")];
    if (!identity || !vertex || !directionA || !directionB || !label || !color || !finite(radiusPx) || radiusPx < 16 || radiusPx > 256) return null;
    return nonZero(directionA) && nonZero(directionB) ? { kind: kind2, id: identity, vertex, directionA, directionB, radiusPx, text: label, tone: color, ...paint } : null;
  }
  if (kind2 === "marker") {
    const entries = record(value, ["kind", "id", "position", "shape", "axis", "text", "tone", "color"]);
    if (!entries) return null;
    const shape = entries.shape === void 0 ? "dot" : entries.shape;
    const axis = entries.axis === void 0 ? void 0 : vec(entries.axis, 3);
    const [identity, position, label, color] = [id(entries.id), vec(entries.position, 3), text(entries.text), tone(entries.tone, "neutral")];
    if (!identity || !position || !label || !color || typeof shape !== "string" || !MARKER_SHAPES.has(shape) || axis === null || axis && !nonZero(axis)) return null;
    return { kind: kind2, id: identity, position, shape, ...axis ? { axis } : {}, text: label, tone: color, ...paint };
  }
  if (kind2 === "leader") {
    const entries = record(value, ["kind", "id", "anchor", "labelOffsetPx", "text", "tone", "color"]);
    if (!entries) return null;
    const [identity, anchor, labelOffsetPx, label, color] = [id(entries.id), vec(entries.anchor, 3), vec(entries.labelOffsetPx, 2), text(entries.text), tone(entries.tone, "neutral")];
    return identity && anchor && labelOffsetPx && label && color ? { kind: kind2, id: identity, anchor, labelOffsetPx, text: label, tone: color, ...paint } : null;
  }
  return null;
}
function parseWorld3dAnnotationLayer(value) {
  const entries = record(value, ["title", "items"]);
  if (!entries || !Array.isArray(entries.items) || entries.items.length > WORLD3D_ANNOTATIONS_MAX) return null;
  const title = entries.title === void 0 ? void 0 : text(entries.title);
  if (title === null) return null;
  const items = [];
  const identities = /* @__PURE__ */ new Set();
  for (const item of entries.items) {
    const parsed = annotation(item);
    if (!parsed || identities.has(parsed.id)) return null;
    identities.add(parsed.id);
    items.push(parsed);
  }
  return title ? { title, items } : { items };
}
function parseWorld3dScalarField(value) {
  const entries = record(value, ["meshId", "domain", "values", "ramp", "range", "legend"]);
  if (!entries) return null;
  const meshId = id(entries.meshId);
  const { domain, ramp, values } = entries;
  if (!meshId || domain !== "vertex" && domain !== "face" || typeof ramp !== "string" || !RAMPS.has(ramp)) return null;
  if (!Array.isArray(values) || values.length === 0 || values.length > WORLD3D_SCALAR_VALUES_MAX) return null;
  for (const entry of values) if (entry !== null && !finite(entry)) return null;
  const range = record(entries.range, ["min", "max"]);
  if (!range || !finite(range.min) || !finite(range.max) || !(range.min < range.max)) return null;
  const legend = record(entries.legend, ["title", "unit", "ticks"]);
  const title = legend ? text(legend.title) : null;
  if (!legend || !title) return null;
  const ticks = legend.ticks === void 0 ? WORLD3D_LEGEND_TICKS_DEFAULT : legend.ticks;
  if (typeof ticks !== "number" || !Number.isInteger(ticks) || ticks < 2 || ticks > 9) return null;
  if (legend.unit !== void 0 && (typeof legend.unit !== "string" || legend.unit.length === 0)) return null;
  return {
    meshId,
    domain,
    values,
    ramp,
    range: { min: range.min, max: range.max },
    legend: typeof legend.unit === "string" ? { title, unit: legend.unit, ticks } : { title, ticks }
  };
}
function section(value) {
  const entries = record(value, ["origin", "normal", "cap"]);
  const origin = entries ? vec(entries.origin, 3) : null;
  const normal = entries ? vec(entries.normal, 3) : null;
  if (!entries || !origin || !normal || !nonZero(normal)) return null;
  if (entries.cap === void 0) return { origin, normal };
  const cap = record(entries.cap, ["tone"]);
  const color = cap ? tone(cap.tone, "neutral") : null;
  return color ? { origin, normal, cap: { tone: color } } : null;
}
function subElementStyle(value) {
  const entries = record(value, ["hover", "selected", "widthPx"]);
  if (!entries) return null;
  const hover = entries.hover === void 0 ? void 0 : tone(entries.hover);
  const selected = entries.selected === void 0 ? void 0 : tone(entries.selected);
  if (hover === null || selected === null) return null;
  const widthPx = entries.widthPx;
  if (widthPx !== void 0 && (!finite(widthPx) || widthPx < 1 || widthPx > 8)) return null;
  return { ...hover ? { hover } : {}, ...selected ? { selected } : {}, ...widthPx === void 0 ? {} : { widthPx } };
}
function parseWorld3dModellingOptions(value) {
  const entries = record(value, ["pickFilter", "section", "highlight"]);
  if (!entries) return null;
  const options = {};
  if (entries.pickFilter !== void 0) {
    if (typeof entries.pickFilter !== "string" || !GRANULARITIES.has(entries.pickFilter)) return null;
    options.pickFilter = entries.pickFilter;
  }
  if (entries.section !== void 0) {
    const parsed = section(entries.section);
    if (!parsed) return null;
    options.section = parsed;
  }
  if (entries.highlight !== void 0) {
    const highlight = record(entries.highlight, ["face", "edge", "vertex"]);
    if (!highlight) return null;
    const styles = {};
    for (const key of ["face", "edge", "vertex"]) {
      if (highlight[key] === void 0) continue;
      const style = subElementStyle(highlight[key]);
      if (!style) return null;
      styles[key] = style;
    }
    options.highlight = styles;
  }
  return options;
}
function resolveWorld3dText(value, locale) {
  return locale.toLowerCase().split("-")[0] === "de" ? value.de : value.en;
}
const WORLD3D_COLOR_RAMPS = {
  viridis: ["#440154", "#3b528b", "#21918c", "#5ec962", "#fde725"],
  inferno: ["#000004", "#57106e", "#bc3754", "#f98e09", "#fcffa4"],
  coolwarm: ["#3b4cc0", "#8db0fe", "#dddddd", "#f4987a", "#b40426"],
  grayscale: ["#000000", "#ffffff"]
};
const RAMP_CHANNELS = Object.fromEntries(
  Object.entries(WORLD3D_COLOR_RAMPS).map(([name, stops]) => [name, stops.map((hex2) => [1, 3, 5].map((offset2) => Number.parseInt(hex2.slice(offset2, offset2 + 2), 16) / 255))])
);
function toByte(channel) {
  return Math.min(255, Math.max(0, Math.floor(channel * 255 + 0.5)));
}
function world3dRampRgb(ramp, t) {
  const stops = RAMP_CHANNELS[ramp];
  const segments = stops.length - 1;
  const scaled = Math.min(Math.max(t, 0), 1) * segments;
  const index = Math.min(Math.floor(scaled), segments - 1);
  const fraction = scaled - index;
  const from = stops[index];
  const to = stops[index + 1];
  return [toByte(from[0] + (to[0] - from[0]) * fraction), toByte(from[1] + (to[1] - from[1]) * fraction), toByte(from[2] + (to[2] - from[2]) * fraction)];
}
function hexOf(rgb) {
  return `#${rgb.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}
function world3dRampHex(ramp, t) {
  return hexOf(world3dRampRgb(ramp, t));
}
function scalarT(field2, value) {
  return (value - field2.range.min) / (field2.range.max - field2.range.min);
}
function world3dScalarFieldColorBytes(field2) {
  const bytes = new Uint8Array(field2.values.length * 3);
  const noData = [128, 128, 128];
  for (let index = 0; index < field2.values.length; index += 1) {
    const value = field2.values[index];
    const rgb = value === null ? noData : world3dRampRgb(field2.ramp, scalarT(field2, value));
    bytes[index * 3] = rgb[0];
    bytes[index * 3 + 1] = rgb[1];
    bytes[index * 3 + 2] = rgb[2];
  }
  return bytes;
}
function world3dScalarLegend(field2) {
  const { min, max } = field2.range;
  const count = field2.legend.ticks;
  return Array.from({ length: count }, (_, index) => {
    const value = min + index * (max - min) / (count - 1);
    return { value, hex: world3dRampHex(field2.ramp, scalarT(field2, value)) };
  });
}
function world3dPickTargets(filter) {
  if (filter === void 0) return { mesh: true, face: true, edge: true, vertex: true };
  return { mesh: filter === "shape", face: filter === "face", edge: filter === "edge", vertex: filter === "vertex" };
}
function world3dSectionClipPlane(value) {
  const length = Math.hypot(value.normal[0], value.normal[1], value.normal[2]);
  const normal = [value.normal[0] / length, value.normal[1] / length, value.normal[2] / length];
  const constant = normal[0] * value.origin[0] + normal[1] * value.origin[1] + normal[2] * value.origin[2];
  return [-normal[0], -normal[1], -normal[2], constant];
}
const locales = [{ "id": "en", "variant": "En", "label": "English" }, { "id": "de", "variant": "De", "label": "Deutsch" }];
const terminologies = [{ "id": "native", "variant": "Native" }, { "id": "reuse", "variant": "Reuse" }];
const axes = {
  locales,
  terminologies
};
const SHELL_LOCALES = axes.locales.map((row) => row.id);
const SHELL_TERMINOLOGIES = axes.terminologies.map((row) => row.id);
const isShellTerminology = (value) => SHELL_TERMINOLOGIES.includes(value);
const content = 16;
const pages = 2;
const controls = 18;
const bodyLimits = {
  content,
  pages,
  controls
};
const STAGED_FORM_PAGE_ACTION = "framework.stageActionFormPage";
const STAGED_FORM_BODY_LIMITS = Object.freeze(bodyLimits);
const data = (value, required2, optional2 = []) => {
  if (!value || typeof value !== "object" || ![Object.prototype, null].includes(Object.getPrototypeOf(value))) return;
  const keys = Reflect.ownKeys(value);
  if (keys.length < required2.length || keys.length > required2.length + optional2.length || keys.some((key) => typeof key !== "string" || !required2.includes(key) && !optional2.includes(key))) return;
  const result = {};
  for (const key of keys) {
    const field2 = Object.getOwnPropertyDescriptor(value, key);
    if (!field2 || !field2.enumerable || !("value" in field2)) return;
    Object.defineProperty(result, key, { value: field2.value, enumerable: true });
  }
  return required2.every((key) => Object.hasOwn(result, key)) ? result : void 0;
};
const offset = (value) => typeof value === "string" && value.length <= 20 && /^(0|[1-9][0-9]*)$/.test(value) && (value.length < 20 || value <= "18446744073709551615");
function stagedFormPage(value) {
  const page = data(value, ["fieldOffset", "diagnosticOffset"], ["choice"]);
  if (!page || !offset(page.fieldOffset) || !offset(page.diagnosticOffset)) return false;
  if (!Object.hasOwn(page, "choice")) return true;
  const choice = data(page.choice, ["path", "offset"]);
  if (!choice || !offset(choice.offset) || !Array.isArray(choice.path) || Object.getPrototypeOf(choice.path) !== Array.prototype || choice.path.length < 1 || choice.path.length > 64 || Reflect.ownKeys(choice.path).length !== choice.path.length + 1) return false;
  for (let index = 0; index < choice.path.length; index++) {
    const field2 = Object.getOwnPropertyDescriptor(choice.path, String(index));
    if (!field2 || !field2.enumerable || !("value" in field2) || typeof field2.value !== "string" || !field2.value || ["__proto__", "prototype", "constructor"].includes(field2.value)) return false;
  }
  return true;
}
function applyStagedFormPageBinding(status, current, binding) {
  const admitted2 = data(binding, ["token", "page"]);
  if (!admitted2 || !sameStagedFormToken(status.token, current) || !sameStagedFormToken(admitted2.token, current)) throw new Error("staging.stale");
  if (!stagedFormPage(admitted2.page)) throw new Error("staging.page");
  const page = admitted2.page;
  return { fieldOffset: page.fieldOffset, diagnosticOffset: page.diagnosticOffset, ...page.choice ? { choice: { path: [...page.choice.path], offset: page.choice.offset } } : {} };
}
function stagedRevisionAdmitted(policy, base, current) {
  return policy === "refresh" || policy === "fixed" && base === current;
}
const STAGED_FORM_STATUS_EXTENSION = "framework.stagedFormStatus";
const STAGED_FORM_EVENT_ACTION = "framework.stageActionForm";
const forbidden = /* @__PURE__ */ new Set(["__proto__", "prototype", "constructor"]);
function stagedFormToken(value) {
  if (!value || typeof value !== "object" || ![Object.prototype, null].includes(Object.getPrototypeOf(value)) || Reflect.ownKeys(value).length !== 4) return false;
  const token = {};
  for (const key of ["action", "generation", "revision", "window"]) {
    const field2 = Object.getOwnPropertyDescriptor(value, key);
    if (!field2 || !field2.enumerable || !("value" in field2) || typeof field2.value !== "string" || !field2.value) return false;
    token[key] = field2.value;
  }
  const generation = token.generation;
  return /^(0|[1-9][0-9]{0,19})$/u.test(generation) && (generation.length < 20 || generation <= "18446744073709551615");
}
function sameStagedFormToken(a, b) {
  return stagedFormToken(a) && stagedFormToken(b) && a.action === b.action && a.generation === b.generation && a.revision === b.revision && a.window === b.window;
}
function changed(root, path, edit) {
  const [key, ...rest] = path;
  if (!key || forbidden.has(key)) throw new Error("staging.path");
  if (!root || typeof root !== "object") throw new Error("staging.parent");
  if (Array.isArray(root)) {
    if (!/^(0|[1-9][0-9]*)$/u.test(key)) throw new Error("staging.index");
    const index = Number(key);
    if (!Number.isSafeInteger(index) || index >= root.length) throw new Error("staging.index");
    const next2 = [...root];
    if (rest.length) next2[index] = changed(root[index], rest, edit);
    else if (edit.kind === "remove") next2.splice(index, 1);
    else if (edit.kind === "append") {
      if (!Array.isArray(root[index])) throw new Error("staging.array");
      next2[index] = [...root[index], structuredClone(edit.value)];
    } else next2[index] = structuredClone(edit.value);
    return next2;
  }
  const next = { ...root };
  if (rest.length) next[key] = changed(root[key], rest, edit);
  else if (edit.kind === "remove") delete next[key];
  else if (edit.kind === "append") {
    const old = root[key];
    if (old !== void 0 && !Array.isArray(old)) throw new Error("staging.array");
    next[key] = [...old ?? [], structuredClone(edit.value)];
  } else next[key] = structuredClone(edit.value);
  return next;
}
function applyStagedFormBinding(args, status, binding, input) {
  if (!sameStagedFormToken(status.token, binding.token)) throw new Error("staging.stale");
  if (binding.edits.length < 1 || binding.edits.length > 8) throw new Error("staging.binding");
  if (binding.layout === "preserve" && (binding.edits.length !== 1 || binding.edits[0].source !== "text")) throw new Error("staging.layout");
  const inputs = binding.edits.filter((edit) => edit.source !== "fixed");
  if (inputs.length > 1 || inputs.length === 0 && input !== void 0) throw new Error("staging.input");
  const edits = [];
  for (const source of binding.edits) {
    let edit;
    if (source.source === "fixed") edit = source.edit;
    else if (source.source === "text") {
      if (typeof input !== "string") throw new Error("staging.input");
      edit = { kind: "set", path: source.path, value: input };
    } else {
      if (typeof input !== "string" || source.options.length < 1 || source.options.length > 32 || source.options.some((option2) => !option2.key) || new Set(source.options.map((option2) => option2.key)).size !== source.options.length) throw new Error("staging.choice");
      const option = source.options.find((option2) => option2.key === input);
      if (!option) throw new Error("staging.choice");
      edit = { kind: source.kind, path: source.path, value: option.value };
    }
    if (edit.path.length < 1 || edit.path.length > 64 || edit.path.some((part) => !part || forbidden.has(part))) throw new Error("staging.path");
    edits.push(edit);
  }
  let next = args;
  for (const edit of edits) next = changed(next, edit.path, edit);
  return next;
}
function stagedFormValue(args, path) {
  let value = args;
  for (const key of path) {
    if (forbidden.has(key) || !value || typeof value !== "object" || !Object.hasOwn(value, key)) return void 0;
    value = value[key];
  }
  return value;
}
function resolveManifestApp(manifest, app) {
  const sets = (manifest.actionSets ?? []).filter((set) => set.appIds.includes(app.id));
  return sets.length === 0 ? app : { ...app, actions: [...sets.flatMap((set) => set.actions), ...app.actions ?? []] };
}
function actionSetsFault(manifest) {
  const sets = manifest.actionSets ?? [];
  const ids = /* @__PURE__ */ new Set();
  for (const [index, set] of sets.entries()) {
    if (ids.has(set.id)) return `action set ${set.id} is declared twice`;
    ids.add(set.id);
    if (set.appIds.length === 0) return `action set ${set.id} has no member app`;
    const rows = /* @__PURE__ */ new Set();
    for (const row of set.actions) {
      if (rows.has(row.id)) return `action set ${set.id} declares action ${row.id} twice`;
      rows.add(row.id);
    }
    for (const appId of set.appIds) {
      const app = manifest.apps.find((entry) => entry.id === appId);
      if (!app) return `action set ${set.id} names unknown app ${appId}`;
      const own = (app.actions ?? []).find((action) => rows.has(action.id));
      if (own) return `app ${appId} declares action ${own.id} that action set ${set.id} already provides`;
      const other = sets.slice(0, index).find((earlier) => earlier.appIds.includes(appId) && earlier.actions.some((row) => rows.has(row.id)));
      if (other) return `app ${appId} receives an action from both action sets ${other.id} and ${set.id}`;
    }
  }
  return void 0;
}
function resolveManifestActionSets(manifest) {
  if ((manifest.actionSets ?? []).length === 0) return manifest;
  const { actionSets: _tables, ...rest } = manifest;
  return { ...rest, apps: manifest.apps.map((app) => resolveManifestApp(manifest, app)) };
}
function jsonSchemaSubsetObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value : void 0;
}
function jsonSchemaSubsetValueEquals(left, right) {
  if (left === right) return true;
  if (typeof left !== "object" || left === null || typeof right !== "object" || right === null || Array.isArray(left) !== Array.isArray(right)) return false;
  if (Array.isArray(left)) return left.length === right.length && left.every((member, index) => jsonSchemaSubsetValueEquals(member, right[index]));
  const a = left, b = right, keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => Object.hasOwn(b, key) && jsonSchemaSubsetValueEquals(a[key], b[key]));
}
function jsonSchemaSubsetValueKey(value) {
  if (Array.isArray(value)) return `[${value.map(jsonSchemaSubsetValueKey).join(",")}]`;
  if (value !== null && typeof value === "object") return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${jsonSchemaSubsetValueKey(Reflect.get(value, key))}`).join(",")}}`;
  return `${typeof value}:${JSON.stringify(value)}`;
}
function jsonSchemaSubsetDuplicates(values) {
  const buckets = /* @__PURE__ */ new Map();
  for (const value of values) {
    const key = jsonSchemaSubsetValueKey(value), bucket = buckets.get(key);
    if (bucket?.some((previous) => jsonSchemaSubsetValueEquals(previous, value))) return true;
    if (bucket) bucket.push(value);
    else buckets.set(key, [value]);
  }
  return false;
}
function jsonSchemaSubsetTypeMatches(type2, value) {
  if (Array.isArray(type2)) return type2.some((candidate) => jsonSchemaSubsetTypeMatches(candidate, value));
  if (type2 === "object") return jsonSchemaSubsetObject(value) !== void 0;
  if (type2 === "array") return Array.isArray(value);
  if (type2 === "string") return typeof value === "string";
  if (type2 === "integer") return typeof value === "number" && Number.isInteger(value);
  if (type2 === "number") return typeof value === "number" && Number.isFinite(value);
  if (type2 === "boolean") return typeof value === "boolean";
  if (type2 === "null") return value === null;
  return true;
}
function jsonSchemaSubsetStringLength(value) {
  let length = value.length;
  for (let index = 0; index + 1 < value.length; index++) {
    const high = value.charCodeAt(index);
    if (high >= 55296 && high <= 56319) {
      const low = value.charCodeAt(index + 1);
      if (low >= 56320 && low <= 57343) {
        length--;
        index++;
      }
    }
  }
  return length;
}
function schemaUriReference(value) {
  const source = value.split("#", 1)[0], question = source.indexOf("?"), hierarchy = question < 0 ? source : source.slice(0, question), query = question < 0 ? void 0 : source.slice(question + 1), colon = hierarchy.indexOf(":");
  const scheme = colon > 0 && /^[A-Za-z][A-Za-z0-9+.-]*$/.test(hierarchy.slice(0, colon)) ? hierarchy.slice(0, colon) : void 0, rest = scheme === void 0 ? hierarchy : hierarchy.slice(colon + 1);
  if (!rest.startsWith("//")) return { scheme, path: rest, query };
  const slash = rest.indexOf("/", 2);
  return { scheme, authority: slash < 0 ? rest.slice(2) : rest.slice(2, slash), path: slash < 0 ? "" : rest.slice(slash), query };
}
function schemaUriPathWithoutDots(path) {
  let output = "";
  while (path.length) {
    if (path.startsWith("../")) path = path.slice(3);
    else if (path.startsWith("./")) path = path.slice(2);
    else if (path.startsWith("/./")) path = path.slice(2);
    else if (path === "/.") path = "/";
    else if (path.startsWith("/../") || path === "/..") {
      path = path === "/.." ? "/" : path.slice(3);
      output = output.slice(0, Math.max(0, output.lastIndexOf("/")));
    } else if (path === "." || path === "..") path = "";
    else {
      const slash = path.indexOf("/", path.startsWith("/") ? 1 : 0), end = slash < 0 ? path.length : slash;
      output += path.slice(0, end);
      path = path.slice(end);
    }
  }
  return output;
}
function resolveSchemaDocumentReference(value, base) {
  const reference = schemaUriReference(value), parent = schemaUriReference(base ?? ""), scheme = reference.scheme ?? parent.scheme, authority = reference.scheme !== void 0 ? reference.authority : reference.authority ?? parent.authority;
  let path, query;
  if (reference.scheme !== void 0 || reference.authority !== void 0) {
    path = schemaUriPathWithoutDots(reference.path);
    query = reference.query;
  } else if (reference.path === "") {
    path = schemaUriPathWithoutDots(parent.path);
    query = reference.query ?? parent.query;
  } else if (reference.path.startsWith("/")) {
    path = schemaUriPathWithoutDots(reference.path);
    query = reference.query;
  } else {
    const prefix = parent.authority !== void 0 && parent.path === "" ? "/" : parent.path.slice(0, parent.path.lastIndexOf("/") + 1);
    path = schemaUriPathWithoutDots(prefix + reference.path);
    query = reference.query;
  }
  return (scheme === void 0 ? "" : scheme + ":") + (authority === void 0 ? "" : "//" + authority) + path + (query === void 0 ? "" : "?" + query);
}
function jsonSchemaSubsetResolve(scope2, reference) {
  const hash = reference.indexOf("#"), document2 = hash < 0 ? reference : reference.slice(0, hash), fragment = decodeURIComponent(hash < 0 ? "" : reference.slice(hash + 1)), id2 = resolveSchemaDocumentReference(document2, typeof jsonSchemaSubsetObject(scope2.root)?.$id === "string" ? jsonSchemaSubsetObject(scope2.root).$id : void 0);
  const currentId = jsonSchemaSubsetObject(scope2.root)?.$id, originalId = jsonSchemaSubsetObject(scope2.originalRoot)?.$id;
  const root = document2 === "" || typeof currentId === "string" && resolveSchemaDocumentReference(currentId) === id2 ? scope2.root : typeof originalId === "string" && resolveSchemaDocumentReference(originalId) === id2 ? scope2.originalRoot : scope2.documents.get(id2);
  if (root === void 0 || fragment !== "" && !fragment.startsWith("/")) return void 0;
  let target = root;
  if (fragment !== "") for (const segment of fragment.slice(1).split("/")) {
    const key = segment.replace(/~1/g, "/").replace(/~0/g, "~");
    target = Array.isArray(target) ? /^(?:0|[1-9][0-9]*)$/.test(key) ? target[Number(key)] : void 0 : jsonSchemaSubsetObject(target)?.[key];
  }
  return target === void 0 ? void 0 : { ...scope2, root, target };
}
function jsonSchemaSubsetDocuments(documents) {
  const indexed = /* @__PURE__ */ new Map();
  for (const document2 of documents) {
    const declared = jsonSchemaSubsetObject(document2)?.$id;
    if (typeof declared !== "string") throw Error("sibling schema document requires an id");
    const id2 = resolveSchemaDocumentReference(declared);
    if (indexed.has(id2)) throw Error("duplicate sibling schema id " + id2);
    indexed.set(id2, document2);
  }
  return indexed;
}
function jsonSchemaSubsetSnapshot(value, copies = /* @__PURE__ */ new Map()) {
  if (typeof value !== "object" || value === null) return value;
  const prior = copies.get(value);
  if (prior !== void 0) return prior;
  const result = Array.isArray(value) ? new Array(value.length) : /* @__PURE__ */ Object.create(null);
  copies.set(value, result);
  for (const key of Object.keys(value)) Reflect.set(result, key, jsonSchemaSubsetSnapshot(Reflect.get(value, key), copies));
  return result;
}
const jsonSchemaSubsetLinearPatterns = /* @__PURE__ */ new Map([[String.raw`^(?!/)(?!.*(?:^|/)\.\.(?:/|$))(?!.*\\)(?!.*\u0000).+$`, String.raw`^(?=[^\n\r\u2028\u2029])(?!/)(?:(?!\.\.(?:/|$))[^/\\\u0000\n\r\u2028\u2029]*(?:/|$))+$`]]);
function jsonSchemaSubsetPattern(source) {
  return new RegExp(jsonSchemaSubsetLinearPatterns.get(source) ?? source, "u");
}
function compileJsonSchemaSubset(schema2, root = schema2, documents = []) {
  const snapshot = jsonSchemaSubsetSnapshot({ schema: schema2, root, documents });
  return compileJsonSchemaSubsetSnapshot(snapshot.schema, { root: snapshot.root, originalRoot: snapshot.root, documents: jsonSchemaSubsetDocuments(snapshot.documents) });
}
function compileJsonSchemaSubsetSnapshot(schema2, scope2) {
  const plans = /* @__PURE__ */ new Map();
  const prepare = (schema22, scope22) => {
    const contract = jsonSchemaSubsetObject(schema22);
    if (!contract) {
      if (schema22 === true) return () => [];
      if (schema22 === false) return (_value, path) => [`${path} is refused by its false schema`];
      throw new Error("Schema object or boolean required");
    }
    let scoped = plans.get(scope22.root);
    if (!scoped) {
      scoped = /* @__PURE__ */ new Map();
      plans.set(scope22.root, scoped);
    }
    const prior = scoped.get(contract);
    if (prior) return prior;
    let ready;
    const check2 = (value, path) => ready(value, path);
    scoped.set(contract, check2);
    const resolved = typeof contract.$ref === "string" ? scope22.references ? scope22.references.has(contract) ? { ...scope22, target: scope22.references.get(contract) } : void 0 : jsonSchemaSubsetResolve(scope22, contract.$ref) : void 0;
    if (typeof contract.$ref === "string" && !resolved) throw new Error("Unresolvable schema reference " + contract.$ref);
    const reference = resolved ? prepare(resolved.target, resolved) : void 0;
    const all = Array.isArray(contract.allOf) ? contract.allOf.map((member) => prepare(member, scope22)) : [];
    const any = Array.isArray(contract.anyOf) ? contract.anyOf.map((member) => prepare(member, scope22)) : void 0;
    const one = Array.isArray(contract.oneOf) ? contract.oneOf.map((member) => prepare(member, scope22)) : void 0;
    const excluded = "not" in contract ? prepare(contract.not, scope22) : void 0;
    const condition = "if" in contract ? prepare(contract.if, scope22) : void 0;
    const consequent = "then" in contract ? prepare(contract.then, scope22) : void 0;
    const alternative = "else" in contract ? prepare(contract.else, scope22) : void 0;
    const enums = Array.isArray(contract.enum) ? contract.enum : void 0;
    const pattern2 = typeof contract.pattern === "string" ? jsonSchemaSubsetPattern(contract.pattern) : void 0;
    const minimumLength = typeof contract.minLength === "number" ? contract.minLength : void 0;
    const maximumLength = typeof contract.maxLength === "number" ? contract.maxLength : void 0;
    const tuple = Array.isArray(contract.items) ? contract.items.map((member) => prepare(member, scope22)) : void 0;
    const items = tuple === void 0 && "items" in contract ? prepare(contract.items, scope22) : void 0;
    const additionalItems = tuple !== void 0 && "additionalItems" in contract ? prepare(contract.additionalItems, scope22) : void 0;
    const contains = "contains" in contract ? prepare(contract.contains, scope22) : void 0;
    const required2 = Array.isArray(contract.required) ? contract.required.filter((key) => typeof key === "string") : [];
    const dependencies = Object.entries(jsonSchemaSubsetObject(contract.dependencies) ?? {}).map(([key, value]) => [key, Array.isArray(value) ? value.filter((name) => typeof name === "string") : prepare(value, scope22)]);
    const properties2 = jsonSchemaSubsetObject(contract.properties) ?? {};
    const entries = Object.entries(properties2).map(([key, child]) => [key, prepare(child, scope22)]);
    const patterns = Object.entries(jsonSchemaSubsetObject(contract.patternProperties) ?? {}).map(([pattern22, child]) => [new RegExp(pattern22, "u"), prepare(child, scope22)]);
    const names = "propertyNames" in contract ? prepare(contract.propertyNames, scope22) : void 0;
    const additional = jsonSchemaSubsetObject(contract.additionalProperties) ? prepare(contract.additionalProperties, scope22) : void 0;
    ready = (value, path) => {
      const errors = [];
      if (reference) errors.push(...reference(value, path));
      if ("const" in contract && !jsonSchemaSubsetValueEquals(value, contract.const)) errors.push(`${path} must equal its const`);
      if (enums && !enums.some((candidate) => jsonSchemaSubsetValueEquals(value, candidate))) errors.push(`${path} must be an allowed enum value`);
      for (const member of all) errors.push(...member(value, path));
      if (any && !any.some((member) => member(value, path).length === 0)) errors.push(`${path} must match one anyOf branch`);
      if (one) {
        const failures = one.map((member) => member(value, path)), matched = failures.filter((branch) => branch.length === 0).length;
        if (matched !== 1) errors.push(`${path} must match exactly one oneOf branch (${matched} matched${matched ? "" : "; first error per branch: " + failures.map((branch, index) => `#${index} ${branch[0]}`).join(" | ")})`);
      }
      if (excluded && excluded(value, path).length === 0) errors.push(`${path} must not match its not schema`);
      if (condition) {
        const branch = condition(value, path).length === 0 ? consequent : alternative;
        if (branch) errors.push(...branch(value, path));
      }
      if (!jsonSchemaSubsetTypeMatches(contract.type, value)) {
        errors.push(`${path} must be ${String(contract.type)}`);
        return errors;
      }
      if (typeof value === "string") {
        if (minimumLength !== void 0 || maximumLength !== void 0) {
          const length = jsonSchemaSubsetStringLength(value);
          if (minimumLength !== void 0 && length < minimumLength) errors.push(`${path} must contain at least ${minimumLength} character(s)`);
          if (maximumLength !== void 0 && length > maximumLength) errors.push(`${path} must contain at most ${maximumLength} character(s)`);
        }
        if (pattern2 && !pattern2.test(value)) errors.push(`${path} must match ${contract.pattern}`);
      }
      if (typeof value === "number" && typeof contract.minimum === "number" && value < contract.minimum) errors.push(`${path} must be at least ${contract.minimum}`);
      if (typeof value === "number" && typeof contract.maximum === "number" && value > contract.maximum) errors.push(`${path} must be at most ${contract.maximum}`);
      if (typeof value === "number" && typeof contract.exclusiveMinimum === "number" && value <= contract.exclusiveMinimum) errors.push(`${path} must be greater than ${contract.exclusiveMinimum}`);
      if (typeof value === "number" && typeof contract.exclusiveMaximum === "number" && value >= contract.exclusiveMaximum) errors.push(`${path} must be less than ${contract.exclusiveMaximum}`);
      if (Array.isArray(value)) {
        if (typeof contract.minItems === "number" && value.length < contract.minItems) errors.push(`${path} must contain at least ${contract.minItems} item(s)`);
        if (typeof contract.maxItems === "number" && value.length > contract.maxItems) errors.push(`${path} must contain at most ${contract.maxItems} item(s)`);
        if (contract.uniqueItems === true && jsonSchemaSubsetDuplicates(value)) errors.push(`${path} items must be unique`);
        if (tuple) for (let index = 0; index < value.length; index++) {
          const child = tuple[index] ?? additionalItems;
          if (child) errors.push(...child(value[index], `${path}/${index}`));
        }
        else if (items) for (let index = 0; index < value.length; index++) errors.push(...items(value[index], `${path}/${index}`));
        if (contains && !value.some((item, index) => contains(item, `${path}/${index}`).length === 0)) errors.push(`${path} must contain a matching item`);
      }
      const object2 = jsonSchemaSubsetObject(value);
      if (object2) {
        const keys = Object.keys(object2), size = keys.length;
        if (typeof contract.minProperties === "number" && size < contract.minProperties) errors.push(`${path} must contain at least ${contract.minProperties} property(s)`);
        if (typeof contract.maxProperties === "number" && size > contract.maxProperties) errors.push(`${path} must contain at most ${contract.maxProperties} property(s)`);
        for (const key of required2) if (!Object.hasOwn(object2, key)) errors.push(`${path}/${key} is required`);
        for (const [key, dependency] of dependencies) if (Object.hasOwn(object2, key)) {
          if (typeof dependency === "function") errors.push(...dependency(value, path));
          else for (const name of dependency) if (!Object.hasOwn(object2, name)) errors.push(`${path}/${name} is required by ${key}`);
        }
        for (const [key, child] of entries) if (Object.hasOwn(object2, key)) errors.push(...child(object2[key], `${path}/${key}`));
        for (const key of keys) {
          if (names) errors.push(...names(key, `${path}/${key} (name)`));
          let matched = false;
          for (const [pattern22, child] of patterns) if (pattern22.test(key)) {
            matched = true;
            errors.push(...child(object2[key], `${path}/${key}`));
          }
          if (Object.hasOwn(properties2, key) || matched) continue;
          if (contract.additionalProperties === false) errors.push(`${path}/${key} is not allowed`);
          else if (additional) errors.push(...additional(object2[key], `${path}/${key}`));
        }
      }
      return errors;
    };
    return check2;
  };
  const check = prepare(schema2, scope2);
  return Object.freeze({ validate: (value) => check(value, "") });
}
function validateJsonSchemaSubset(schema2, value, root = schema2, documents = []) {
  return compileJsonSchemaSubset(schema2, root, documents).validate(value);
}
const $defs$1 = /* @__PURE__ */ JSON.parse('{"PluginTags":{"description":"Unlocalized group identifiers declared by a plugin. A plugin can belong to several groups.","type":"array","maxItems":256,"items":{"type":"string","maxLength":256,"pattern":"^[a-z0-9]+(-[a-z0-9]+)*$"},"uniqueItems":true,"default":[]},"CapabilityDescription":{"description":"💬️ What an agent-published verb says about itself in `semantics.description` — every `ActionDefinition`/`CommandDefinition` whose resolved `CapabilityAudience` is `agent` MUST declare one. The `LocalizedLabel` matrix (terminology × locale): every cell is one to three sentences on one line saying what the verb does, to what, and with which consequence; a destructive or export verb names exactly what is lost or written. English AND German, no default language. Three cross-field rules a JSON Schema cannot state are part of this contract and are enforced identically by Rust `catalog::description_problems` and TypeScript `capabilityDescriptionProblems` (`🌉️mcp/🗂️catalog`): the German cell differs from the English cell, no cell repeats the verb\'s own title in that locale, and no two verbs of one app share an English description.","type":"object","additionalProperties":false,"required":["native","reuse"],"properties":{"native":{"$ref":"#/$defs/CapabilityDescriptionLocales"},"reuse":{"$ref":"#/$defs/CapabilityDescriptionLocales"}}},"CapabilityDescriptionLocales":{"description":"🌐️ One terminology row of a `CapabilityDescription`: an English and a German sentence, both required.","type":"object","additionalProperties":false,"required":["de","en"],"properties":{"de":{"$ref":"#/$defs/CapabilityDescriptionSentence"},"en":{"$ref":"#/$defs/CapabilityDescriptionSentence"}}},"CapabilityDescriptionSentence":{"description":"✍️ One cell of a `CapabilityDescription`: starts with a capital letter or digit, stays on one line, ends with sentence punctuation, and is long enough to name an object and a consequence.","type":"string","minLength":24,"maxLength":480,"pattern":"^[A-ZÄÖÜ0-9].*[.!?]$"},"AppRef":{"type":"object","additionalProperties":false,"required":["pluginId","appId"],"properties":{"pluginId":{"type":"string","x-semio-ui":{"widget":"text","role":"value","label":{"en":"Plugin","de":"Plugin"},"group":"app","order":10}},"appId":{"type":"string","x-semio-ui":{"widget":"text","role":"value","label":{"en":"App","de":"App"},"group":"app","order":20}}}},"AppRole":{"type":"string","enum":["viewer","editor"]},"ToolRunDefinition":{"$ref":"https://json.schemas.assets.semio-tech.com/framework/tool-run/schema.json#/$defs/ToolRunDefinition"},"ToolDefinition":{"type":"object","additionalProperties":false,"required":["id","label","iconId"],"properties":{"id":{"type":"string","minLength":1},"label":{"$ref":"https://json.schemas.assets.semio-tech.com/framework/tool-run/schema.json#/$defs/LocalizedLabel"},"iconId":{"type":"string","minLength":1},"keys":{"type":"string","minLength":1},"run":{"$ref":"#/$defs/ToolRunDefinition"}}},"UtilityDefinition":{"type":"object","additionalProperties":false,"required":["id","label","iconId"],"properties":{"id":{"type":"string","minLength":1},"label":{"$ref":"https://json.schemas.assets.semio-tech.com/framework/tool-run/schema.json#/$defs/LocalizedLabel"},"iconId":{"type":"string","minLength":1},"group":{"type":"string"},"groupLabel":{"$ref":"https://json.schemas.assets.semio-tech.com/framework/tool-run/schema.json#/$defs/LocalizedLabel"},"keys":{"type":"string","minLength":1},"cursor":{"type":"string"},"category":{"enum":["selection","utilities","history","sync"]},"allowsActionsWhileActive":{"type":"boolean"},"run":{"$ref":"#/$defs/ToolRunDefinition"}}},"ShellFooterItemV1":{"type":"object","additionalProperties":false,"required":["id","placement","caption","logos"],"properties":{"id":{"type":"string","minLength":1},"placement":{"enum":["leading","trailing"]},"caption":{"type":"object","additionalProperties":false,"required":["en","de"],"properties":{"en":{"type":"string"},"de":{"type":"string"}}},"separator":{"type":"object","additionalProperties":false,"required":["en","de"],"properties":{"en":{"type":"string"},"de":{"type":"string"}}},"logos":{"type":"array","minItems":1,"items":{"type":"object","additionalProperties":false,"required":["href","src","alt"],"properties":{"href":{"type":"string","pattern":"^https://"},"src":{"type":"string","pattern":"^/"},"darkSrc":{"type":"string","pattern":"^/"},"alt":{"type":"string","minLength":1}}}}},"x-semio-formats":["🔣️jsonschema"]},"InputLabel":{"description":"🌐️ A localized input label or description: one text per locale ({en, de}), or the full LocalizedLabel matrix ({native: {en, de}, reuse: {en, de}}). Every locale is required and no text is empty — there is no default language.","oneOf":[{"$ref":"#/$defs/InputLabelLocales"},{"type":"object","additionalProperties":false,"required":["native","reuse"],"properties":{"native":{"$ref":"#/$defs/InputLabelLocales"},"reuse":{"$ref":"#/$defs/InputLabelLocales"}}}],"x-semio-formats":["🔣️jsonschema","🟦️typescript"]},"InputLabelLocales":{"description":"🌐️ One non-empty text per shell locale.","type":"object","additionalProperties":false,"required":["en","de"],"properties":{"en":{"type":"string","minLength":1},"de":{"type":"string","minLength":1}},"x-semio-formats":["🔣️jsonschema","🟦️typescript"]},"SchemaInvariant":{"description":"🧷️ One payload-intrinsic invariant a schema states that JSON Schema draft-07 cannot express (a cross-field or ordering rule): a stable kebab-case id, which a refusal outcome (`🎯️outcome`, code mutation.invariant) names as `invariant`, and its description per locale.","type":"object","additionalProperties":false,"required":["id","description"],"properties":{"id":{"type":"string","pattern":"^[a-z0-9]+(?:-[a-z0-9]+)*$"},"description":{"$ref":"#/$defs/InputLabelLocales"}},"x-semio-formats":["🔣️jsonschema","🟦️typescript"]},"SchemaInvariants":{"description":"🧷️ The value of one x-semio-invariant annotation: the invariants the annotated schema node states, each id unique within the annotation (one id may annotate every node it governs). Read by parseSchemaInvariants (TypeScript) and the schema-mutation-payload-parity lint.","type":"array","minItems":1,"items":{"$ref":"#/$defs/SchemaInvariant"},"x-semio-formats":["🔣️jsonschema","🟦️typescript"]},"FaultNoticeCode":{"description":"📢️ An app fault notice code: three or more dot-separated kebab segments — the app, the area, the refusal (generation3d.gumball.mesh-missing). Read by manifest::is_fault_notice_code (Rust) and isFaultNoticeCode (TypeScript).","type":"string","pattern":"^[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?:\\\\.[a-z][a-z0-9]*(?:-[a-z0-9]+)*){2,}$"},"FaultNoticeText":{"description":"🗣️ One notice text: not blank, each {name} placeholder a param name ([a-z][A-Za-z0-9]*) filled from Fault.params, no other brace. That every cell of a notice names the same placeholders is checked by validate_fault_notices / validateFaultNotices.","allOf":[{"type":"string","pattern":"\\\\S"},{"type":"string","pattern":"^[^{}]*(?:\\\\{[a-z][A-Za-z0-9]*\\\\}[^{}]*)*$"}]},"FaultNoticeLocales":{"description":"🌐️ One notice text per shell locale.","type":"object","additionalProperties":false,"required":["en","de"],"properties":{"en":{"$ref":"#/$defs/FaultNoticeText"},"de":{"$ref":"#/$defs/FaultNoticeText"}}},"FaultNoticeDefinition":{"description":"📢️ One app-declared fault notice (design §20.12, AppDefinition.faultNotices): the code a guest refusal carries and its text in every terminology × locale cell. Codes are unique within an app (validate_fault_notices).","type":"object","additionalProperties":false,"required":["code","label"],"properties":{"code":{"$ref":"#/$defs/FaultNoticeCode"},"label":{"type":"object","additionalProperties":false,"required":["native","reuse"],"properties":{"native":{"$ref":"#/$defs/FaultNoticeLocales"},"reuse":{"$ref":"#/$defs/FaultNoticeLocales"}}}}},"FaultNoticeTable":{"description":"📋️ An app\'s published fault notices, in declaration order.","type":"array","items":{"$ref":"#/$defs/FaultNoticeDefinition"}},"InputUi":{"description":"🎛️ The value of the x-semio-ui annotation on one mutation input (a leaf payload property or the $defs entry it references): UI facts only, never a validation constraint — hard bounds stay in the standard keywords. An outer annotation overrides the one on its $ref target key by key. Read by manifest::mutation_input_defs (Rust) and mutationInputDefs (TypeScript).","type":"object","additionalProperties":false,"properties":{"widget":{"enum":["slider","stepper","dial","toggle","select","segmented","text","multiline","vector","color","reference","hidden"]},"role":{"enum":["value","target","discriminator"]},"label":{"$ref":"#/$defs/InputLabel"},"description":{"$ref":"#/$defs/InputLabel"},"step":{"type":"number","exclusiveMinimum":0},"precision":{"type":"integer","minimum":0,"maximum":15},"softMin":{"type":"number"},"softMax":{"type":"number"},"snaps":{"type":"array","items":{"type":"number"}},"optionSource":{"description":"🗝️ A string choice\'s options when no enum lists them: the KEYS of the object this RFC 6901 pointer template leads to in the document the editor previews; each {field} segment takes the edited payload\'s top-level member of that name — an object\'s key, or, on an array, the record whose own member of that name equals it (/hostSnapshot/widgets/{id}/params). A UI fact only — the payload schema stays open, so the fold decides an unknown key.","type":"object","additionalProperties":false,"required":["snapshot"],"properties":{"snapshot":{"type":"string","pattern":"^/"}}},"valueSource":{"description":"📸️ The document value a command form shows for this input when it opens: an RFC 6901 pointer into the artifact snapshot, where a {argument} segment picks the record of an array whose id equals that argument\'s value. argument names the form argument where it is not the property\'s own name. A UI fact only; a pointer that resolves to nothing leaves the declared default.","type":"object","additionalProperties":false,"required":["snapshot"],"properties":{"snapshot":{"type":"string","pattern":"^/"},"argument":{"type":"string","minLength":1}}},"snapSource":{"oneOf":[{"type":"object","additionalProperties":false,"required":["step"],"properties":{"step":{"const":true}}},{"type":"object","additionalProperties":false,"required":["config"],"properties":{"config":{"type":"string","minLength":1}}},{"type":"object","additionalProperties":false,"required":["snapshot"],"properties":{"snapshot":{"type":"string","pattern":"^(/.*)?$"}}}]},"unit":{"type":"string","minLength":1},"displayUnit":{"type":"string","minLength":1},"displayFactor":{"type":"number","not":{"const":0}},"scale":{"enum":["linear","log"]},"group":{"type":"string","minLength":1},"order":{"type":"integer"},"options":{"type":"object","additionalProperties":{"$ref":"#/$defs/InputLabel"}},"ref":{"type":"object","additionalProperties":false,"properties":{"kind":{"oneOf":[{"type":"string","minLength":1},{"type":"array","minItems":1,"items":{"type":"string","minLength":1}}]},"domain":{"type":"string","minLength":1},"granularity":{"type":"string","minLength":1}}}},"x-semio-formats":["🔣️jsonschema","🟦️typescript"]},"InputLabelGlossary":{"description":"📚️ The framework input-label glossary (🛂️manifest/🔣️input-labels.json): a label in every locale for the most frequent mutation input names, the fallback when an input carries no x-semio-ui.label.","type":"object","additionalProperties":false,"required":["schema","labels"],"properties":{"schema":{"const":"semio.manifest.input-label-glossary/v1"},"labels":{"type":"object","minProperties":200,"additionalProperties":{"$ref":"#/$defs/InputLabelLocales"}}},"x-semio-formats":["🔣️jsonschema","🟦️typescript"]},"InteractionOwner":{"description":"The one slot that owns an interaction domain\'s selection: an app-wide Tool (mode tool or ambient tool) or a window-specific Utility. `broadcast` on the selection spec is peer presence, not window scope.","oneOf":[{"type":"object","additionalProperties":false,"required":["kind","id"],"properties":{"kind":{"const":"tool"},"id":{"type":"string","minLength":1}}},{"type":"object","additionalProperties":false,"required":["kind","id"],"properties":{"kind":{"const":"utility"},"id":{"type":"string","minLength":1}}}]},"PanelSlot":{"description":"The slot a custom panel tab fills: the UI of one app-wide Tool, or the app-wide shell status surface (operation progress and cancellation).","oneOf":[{"type":"object","additionalProperties":false,"required":["kind","id"],"properties":{"kind":{"const":"tool"},"id":{"type":"string","minLength":1}}},{"type":"object","additionalProperties":false,"required":["kind"],"properties":{"kind":{"const":"status"}}}]},"InteractionOwnerDefinition":{"type":"object","additionalProperties":false,"required":["interactionId","owner"],"properties":{"interactionId":{"type":"string","minLength":1},"owner":{"$ref":"#/$defs/InteractionOwner"}}},"PanelSlotDefinition":{"type":"object","additionalProperties":false,"required":["panelTabId","slot"],"properties":{"panelTabId":{"type":"string","minLength":1},"slot":{"$ref":"#/$defs/PanelSlot"}}},"AppScopes":{"description":"Scope declarations of one app. Ambient tools are always-on app-wide Tools that no mode lists.","type":"object","additionalProperties":false,"properties":{"windowCatalogue":{"type":"boolean","description":"The windows\' Actions panels show the grouped catalogue the app publishes with its engagements."},"ambientTools":{"type":"array","items":{"$ref":"#/$defs/ToolDefinition"}},"interactionOwners":{"type":"array","items":{"$ref":"#/$defs/InteractionOwnerDefinition"}},"panelSlots":{"type":"array","items":{"$ref":"#/$defs/PanelSlotDefinition"}}}}}');
const schema$1 = {
  $defs: $defs$1
};
const tagSchema = schema$1.$defs.PluginTags;
const tags = compileJsonSchemaSubset(tagSchema);
function validPluginTags(value) {
  return Array.isArray(value) && value.length <= tagSchema.maxItems && tags.validate(value).length === 0;
}
const $schema = "http://json-schema.org/draft-07/schema#";
const $id = "https://semio.tech/framework/kernel/descriptor-text-policy/v1";
const type = "object";
const additionalProperties = false;
const required = ["version", "maximumBytes", "maximumCodeUnits"];
const properties = { "version": { "const": 1 }, "maximumBytes": { "type": "integer", "minimum": 1, "maximum": 9007199254740991 }, "maximumCodeUnits": { "type": "integer", "minimum": 1, "maximum": 9007199254740991 } };
const $defs = { "PluginDescriptorTextPolicy": { "const": { "version": 1, "maximumBytes": 67108864, "maximumCodeUnits": 16777216 } } };
const schema = {
  $schema,
  $id,
  type,
  additionalProperties,
  required,
  properties,
  $defs
};
const PLUGIN_DESCRIPTOR_TEXT_POLICY = Object.freeze(schema.$defs.PluginDescriptorTextPolicy.const);
class DescriptorTextLimitError extends RangeError {
  constructor(unit) {
    super(`descriptor text exceeds its ${unit} bound`);
    this.name = "DescriptorTextLimitError";
  }
}
async function reportDescriptorProgress(onProgress, signal) {
  signal?.throwIfAborted();
  const progress2 = onProgress();
  if (!signal) {
    await progress2;
    return;
  }
  let refuse;
  const interrupted = new Promise((_, reject) => {
    refuse = reject;
  });
  const abort = () => {
    refuse(signal.reason);
  };
  signal.addEventListener("abort", abort, { once: true });
  try {
    if (signal.aborted) abort();
    await Promise.race([progress2, interrupted]);
    signal.throwIfAborted();
  } catch (error2) {
    signal.throwIfAborted();
    throw error2;
  } finally {
    signal.removeEventListener("abort", abort);
  }
}
async function readDescriptorText(response, onProgress, policy, signal) {
  signal?.throwIfAborted();
  if (validateJsonSchemaSubset(schema, policy).length) throw Error("Invalid descriptor text policy");
  const { maximumBytes, maximumCodeUnits } = policy;
  if (!response.body) return "";
  const reader = response.body.getReader(), decoder = new TextDecoder();
  let text2 = "", bytes = 0;
  const abort = () => {
    void reader.cancel(signal?.reason).catch(() => {
    });
  };
  signal?.addEventListener("abort", abort, { once: true });
  try {
    signal?.throwIfAborted();
    for (; ; ) {
      const { done, value } = await reader.read();
      signal?.throwIfAborted();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maximumBytes) throw new DescriptorTextLimitError("byte");
      const chunk = decoder.decode(value, { stream: true });
      if (chunk.length > maximumCodeUnits - text2.length) throw new DescriptorTextLimitError("code-unit");
      text2 += chunk;
      await reportDescriptorProgress(onProgress, signal);
      signal?.throwIfAborted();
    }
    const tail = decoder.decode();
    if (tail.length > maximumCodeUnits - text2.length) throw new DescriptorTextLimitError("code-unit");
    return text2 + tail;
  } catch (error2) {
    await reader.cancel(error2).catch(() => {
    });
    signal?.throwIfAborted();
    throw error2;
  } finally {
    signal?.removeEventListener("abort", abort);
    reader.releaseLock();
  }
}
const COMPILER_FONTS_DIRECTORY = "🧰️framework/🔨️modules/📚️compiler/🌍️world/🔤️fonts";
const COMPILER_FONT_FILES = ["🧮️LibertinusMath-Regular.otf", "📖️LibertinusSerif-Regular.otf", "🖋️LibertinusSerif-Italic.otf", "⌨️LibertinusMono-Regular.otf", "🔤️NotoColorEmoji-subset.ttf"];
const RUNTIME_ASSET_CHANNELS = [
  { id: "compiler-fonts", route: "/renderer-modules/compiler-fonts", directory: COMPILER_FONTS_DIRECTORY, files: COMPILER_FONT_FILES },
  { id: "canvas-fonts", route: "/renderer-modules/canvas-fonts", directory: "🧰️framework/🔨️modules/🖼️canvas/🖼️assets", files: ["🔤️MapLabelSans.ttf"] },
  { id: "icon-pack", route: "/renderer-modules/icon-pack", directory: "🧰️framework/🔨️modules/🖼️assets/🔣️icons/🤖️generated/🔤️shortcodes", files: ["🔣️.json"] },
  { id: "emoji-fallback", route: "/renderer-modules/emoji-fallback", directory: "🧰️framework/🔨️modules/🖼️assets/🔤️fonts/😀️noto-emoji/🌐️complete/📖️regular", files: ["🔤️outline.ttf"], optional: true }
];
const RUNTIME_ASSET_FILES = RUNTIME_ASSET_CHANNELS.filter(({ optional: optional2 }) => !optional2).flatMap(({ id: id2, route, files }) => files.map((file) => ({ channel: id2, route, file })));
async function installRuntimeAssets(bindings, base, fetchAsset) {
  const install = bindings.semioSetRuntimeAssets;
  if (!install) return false;
  const read = async (route, file) => {
    const url = new URL(`${route}/${encodeURIComponent(file)}`, base).href;
    const response = await fetchAsset(url);
    if (!response.ok) throw new Error(`runtime-assets: ${response.status} for ${url}`);
    return new Uint8Array(await response.arrayBuffer());
  };
  const installOutline = bindings.semioSetEmojiOutlineFace;
  const outline = installOutline ? Promise.all(RUNTIME_ASSET_CHANNELS.filter(({ optional: optional2 }) => optional2).flatMap(({ route, files }) => files.map((file) => read(route, file)))).catch((error2) => {
    console.error(`[runtime-assets] icons beyond the colour emoji face show placeholders: ${error2 instanceof Error ? error2.message : String(error2)}`);
    return [];
  }) : Promise.resolve([]);
  const [math, serif, serifItalic, mono, emoji, labelFont, iconPack] = await Promise.all(RUNTIME_ASSET_FILES.map(({ route, file }) => read(route, file)));
  install(math, serif, serifItalic, mono, emoji, labelFont, iconPack);
  for (const face of await outline) installOutline(face);
  return true;
}
async function installPageRuntimeAssets(bindings) {
  try {
    await installRuntimeAssets(bindings, globalThis.location.href, (url) => fetch(url));
  } catch (error2) {
    console.error(`[runtime-assets] icons and labels will not render: ${error2 instanceof Error ? error2.message : String(error2)}`);
  }
}
const PACKAGE_ASSET_ROUTE = "/renderer-modules/package-assets";
const PACKAGE_ASSET_DIRECTORIES = ["🧰️framework/🔨️modules/🖼️assets/🔤️fonts", ...RUNTIME_ASSET_CHANNELS.map(({ directory }) => directory)];
function packageAssetUrl(name, base) {
  const segments = name.split("/");
  if (segments.some((segment) => segment === "" || segment === "." || segment === "..")) return void 0;
  if (!PACKAGE_ASSET_DIRECTORIES.some((directory) => name.startsWith(directory + "/"))) return void 0;
  return new URL(publishedPageUrl(`${PACKAGE_ASSET_ROUTE}/${segments.map(encodeURIComponent).join("/")}`), base).href;
}
async function sha256Hex(bytes) {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
async function fetchPackageAssets(declared, base, fetchAsset, digest = sha256Hex) {
  const delivered = [];
  for (const declaration of declared) {
    const url = packageAssetUrl(declaration.name, base);
    if (url === void 0) continue;
    const response = await fetchAsset(url);
    if (!response.ok) throw new Error(`package-assets: ${response.status} for ${declaration.name}`);
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength !== declaration.sizeBytes) throw new Error(`package-assets: ${declaration.name} has ${bytes.byteLength} bytes, its declaration says ${declaration.sizeBytes}`);
    const sha256 = await digest(bytes);
    if (sha256 !== declaration.sha256) throw new Error(`package-assets: ${declaration.name} hashes to ${sha256}, its declaration says ${declaration.sha256}`);
    delivered.push([declaration.name, bytes]);
  }
  return delivered;
}
function readPackageAssetDeclarations(descriptor) {
  const raw = descriptor.assets;
  if (raw === void 0) return [];
  if (!Array.isArray(raw)) throw new Error("package-assets: descriptor assets is not a list");
  return raw.map((row) => {
    const candidate = row;
    if (typeof candidate.name !== "string" || candidate.name.length === 0 || typeof candidate.sizeBytes !== "number" || !Number.isSafeInteger(candidate.sizeBytes) || candidate.sizeBytes < 0 || typeof candidate.sha256 !== "string" || !/^[0-9a-f]{64}$/u.test(candidate.sha256)) throw new Error("package-assets: malformed asset declaration");
    return { name: candidate.name, sizeBytes: candidate.sizeBytes, sha256: candidate.sha256 };
  });
}
class PackageComponentError extends Error {
  code;
  constructor(code, message) {
    super(`${code}: ${message}`);
    this.code = code;
    this.name = "PackageComponentError";
  }
}
const PACKAGE_COMPONENT_ID = /^[a-z0-9_-]{1,128}$/u;
const PACKAGE_COMPONENT_MAXIMUM = 64;
function readPackageComponents(descriptor, appIds) {
  const value = descriptor.components;
  if (value === void 0) return null;
  if (!Array.isArray(value) || value.length === 0 || value.length > PACKAGE_COMPONENT_MAXIMUM) throw new PackageComponentError("package-components.shape", `components must list 1 to ${PACKAGE_COMPONENT_MAXIMUM} declarations`);
  const roster = new Set(appIds);
  const byApp = /* @__PURE__ */ new Map();
  const declarations = [];
  for (const row of value) {
    if (row === null || typeof row !== "object" || Array.isArray(row) || Object.keys(row).sort().join(",") !== "apps,id") throw new PackageComponentError("package-components.shape", "a component declaration has exactly id and apps");
    const { id: id2, apps } = row;
    if (typeof id2 !== "string" || !PACKAGE_COMPONENT_ID.test(id2)) throw new PackageComponentError("package-components.id", `component id ${JSON.stringify(id2)} must match ${PACKAGE_COMPONENT_ID.source}`);
    if (declarations.some((declaration) => declaration.id === id2)) throw new PackageComponentError("package-components.duplicate", `component ${id2} is declared twice`);
    if (!Array.isArray(apps) || apps.length === 0 || apps.some((app) => typeof app !== "string")) throw new PackageComponentError("package-components.apps", `component ${id2} must serve at least one app id`);
    for (const app of apps) {
      if (!roster.has(app)) throw new PackageComponentError("package-components.unknown-app", `component ${id2} serves ${app}, which the app roster does not declare`);
      const owner = byApp.get(app);
      if (owner !== void 0) throw new PackageComponentError("package-components.shared-app", `app ${app} belongs to both ${owner} and ${id2}`);
      byApp.set(app, id2);
    }
    declarations.push(Object.freeze({ id: id2, apps: Object.freeze([...apps]) }));
  }
  const unowned = appIds.find((app) => !byApp.has(app));
  if (unowned !== void 0) throw new PackageComponentError("package-components.unowned-app", `app ${unowned} belongs to no component`);
  return Object.freeze({ declarations: Object.freeze(declarations), byApp });
}
function packageComponentForApp(components, appId) {
  if (components === null) return null;
  if (appId === null) return components.declarations[0].id;
  const owner = components.byApp.get(appId);
  if (owner === void 0) throw new PackageComponentError("package-components.unknown-app", `no component serves app ${appId}`);
  return owner;
}
class SemioFaultError extends Error {
  fault;
  constructor(fault) {
    super(fault.message);
    this.name = "SemioFaultError";
    this.fault = fault;
  }
}
PLUGIN_DESCRIPTOR_TEXT_POLICY.maximumCodeUnits;
function descriptorFault(pluginId, code, detail) {
  return new SemioFaultError({ origin: "framework", code, severity: "error", message: `${code}: ${detail}`, scope: { pluginId }, retryable: true });
}
async function fetchDescriptorManifest(pluginId, moduleUrl, signal, onProgress = () => {
}) {
  const { descriptor, manifest } = await fetchDescriptorDocument(pluginId, moduleUrl, signal, onProgress);
  let assets;
  try {
    assets = readPackageAssetDeclarations(descriptor);
  } catch {
    throw descriptorFault(pluginId, "plugin.descriptor-invalid", "malformed package asset declaration");
  }
  if (assets.length > 0) manifestPackageAssets.set(manifest, assets);
  const components = admitPackageComponents(pluginId, descriptor, manifest);
  if (components !== null) manifestPackageComponents.set(manifest, components);
  const memory = readPackageMemory(pluginId, descriptor);
  if (memory !== null) manifestPackageMemory.set(manifest, memory);
  manifestIoEntries.set(manifest, readPackageIoEntries(pluginId, descriptor));
  return manifest;
}
function readPackageIoEntries(pluginId, descriptor) {
  const rows = descriptor.contributions?.ioEntries;
  try {
    return parseIoEntryDescriptors(rows);
  } catch (error2) {
    throw descriptorFault(pluginId, "plugin.descriptor-invalid", `malformed io entry declaration: ${error2 instanceof Error ? error2.message : String(error2)}`);
  }
}
const manifestIoEntries = /* @__PURE__ */ new WeakMap();
function descriptorIoEntries(manifest) {
  return manifestIoEntries.get(manifest) ?? [];
}
function admitPackageComponents(pluginId, descriptor, manifest) {
  try {
    return readPackageComponents(descriptor, manifest.apps.map((app) => app.id));
  } catch (error2) {
    throw descriptorFault(pluginId, "plugin.descriptor-invalid", error2 instanceof PackageComponentError ? error2.message : "malformed package component declaration");
  }
}
function readPackageMemory(pluginId, descriptor) {
  const quotas = descriptor.quotas;
  const rows = [quotas?.memoryBytes, quotas?.minimumMemoryBytes];
  if (rows.every((value) => value === void 0)) return null;
  if (rows.some((value) => value !== void 0 && !(Number.isSafeInteger(value) && value > 0))) throw descriptorFault(pluginId, "plugin.descriptor-invalid", "malformed memory quota");
  return { wantedBytes: rows[0] ?? null, minimumBytes: rows[1] ?? null };
}
const manifestPackageMemory = /* @__PURE__ */ new WeakMap();
function descriptorPackageMemory(manifest) {
  return manifestPackageMemory.get(manifest);
}
const manifestPackageAssets = /* @__PURE__ */ new WeakMap();
const manifestPackageComponents = /* @__PURE__ */ new WeakMap();
function descriptorPackageComponents(manifest) {
  return manifestPackageComponents.get(manifest);
}
function descriptorPackageAssets(manifest) {
  return manifestPackageAssets.get(manifest) ?? [];
}
function pluginDescriptorUrl(moduleUrl) {
  const path = moduleUrl.split(/[?#]/u)[0];
  return path.slice(0, path.lastIndexOf("/") + 1) + "🔣️.json";
}
async function fetchDescriptorDocument(pluginId, moduleUrl, signal, onProgress) {
  signal?.throwIfAborted();
  const descriptorUrl = pluginDescriptorUrl(moduleUrl);
  const fault = (code, detail) => descriptorFault(pluginId, code, detail);
  const response = await fetch(descriptorUrl, signal ? { signal } : void 0);
  try {
    await reportDescriptorProgress(onProgress, signal);
    signal?.throwIfAborted();
    if (!response.ok) throw fault("plugin.descriptor-unavailable", `${descriptorUrl} (HTTP ${response.status})`);
    if (response.headers?.get?.("content-type")?.toLowerCase().includes("text/html")) throw fault("plugin.descriptor-invalid", `${descriptorUrl} returned HTML`);
    let descriptorText;
    try {
      descriptorText = await readDescriptorText(response, onProgress, PLUGIN_DESCRIPTOR_TEXT_POLICY, signal);
    } catch (error2) {
      signal?.throwIfAborted();
      if (error2 instanceof DescriptorTextLimitError) throw fault("plugin.descriptor-oversized", `${descriptorUrl} exceeds its response limit`);
      throw error2;
    }
    signal?.throwIfAborted();
    let descriptor;
    try {
      descriptor = JSON.parse(descriptorText);
    } catch {
      signal?.throwIfAborted();
      throw fault("plugin.descriptor-invalid", `${descriptorUrl} is not JSON`);
    }
    signal?.throwIfAborted();
    const manifest = descriptor && typeof descriptor === "object" && "manifest" in descriptor ? descriptor.manifest : void 0;
    if (!manifest || typeof manifest !== "object" || !("pluginId" in manifest) || typeof manifest.pluginId !== "string") throw fault("plugin.descriptor-invalid", "missing manifest owner");
    if (manifest.pluginId !== pluginId) throw fault("plugin.descriptor-identity-mismatch", `expected ${pluginId}, received ${manifest.pluginId}`);
    if ("tags" in manifest && !validPluginTags(manifest.tags)) throw fault("plugin.descriptor-invalid", "invalid plugin tags");
    if (!("apps" in manifest) || !Array.isArray(manifest.apps)) throw fault("plugin.descriptor-invalid", "missing app roster");
    if (manifest.apps.some((app) => typeof app?.id !== "string" || !app.id.length)) throw fault("plugin.descriptor-invalid", "missing app identity");
    if ("examples" in manifest && Array.isArray(manifest.examples)) {
      for (const row of manifest.examples) if (!row?.dialect) throw fault("plugin.descriptor-invalid", `example ${String(row?.id ?? "?")} misses its dialect`);
    }
    const actionSetFault = actionSetsFault(manifest);
    if (actionSetFault !== void 0) throw fault("plugin.descriptor-invalid", actionSetFault);
    return { descriptor, manifest: resolveManifestActionSets(manifest) };
  } catch (error2) {
    await response.body?.cancel(error2).catch(() => {
    });
    signal?.throwIfAborted();
    throw error2;
  }
}
JSON.stringify(["setContributions", { json: "", unit: 99999, unitCount: 99999 }]).length;
new TextEncoder();
const PROGRAM_CONTRIBUTIONS_INSTALLED_EVENT_V1 = "semio.program-contributions-installed-v1";
function publishProgramContributionsInstalledV1(target, detail) {
  target.dispatchEvent(new CustomEvent(PROGRAM_CONTRIBUTIONS_INSTALLED_EVENT_V1, { detail }));
}
function scopeContributionsJson(loaded, receiverPluginId, consumedTopics) {
  const consumed = new Set(consumedTopics);
  const entries = [];
  for (const entry of loaded) {
    const own = entry.pluginId === receiverPluginId;
    for (const topicContribution of entry.manifest.topicContributions ?? []) {
      if (own || consumed.has(topicContribution.topic)) entries.push({ pluginId: entry.pluginId, topicContribution });
    }
  }
  return JSON.stringify(entries);
}
function consumedTopicsForApp(registry, loaded, receiverPluginId, appId) {
  const receiverRow = registry.find((row) => row.pluginId === receiverPluginId)?.consumes ?? [];
  if (appId === void 0) return receiverRow;
  const owner = loaded.find((entry) => entry.pluginId !== receiverPluginId && (entry.manifest.apps ?? []).some((app) => app.id === appId));
  if (owner === void 0) return receiverRow;
  const allowed = new Set(receiverRow);
  return (registry.find((row) => row.pluginId === owner.pluginId)?.consumes ?? []).filter((topic) => allowed.has(topic));
}
function resolveLayoutForMode(app, modeId) {
  const mode = app.modes.find((entry) => entry.id === modeId);
  if (mode?.layoutId) {
    const named = app.namedLayouts?.find((entry) => entry.id === mode.layoutId);
    if (named) return named.layout;
  }
  return app.defaultLayout;
}
function requiredDependencies(entry) {
  return (entry.dependencies ?? []).filter((dependency) => dependency.activation !== "on-demand");
}
function isActivatedOnDemand(entry) {
  return (entry.activationEvents ?? []).length > 0;
}
function expandPluginRegistry(plugins, primaryPluginId, hostMode = false) {
  if (hostMode || !primaryPluginId?.length) return plugins;
  const primaries = new Set(typeof primaryPluginId === "string" ? [primaryPluginId] : primaryPluginId);
  const byId = new Map(plugins.map((entry) => [entry.pluginId, entry]));
  const primaryEntries = plugins.filter((entry) => primaries.has(entry.pluginId));
  const consumes = new Set(primaryEntries.flatMap((entry) => entry.consumes ?? []));
  const contributorEntries = plugins.filter((entry) => !primaries.has(entry.pluginId) && !isActivatedOnDemand(entry) && (entry.contributes ?? []).some((tag) => consumes.has(tag)));
  const selected = /* @__PURE__ */ new Map();
  const queue = [...primaryEntries, ...contributorEntries];
  for (const entry of queue) selected.set(entry.pluginId, entry);
  for (let index = 0; index < queue.length; index++) {
    const entry = queue[index];
    for (const dependency of requiredDependencies(entry)) {
      if (selected.has(dependency.pluginId)) continue;
      const dependencyEntry = byId.get(dependency.pluginId);
      if (!dependencyEntry) continue;
      selected.set(dependency.pluginId, dependencyEntry);
      queue.push(dependencyEntry);
    }
  }
  return [...selected.values()];
}
function onDemandPluginEntries(plugins, selected) {
  const active = new Set(selected.map((entry) => entry.pluginId));
  const consumed = new Set(selected.flatMap((entry) => entry.consumes ?? []));
  const named = new Set(selected.flatMap((entry) => (entry.dependencies ?? []).filter((dependency) => dependency.activation === "on-demand").map((dependency) => dependency.pluginId)));
  return plugins.filter((entry) => !active.has(entry.pluginId) && (named.has(entry.pluginId) || (entry.contributes ?? []).some((tag) => consumed.has(tag))));
}
function onDemandActivationClosure(plugins, activeIds, pluginId) {
  const byId = new Map(plugins.map((entry) => [entry.pluginId, entry]));
  const order2 = [];
  const visiting = /* @__PURE__ */ new Set();
  const visit = (id2) => {
    if (activeIds.has(id2) || order2.some((entry2) => entry2.pluginId === id2)) return true;
    const entry = byId.get(id2);
    if (!entry || visiting.has(id2)) return false;
    visiting.add(id2);
    for (const dependency of requiredDependencies(entry)) if (!visit(dependency.pluginId)) return false;
    visiting.delete(id2);
    order2.push(entry);
    return true;
  };
  return visit(pluginId) ? order2 : void 0;
}
function dependsOnToPluginDependencies(dependsOn) {
  return dependsOn?.map((pluginId) => ({ pluginId }));
}
const MAX_VERSION_SEGMENT = "18446744073709551615";
function parseVersion(raw) {
  if (!raw) return null;
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(raw.trim());
  if (!match) return null;
  const segments = match.slice(1).map((segment) => segment.replace(/^0+(?=\d)/, ""));
  if (segments.some((segment) => segment.length > MAX_VERSION_SEGMENT.length || segment.length === MAX_VERSION_SEGMENT.length && segment > MAX_VERSION_SEGMENT)) return null;
  return segments.join(".");
}
function parseVersionPin(raw) {
  const match = /^=(\d+\.\d+\.\d+)$/.exec(raw.trim());
  return match ? parseVersion(match[1]) : null;
}
function versionSatisfies(actual, pin) {
  const required2 = parseVersionPin(pin);
  const version = parseVersion(actual);
  return required2 !== null && version === required2;
}
function validatePluginDependencyGraph(nodes) {
  const byId = new Map(nodes.map((node) => [node.pluginId, node]));
  const errors = [];
  for (const node of nodes) {
    for (const dependency of node.dependencies ?? []) {
      const target = byId.get(dependency.pluginId);
      if (!target) {
        errors.push({ code: "transaction.dependency-missing", pluginId: node.pluginId, dependsOn: dependency.pluginId });
        continue;
      }
      if (dependency.version !== void 0 && target.version !== void 0 && !versionSatisfies(target.version, dependency.version)) {
        errors.push({ code: "transaction.version-mismatch", pluginId: node.pluginId, dependsOn: dependency.pluginId, required: dependency.version, actual: target.version });
      }
    }
  }
  return errors;
}
function findCycleMembers(byId, leftover) {
  const visiting = /* @__PURE__ */ new Set();
  const visited = /* @__PURE__ */ new Set();
  const stack = [];
  let cycle = null;
  function visit(id2) {
    if (cycle || !leftover.has(id2) || visited.has(id2)) return;
    if (visiting.has(id2)) {
      const start = stack.indexOf(id2);
      cycle = stack.slice(start);
      return;
    }
    visiting.add(id2);
    stack.push(id2);
    for (const dependency of byId.get(id2)?.dependencies ?? []) {
      if (leftover.has(dependency.pluginId)) visit(dependency.pluginId);
      if (cycle) return;
    }
    stack.pop();
    visiting.delete(id2);
    visited.add(id2);
  }
  for (const id2 of [...leftover].sort()) {
    visit(id2);
    if (cycle) break;
  }
  return cycle ?? [...leftover].sort();
}
function resolvePluginLoadOrder(nodes) {
  const structural = validatePluginDependencyGraph(nodes);
  if (structural.length > 0) return { order: [], errors: structural };
  const byId = new Map(nodes.map((node) => [node.pluginId, node]));
  const indegree = /* @__PURE__ */ new Map();
  const dependents = /* @__PURE__ */ new Map();
  for (const node of nodes) {
    indegree.set(node.pluginId, indegree.get(node.pluginId) ?? 0);
    for (const dependency of node.dependencies ?? []) {
      indegree.set(node.pluginId, (indegree.get(node.pluginId) ?? 0) + 1);
      const list = dependents.get(dependency.pluginId) ?? [];
      list.push(node.pluginId);
      dependents.set(dependency.pluginId, list);
    }
  }
  const order2 = [];
  const remaining = new Map(indegree);
  const queue = [...indegree.entries()].filter(([, count]) => count === 0).map(([id2]) => id2);
  while (queue.length > 0) {
    queue.sort();
    const id2 = queue.shift();
    order2.push(id2);
    for (const dependent of dependents.get(id2) ?? []) {
      const next = (remaining.get(dependent) ?? 0) - 1;
      remaining.set(dependent, next);
      if (next === 0) queue.push(dependent);
    }
  }
  if (order2.length === nodes.length) return { order: order2, errors: [] };
  const leftover = new Set(nodes.map((node) => node.pluginId).filter((id2) => !order2.includes(id2)));
  return { order: [], errors: [{ code: "transaction.cycle", members: findCycleMembers(byId, leftover) }] };
}
function pluginDependents(nodes, pluginId) {
  return nodes.filter((node) => (node.dependencies ?? []).some((dependency) => dependency.pluginId === pluginId)).map((node) => node.pluginId).sort();
}
class PluginGraph {
  nodes;
  constructor(nodes) {
    this.nodes = nodes;
  }
  validate() {
    return validatePluginDependencyGraph(this.nodes);
  }
  loadOrder() {
    return resolvePluginLoadOrder(this.nodes);
  }
  dependents(pluginId) {
    return pluginDependents(this.nodes, pluginId);
  }
  /** 🚫️ Contract freeze §4 rule 5's "unload refused while dependents are loaded" — `loadedIds` is
   * every plugin id currently resident (not merely declared in the graph), so a dependent that was
   * never actually loaded doesn't block `pluginId`'s unload. */
  canUnload(pluginId, loadedIds) {
    return this.dependents(pluginId).every((dependent) => !loadedIds.has(dependent));
  }
}
function orderPluginRegistryEntries(entries) {
  const nodes = entries.map((entry) => ({ pluginId: entry.pluginId, dependencies: entry.dependencies === void 0 ? void 0 : requiredDependencies(entry) }));
  const { order: order2, errors } = new PluginGraph(nodes).loadOrder();
  const byId = new Map(entries.map((entry) => [entry.pluginId, entry]));
  if (errors.length === 0) {
    return { order: order2.map((id2) => byId.get(id2)).filter((entry) => entry !== void 0), errors: [] };
  }
  const blocked = new Set(errors.flatMap((error2) => error2.code === "transaction.cycle" ? error2.members : [error2.pluginId]));
  const remaining = entries.filter((entry) => !blocked.has(entry.pluginId));
  const retried = orderPluginRegistryEntries(remaining);
  return { order: retried.order, errors: [...errors, ...retried.errors] };
}
function resolveLocalizedLabel(label, locale) {
  return label[locale] ?? label.en ?? Object.values(label)[0] ?? "";
}
function pluginGraphErrorMessage(error2, locale) {
  switch (error2.code) {
    case "transaction.dependency-missing":
      return resolveLocalizedLabel(
        {
          en: `Plugin "${error2.pluginId}" needs "${error2.dependsOn}", which is not installed.`,
          de: `Das Plugin „${error2.pluginId}“ benötigt „${error2.dependsOn}“, welches nicht installiert ist.`
        },
        locale
      );
    case "transaction.version-mismatch":
      return resolveLocalizedLabel(
        {
          en: `Plugin "${error2.pluginId}" needs "${error2.dependsOn}" ${error2.required}, but ${error2.actual} is installed.`,
          de: `Das Plugin „${error2.pluginId}“ benötigt „${error2.dependsOn}“ ${error2.required}, installiert ist jedoch ${error2.actual}.`
        },
        locale
      );
    case "transaction.cycle":
      return resolveLocalizedLabel(
        {
          en: `Plugin dependency cycle: ${error2.members.join(" → ")}.`,
          de: `Zyklische Plugin-Abhängigkeit: ${error2.members.join(" → ")}.`
        },
        locale
      );
  }
}
function relayPluginBackboneOutbound(uri, message) {
  pluginBackboneRoutes.get(pluginBackboneDocumentIdFromUri(uri))?.(uri, message);
}
globalThis.__semioMainThreadPluginBackboneOutbound = relayPluginBackboneOutbound;
function pluginBackboneDocumentIdFromUri(uri) {
  return uri.startsWith("actor://") ? uri.slice("actor://".length) : uri;
}
const pluginBackboneRoutes = /* @__PURE__ */ new Map();
new TextEncoder();
new TextDecoder("utf-8", { fatal: true });
const EDIT_MAXIMUM_BYTES = 64 * 1024 * 1024;
function writeVarintU64(out, value) {
  let remaining = value;
  for (; ; ) {
    const byte = remaining & 127;
    remaining = Math.floor(remaining / 128);
    if (remaining === 0) {
      out.push(byte);
      return;
    }
    out.push(byte | 128);
  }
}
function readVarintU64(bytes, pos) {
  let result = 0;
  let shift = 1;
  for (let i = 0; i < 10; i++) {
    const byte = bytes[pos[0]];
    if (byte === void 0) throw new Error("wire frame varint: truncated");
    pos[0] += 1;
    result += (byte & 127) * shift;
    if ((byte & 128) === 0) return result;
    shift *= 128;
  }
  throw new Error("wire frame varint: overlong varint (exceeds 10 bytes)");
}
function writeVarintU64Exact(out, value) {
  if (value < 0n || value > 0xffffffffffffffffn) throw new Error("wire frame varint: u64 range");
  let remaining = value;
  for (; ; ) {
    const byte = Number(remaining & 0x7fn);
    remaining >>= 7n;
    if (remaining === 0n) {
      out.push(byte);
      return;
    }
    out.push(byte | 128);
  }
}
function readVarintU64Exact(bytes, pos) {
  let result = 0n;
  for (let i = 0; i < 10; i++) {
    const byte = bytes[pos[0]];
    if (byte === void 0) throw new Error("wire frame varint: truncated");
    pos[0] += 1;
    result |= BigInt(byte & 127) << BigInt(7 * i);
    if ((byte & 128) === 0) {
      if (result > 0xffffffffffffffffn) throw new Error("wire frame varint: u64 range");
      return result;
    }
  }
  throw new Error("wire frame varint: overlong varint (exceeds 10 bytes)");
}
function writeStr(out, value) {
  const bytes = new TextEncoder().encode(value);
  writeVarintU64(out, bytes.length);
  for (const byte of bytes) out.push(byte);
}
function readStr(bytes, pos) {
  const len = readVarintU64(bytes, pos);
  const slice = bytes.subarray(pos[0], pos[0] + len);
  if (slice.length !== len) throw new Error("wire str: truncated");
  pos[0] += len;
  return new TextDecoder().decode(slice);
}
function writeBytes(out, value) {
  writeVarintU64(out, value.length);
  for (const byte of value) out.push(byte);
}
function readBytes(bytes, pos) {
  const len = readVarintU64(bytes, pos);
  const slice = bytes.subarray(pos[0], pos[0] + len);
  if (slice.length !== len) throw new Error("wire bytes: truncated");
  pos[0] += len;
  return Array.from(slice);
}
function writeBool(out, value) {
  out.push(value ? 1 : 0);
}
function readBool(bytes, pos) {
  const byte = bytes[pos[0]];
  if (byte === void 0) throw new Error("wire bool: truncated");
  pos[0] += 1;
  return byte !== 0;
}
function writeF64(out, value) {
  const buffer = new ArrayBuffer(8);
  new DataView(buffer).setFloat64(0, value, true);
  for (const byte of new Uint8Array(buffer)) out.push(byte);
}
function readF64(bytes, pos) {
  const slice = bytes.subarray(pos[0], pos[0] + 8);
  if (slice.length !== 8) throw new Error("wire f64: truncated");
  pos[0] += 8;
  return new DataView(slice.buffer, slice.byteOffset, 8).getFloat64(0, true);
}
function writeVecBytes(out, values) {
  writeVarintU64(out, values.length);
  for (const value of values) writeBytes(out, value);
}
function readVecBytes(bytes, pos) {
  const count = readVarintU64(bytes, pos);
  const result = [];
  for (let i = 0; i < count; i++) result.push(readBytes(bytes, pos));
  return result;
}
function byteSink(byte, bytes) {
  const varint = (value) => {
    if (typeof value === "number") {
      let remaining = value;
      for (; remaining > 127; remaining = Math.floor(remaining / 128)) byte(remaining % 128 | 128);
      byte(remaining);
    } else {
      let remaining = value;
      for (; remaining > 0x7fn; remaining >>= 7n) byte(Number(remaining & 0x7fn) | 128);
      byte(Number(remaining));
    }
  };
  return { byte, bytes, varint };
}
function matchesEncoding(walk, held) {
  let at = 0;
  let equal = true;
  const byte = (value) => void (equal &&= held[at++] === value);
  walk(byteSink(byte, (value) => {
    for (let index = 0; equal && index < value.length; index++) if (held[at + index] !== value[index]) equal = false;
    at += value.length;
  }));
  return equal && at === held.length;
}
const BYTE_CHUNK_BYTES = 65536;
const BYTE_NODE_CHILDREN = 2048;
const BYTE_FILE_MAXIMUM_BYTES = 2 ** 30;
const ENVELOPE_REFERENCES_MAXIMUM_BYTES = 8192;
const ADDRESS = /^[0-9a-f]{64}$/;
const isByteSize = (size) => Number.isSafeInteger(size) && size >= 1 && size <= BYTE_FILE_MAXIMUM_BYTES;
const isByteReference = (reference) => "byteSize" in reference;
const order = (left, right) => {
  if (left.root !== right.root) return left.root < right.root ? -1 : 1;
  if (isByteReference(left)) return isByteReference(right) ? left.byteSize - right.byteSize : 1;
  return isByteReference(right) ? -1 : left.width !== right.width ? left.width - right.width : left.height - right.height;
};
function storedReferenceLine(references) {
  const sorted = [...references].sort(order).filter((reference, at, all) => at === 0 || order(all[at - 1], reference) !== 0);
  return sorted.length === 0 ? null : sorted.map((reference) => isByteReference(reference) ? `${reference.root}:${reference.byteSize}b` : `${reference.root}:${reference.width}x${reference.height}`).join(",");
}
const ONE = /^([0-9a-f]{64}):(?:([1-9][0-9]{0,9})b|([1-9][0-9]{0,9})x([1-9][0-9]{0,9}))$/;
function parseStoredReferenceLine(line) {
  if (line.length > ENVELOPE_REFERENCES_MAXIMUM_BYTES) return null;
  const references = [];
  for (const text2 of line.split(",")) {
    const match = ONE.exec(text2);
    if (match === null) return null;
    const [, root, size, width, height] = match;
    if (size !== void 0) {
      if (!isByteSize(Number(size))) return null;
      references.push({ root, byteSize: Number(size) });
    } else {
      if (Number(width) > 4294967295 || Number(height) > 4294967295) return null;
      references.push({ root, width: Number(width), height: Number(height) });
    }
  }
  return storedReferenceLine(references) === line ? references : null;
}
const BYTE_FILE_URL_SCHEME = "semio-blob:";
function byteFileUrl(file) {
  const line = byteLink(file) === null ? null : storedReferenceLine([{ root: file.root, byteSize: file.byteSize }]);
  return line === null ? null : BYTE_FILE_URL_SCHEME + line;
}
function parseByteFileUrl(url) {
  if (!url.startsWith(BYTE_FILE_URL_SCHEME)) return null;
  const references = parseStoredReferenceLine(url.slice(BYTE_FILE_URL_SCHEME.length));
  const [first] = references ?? [];
  return references?.length === 1 && isByteReference(first) ? first : null;
}
const span = (level) => BYTE_CHUNK_BYTES * BYTE_NODE_CHILDREN ** level;
const linkOf = (hash, level, byteSize) => level === 0 ? { hash, kind: "chunk", bytes: byteSize } : { hash, kind: "node", level, byteSize };
function byteLink(file) {
  if (!ADDRESS.test(file.root) || !isByteSize(file.byteSize)) return null;
  let level = 0;
  while (span(level) < file.byteSize) level += 1;
  return linkOf(file.root, level, file.byteSize);
}
const hex = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
function checksByteLink(link, bytes) {
  if (link.kind === "node" && (!Number.isSafeInteger(link.level) || link.level < 1 || !isByteSize(link.byteSize) || link.byteSize > span(link.level))) return false;
  const expected2 = link.kind === "chunk" ? link.bytes : Math.ceil(link.byteSize / span(link.level - 1)) * 32;
  return bytes.length === expected2 && blake3Hex(bytes) === link.hash;
}
function nodeChildLink(link, bytes, below, at) {
  const hash = hex(bytes.subarray(at * 32, at * 32 + 32));
  return linkOf(hash, link.level - 1, Math.min(below, link.byteSize - at * below));
}
function byteLinks(link, bytes) {
  if (!checksByteLink(link, bytes)) return null;
  if (link.kind === "chunk") return [];
  const below = span(link.level - 1);
  return Array.from({ length: bytes.length / 32 }, (_, at) => nodeChildLink(link, bytes, below, at));
}
const BYTE_READ_WINDOW = 8;
const refusal = (code, hash) => Object.assign(new Error(`${code}: ${hash}`), { code });
async function readByteFileRange(file, from, to, load, options = {}) {
  const root = byteLink(file);
  if (root === null || !Number.isSafeInteger(from) || !Number.isSafeInteger(to) || from < 0 || from > to || to > file.byteSize) throw refusal("blob.reference-invalid", file.root);
  options.signal?.throwIfAborted();
  const result = new Uint8Array(to - from);
  let read = 0;
  const walk = async (links) => {
    for (let at = 0; at < links.length; at += BYTE_READ_WINDOW) {
      const window2 = links.slice(at, at + BYTE_READ_WINDOW);
      const blobs = await Promise.all(window2.map(async ({ link, offset: offset2 }) => {
        options.signal?.throwIfAborted();
        const bytes = await load(link.hash);
        options.signal?.throwIfAborted();
        if (bytes === void 0) throw refusal("blob.missing", link.hash);
        if (!checksByteLink(link, bytes)) throw refusal("blob.hash-mismatch", link.hash);
        return { link, offset: offset2, bytes };
      }));
      for (const { link, offset: offset2, bytes } of blobs) {
        options.signal?.throwIfAborted();
        if (link.kind === "chunk") {
          const part = bytes.subarray(Math.max(0, from - offset2), Math.min(bytes.length, to - offset2));
          result.set(part, read);
          read += part.length;
          options.progress?.(read, to - from);
        } else {
          const below = span(link.level - 1);
          const first = Math.floor(Math.max(0, from - offset2) / below);
          const end = Math.min(Math.ceil((to - offset2) / below), bytes.length / 32);
          await walk(Array.from({ length: end - first }, (_, index) => {
            const at2 = first + index;
            return { link: nodeChildLink(link, bytes, below, at2), offset: offset2 + at2 * below };
          }));
        }
      }
    }
  };
  if (from < to) await walk([{ link: root, offset: 0 }]);
  options.signal?.throwIfAborted();
  return result;
}
async function readByteFile(file, load, options = {}) {
  return readByteFileRange(file, 0, file.byteSize, load, options);
}
const BYTE_WRITE_WINDOW = 64;
async function writeByteFile(byteSize, read, store, options = {}) {
  if (!isByteSize(byteSize)) throw refusal("blob.reference-invalid", String(byteSize));
  const blob = (bytes) => ({ hash: blake3Hex(bytes), bytes });
  let layer = [];
  for (let from = 0; from < byteSize; from += BYTE_WRITE_WINDOW * BYTE_CHUNK_BYTES) {
    options.signal?.throwIfAborted();
    const to = Math.min(byteSize, from + BYTE_WRITE_WINDOW * BYTE_CHUNK_BYTES), window2 = await read(from, to);
    if (window2.length !== to - from) throw refusal("blob.missing", String(from));
    const chunks = Array.from({ length: Math.ceil(window2.length / BYTE_CHUNK_BYTES) }, (_, at) => blob(window2.subarray(at * BYTE_CHUNK_BYTES, (at + 1) * BYTE_CHUNK_BYTES)));
    await store(chunks);
    layer.push(...chunks.map((chunk) => chunk.hash));
    options.progress?.(to, byteSize);
  }
  while (layer.length > 1) {
    options.signal?.throwIfAborted();
    const nodes = Array.from(
      { length: Math.ceil(layer.length / BYTE_NODE_CHILDREN) },
      (_, at) => blob(Uint8Array.from(layer.slice(at * BYTE_NODE_CHILDREN, (at + 1) * BYTE_NODE_CHILDREN).join("").match(/../g), (pair) => Number.parseInt(pair, 16)))
    );
    await store(nodes);
    layer = nodes.map((node) => node.hash);
  }
  return { root: layer[0], byteSize };
}
const MUTATION_DAG_CAPACITY = 8192;
const MUTATION_DAG_IDENTIFIER_BYTES = 256;
const DOCUMENT_BACKBONE_BATCH_LIMITS = {
  maximumBytes: EDIT_MAXIMUM_BYTES,
  maximumEnvelopes: MUTATION_DAG_CAPACITY,
  maximumDependenciesPerEnvelope: MUTATION_DAG_CAPACITY,
  maximumTotalDependencies: MUTATION_DAG_CAPACITY,
  maximumTargetSegmentsPerEnvelope: MUTATION_DAG_CAPACITY,
  maximumTotalTargetSegments: MUTATION_DAG_CAPACITY,
  maximumIdentifierBytes: MUTATION_DAG_IDENTIFIER_BYTES,
  maximumSchemaBytes: MUTATION_DAG_IDENTIFIER_BYTES,
  maximumPayloadBytes: EDIT_MAXIMUM_BYTES
};
const DOCUMENT_BACKBONE_OPERATION_MAXIMUM_PAYLOAD_BYTES = EDIT_MAXIMUM_BYTES;
class DocumentBackboneBatchError extends Error {
  outcome;
  reason;
  constructor(outcome, reason) {
    super(`document backbone batch: ${reason}`);
    this.name = "DocumentBackboneBatchError";
    this.outcome = outcome;
    this.reason = reason;
  }
}
const U64_MAXIMUM = 0xffffffffffffffffn;
function documentBackboneBatchLimit(name, value, maximum) {
  if (!Number.isSafeInteger(value) || value < 0 || value > maximum) throw new Error(`document backbone batch: invalid ${name}`);
  return value;
}
function normalizedDocumentBackboneBatchLimits(limits, ceiling) {
  return {
    maximumBytes: documentBackboneBatchLimit("maximumBytes", limits.maximumBytes, ceiling.maximumBytes),
    maximumEnvelopes: documentBackboneBatchLimit("maximumEnvelopes", limits.maximumEnvelopes, MUTATION_DAG_CAPACITY),
    maximumDependenciesPerEnvelope: documentBackboneBatchLimit("maximumDependenciesPerEnvelope", limits.maximumDependenciesPerEnvelope, MUTATION_DAG_CAPACITY),
    maximumTotalDependencies: documentBackboneBatchLimit("maximumTotalDependencies", limits.maximumTotalDependencies, MUTATION_DAG_CAPACITY),
    maximumTargetSegmentsPerEnvelope: documentBackboneBatchLimit("maximumTargetSegmentsPerEnvelope", limits.maximumTargetSegmentsPerEnvelope, MUTATION_DAG_CAPACITY),
    maximumTotalTargetSegments: documentBackboneBatchLimit("maximumTotalTargetSegments", limits.maximumTotalTargetSegments, MUTATION_DAG_CAPACITY),
    maximumIdentifierBytes: documentBackboneBatchLimit("maximumIdentifierBytes", limits.maximumIdentifierBytes, MUTATION_DAG_IDENTIFIER_BYTES),
    maximumSchemaBytes: documentBackboneBatchLimit("maximumSchemaBytes", limits.maximumSchemaBytes, MUTATION_DAG_IDENTIFIER_BYTES),
    maximumPayloadBytes: documentBackboneBatchLimit("maximumPayloadBytes", limits.maximumPayloadBytes, ceiling.maximumPayloadBytes)
  };
}
function walkDocumentBackboneBatch(envelopes, out) {
  const encoder2 = new TextEncoder();
  const u64 = (value) => {
    if (value < 0n || value > U64_MAXIMUM) throw new Error("document backbone batch: invalid u64");
    out.varint(value);
  };
  const blob = (value) => {
    out.varint(value.length);
    out.bytes(value);
  };
  const text2 = (value) => blob(encoder2.encode(value));
  out.varint(envelopes.length);
  for (const envelope of envelopes) {
    text2(envelope.mutation_id);
    text2(envelope.document_id);
    text2(envelope.actor);
    out.varint(envelope.dependencies.length);
    for (const dependency of envelope.dependencies) text2(dependency);
    if (envelope.observed === null) out.varint(0);
    else {
      out.varint(1);
      text2(envelope.observed);
    }
    out.varint(envelope.target.length);
    for (const segment of envelope.target) text2(segment);
    text2(envelope.diff.schema);
    blob(envelope.diff.payload);
    text2(envelope.inverse.schema);
    blob(envelope.inverse.payload);
    u64(envelope.timestamp.actor);
    u64(envelope.timestamp.physical_ms);
    u64(envelope.timestamp.logical);
    u64((envelope.transaction === null ? 0n : 1n) | (envelope.verb === null ? 0n : 2n) | (envelope.line === null ? 0n : 4n) | (envelope.references === void 0 ? 0n : 8n));
    if (envelope.transaction !== null) {
      text2(envelope.transaction.id);
      text2(envelope.transaction.tool);
    }
    if (envelope.verb !== null) text2(envelope.verb);
    if (envelope.line !== null) text2(envelope.line);
    if (envelope.references !== void 0) text2(envelope.references);
  }
}
function readDocumentBackboneEnvelopeBatchAtExact(bytes, initialPosition, suppliedLimits, terminal, ceiling = DOCUMENT_BACKBONE_BATCH_LIMITS, operationMaximum = DOCUMENT_BACKBONE_OPERATION_MAXIMUM_PAYLOAD_BYTES) {
  const limits = normalizedDocumentBackboneBatchLimits(suppliedLimits, ceiling);
  if (!(bytes instanceof Uint8Array)) throw new DocumentBackboneBatchError("malformed", "byte-array");
  if (!Number.isSafeInteger(initialPosition) || initialPosition < 0 || initialPosition > bytes.length) throw new DocumentBackboneBatchError("malformed", "position");
  if (bytes.length - initialPosition > limits.maximumBytes) throw new DocumentBackboneBatchError("limit", "batch-bytes");
  const maximumPosition = Math.min(bytes.length, initialPosition + limits.maximumBytes);
  const position = [initialPosition];
  const readU64 = () => {
    const start = position[0];
    let value = 0n;
    for (let index = 0; index < 10; index++) {
      if (position[0] >= maximumPosition && maximumPosition < bytes.length) throw new DocumentBackboneBatchError("limit", "batch-bytes");
      const byte = bytes[position[0]];
      if (byte === void 0) throw new DocumentBackboneBatchError("malformed", "truncated");
      position[0] += 1;
      const payload = BigInt(byte & 127);
      if (index === 9 && ((byte & 128) !== 0 || payload > 1n)) throw new DocumentBackboneBatchError("malformed", "u64-overflow");
      value |= payload << BigInt(index * 7);
      if ((byte & 128) === 0) {
        if (position[0] - start > 1 && payload === 0n) throw new DocumentBackboneBatchError("malformed", "nonminimal-varint");
        return value;
      }
    }
    throw new DocumentBackboneBatchError("malformed", "u64-overflow");
  };
  const readCount = (maximum, reason) => {
    const value = readU64();
    if (value > BigInt(maximum)) throw new DocumentBackboneBatchError("limit", reason);
    return Number(value);
  };
  const readBytes2 = (maximum, reason) => {
    const length = readCount(maximum, reason);
    if (length > maximumPosition - position[0]) {
      if (maximumPosition < bytes.length) throw new DocumentBackboneBatchError("limit", "batch-bytes");
      throw new DocumentBackboneBatchError("malformed", "truncated");
    }
    const value = bytes.slice(position[0], position[0] + length);
    position[0] += length;
    return value;
  };
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const readText = (maximum, reason) => {
    try {
      return decoder.decode(readBytes2(maximum, reason));
    } catch (error2) {
      if (error2 instanceof DocumentBackboneBatchError) throw error2;
      throw new DocumentBackboneBatchError("malformed", "utf8");
    }
  };
  const envelopeCount = readCount(limits.maximumEnvelopes, "envelopes");
  const envelopes = [];
  let totalDependencies = 0;
  let totalTargetSegments = 0;
  let totalPayloadBytes = 0;
  for (let envelopeIndex = 0; envelopeIndex < envelopeCount; envelopeIndex++) {
    const mutation_id = readText(limits.maximumIdentifierBytes, "identifier-bytes");
    const document_id = readText(limits.maximumIdentifierBytes, "identifier-bytes");
    const actor = readText(limits.maximumIdentifierBytes, "identifier-bytes");
    const dependencyCount = readCount(limits.maximumDependenciesPerEnvelope, "dependencies");
    if (dependencyCount > limits.maximumTotalDependencies - totalDependencies) throw new DocumentBackboneBatchError("limit", "dependencies");
    totalDependencies += dependencyCount;
    const dependencies = [];
    for (let dependencyIndex = 0; dependencyIndex < dependencyCount; dependencyIndex++) dependencies.push(readText(limits.maximumIdentifierBytes, "identifier-bytes"));
    const observedFlag = readU64();
    if (observedFlag > 1n) throw new DocumentBackboneBatchError("malformed", "observed-flag");
    const observed = observedFlag === 1n ? readText(limits.maximumIdentifierBytes, "identifier-bytes") : null;
    const targetCount = readCount(limits.maximumTargetSegmentsPerEnvelope, "target-segments");
    if (targetCount > limits.maximumTotalTargetSegments - totalTargetSegments) throw new DocumentBackboneBatchError("limit", "target-segments");
    totalTargetSegments += targetCount;
    const target = [];
    for (let segmentIndex = 0; segmentIndex < targetCount; segmentIndex++) target.push(readText(limits.maximumIdentifierBytes, "identifier-bytes"));
    const diffSchema = readText(limits.maximumSchemaBytes, "schema-bytes");
    const rowBytes = Math.min(operationMaximum, limits.maximumPayloadBytes - totalPayloadBytes);
    const diffPayload = readBytes2(rowBytes, "payload-bytes");
    totalPayloadBytes += diffPayload.length;
    const inverseSchema = readText(limits.maximumSchemaBytes, "schema-bytes");
    const inversePayload = readBytes2(rowBytes - diffPayload.length, "payload-bytes");
    totalPayloadBytes += inversePayload.length;
    const timestamp = { actor: readU64(), physical_ms: readU64(), logical: readU64() };
    const flags = readU64();
    if (flags > 0b1111n) throw new DocumentBackboneBatchError("malformed", "trailing-flags");
    const transaction = (flags & 0b01n) !== 0n ? { id: readText(limits.maximumIdentifierBytes, "identifier-bytes"), tool: readText(limits.maximumIdentifierBytes, "identifier-bytes") } : null;
    const verb = (flags & 0b10n) !== 0n ? readText(limits.maximumIdentifierBytes, "identifier-bytes") : null;
    const line = (flags & 0b100n) !== 0n ? readText(limits.maximumIdentifierBytes, "identifier-bytes") : null;
    const references = (flags & 0b1000n) !== 0n ? readText(ENVELOPE_REFERENCES_MAXIMUM_BYTES, "reference-bytes") : null;
    if (references !== null && parseStoredReferenceLine(references) === null) throw new DocumentBackboneBatchError("malformed", "references");
    envelopes.push({
      mutation_id,
      document_id,
      actor,
      dependencies,
      observed,
      target,
      diff: { schema: diffSchema, payload: diffPayload },
      inverse: { schema: inverseSchema, payload: inversePayload },
      timestamp,
      transaction,
      verb,
      line,
      ...references === null ? {} : { references }
    });
  }
  if (position[0] !== bytes.length) throw new DocumentBackboneBatchError("malformed", "trailing-bytes");
  if (!matchesEncoding((out) => walkDocumentBackboneBatch(envelopes, out), bytes.subarray(initialPosition, position[0]))) throw new DocumentBackboneBatchError("malformed", "noncanonical");
  return { envelopes, position: position[0] };
}
function decodeLocalDocumentBackboneBatch(bytes) {
  return readDocumentBackboneEnvelopeBatchAtExact(bytes, 0, DOCUMENT_BACKBONE_BATCH_LIMITS, true, DOCUMENT_BACKBONE_BATCH_LIMITS, DOCUMENT_BACKBONE_BATCH_LIMITS.maximumPayloadBytes).envelopes;
}
({
  ...DOCUMENT_BACKBONE_BATCH_LIMITS
});
function findPlaygroundVariant(catalog, playgroundPluginId) {
  return catalog.playgrounds.find((entry) => entry.variant === playgroundPluginId || entry.aliases.includes(playgroundPluginId));
}
function resolvePluginRegistryId(catalog, playgroundPluginId) {
  return findPlaygroundVariant(catalog, playgroundPluginId)?.pluginId ?? playgroundPluginId;
}
function resolvePlaygroundDefaultAppId(catalog, playgroundPluginId) {
  return findPlaygroundVariant(catalog, playgroundPluginId)?.app;
}
function pluginRegistryEntryOf(catalog, target) {
  return {
    pluginId: target.pluginId,
    moduleUrl: target.role === "extension" ? catalog.extensionModuleUrl(target.pluginId) : catalog.moduleUrl(target.pluginId),
    contributes: target.contributes,
    consumes: target.consumes,
    activationEvents: target.activationEvents,
    ...target.tags === void 0 ? {} : { tags: target.tags },
    dependencies: dependsOnToPluginDependencies(target.dependsOn)
  };
}
function catalogPluginRegistryEntries(catalog) {
  return [...catalog.plugins, ...catalog.extensions].map((target) => pluginRegistryEntryOf(catalog, target));
}
function deferredPluginEntries(catalog, boot) {
  return onDemandPluginEntries(catalogPluginRegistryEntries(catalog), boot).filter(isActivatedOnDemand);
}
const PLUGIN_GRAPH_CHUNK_ROWS = 16;
class PlaygroundBootPlanner {
  catalog;
  variant;
  targets;
  defaultAppId;
  registryPluginId;
  hostMode;
  rows = [];
  reused;
  cursor = 0;
  phase = "rows";
  expanded = [];
  order = [];
  errors = [];
  constructor(catalog, variant, session, registrySelection = "variant") {
    this.catalog = catalog;
    this.variant = variant;
    this.defaultAppId = resolvePlaygroundDefaultAppId(catalog, variant);
    this.registryPluginId = resolvePluginRegistryId(catalog, variant);
    this.hostMode = registrySelection === "all" || resolvePluginHostConfig(catalog, variant) !== void 0;
    this.targets = [...catalog.plugins, ...catalog.extensions];
    if (session?.variant === variant) {
      this.reused = { variant, defaultAppId: session.defaultAppId ?? this.defaultAppId, plugins: session.plugins, dependencyErrors: [] };
      this.phase = "done";
    }
  }
  /** 🏷️ The chunk `step()` will perform next, as a boot-progress stage id. */
  stage() {
    return this.phase === "rows" ? `plugin-graph:rows ${Math.min(this.cursor + PLUGIN_GRAPH_CHUNK_ROWS, this.targets.length)}/${this.targets.length}` : `plugin-graph:${this.phase}`;
  }
  /** 🧮️ How far the plan is, in `[0, 1]` — a boot-progress share, not a fuel reading. */
  completion() {
    if (this.phase === "done") return 1;
    if (this.phase === "rows") return this.targets.length === 0 ? 0.8 : this.cursor / this.targets.length * 0.8;
    return this.phase === "closure" ? 0.85 : 0.95;
  }
  /** ⏭️ Performs ONE chunk and answers whether the plan needs more. Never throws: a dependency
   * fault leaves its entry out of the plan and is reported through `dependencyErrors`. */
  step() {
    if (this.phase === "rows") {
      const end = Math.min(this.cursor + PLUGIN_GRAPH_CHUNK_ROWS, this.targets.length);
      for (; this.cursor < end; this.cursor++) {
        this.rows.push(pluginRegistryEntryOf(this.catalog, this.targets[this.cursor]));
      }
      if (this.cursor >= this.targets.length) this.phase = "closure";
      return true;
    }
    if (this.phase === "closure") {
      const guests = findPlaygroundVariant(this.catalog, this.variant)?.guests;
      this.expanded = guests ? expandPluginRegistry(this.rows, [this.registryPluginId, ...guests]) : expandPluginRegistry(this.rows, this.hostMode ? void 0 : this.registryPluginId, this.hostMode);
      this.phase = "order";
      return true;
    }
    if (this.phase === "order") {
      const resolved = orderPluginRegistryEntries(this.expanded);
      this.order = resolved.order;
      this.errors = resolved.errors;
      this.phase = "done";
      return false;
    }
    return false;
  }
  /** 🏁️ The finished plan. Drives any remaining chunks itself, so a caller that stops slicing
   * still gets a complete plan. */
  finish() {
    while (this.phase !== "done") this.step();
    return this.reused ?? { variant: this.variant, defaultAppId: this.defaultAppId, plugins: this.order, dependencyErrors: this.errors };
  }
}
function resolvePlaygroundBoot(catalog, variant, session) {
  return new PlaygroundBootPlanner(catalog, variant, session).finish();
}
function resolvePluginHostConfig(catalog, playgroundPluginId) {
  const variant = findPlaygroundVariant(catalog, playgroundPluginId);
  if (variant?.app !== void 0) return void 0;
  const registryId = variant?.pluginId ?? playgroundPluginId;
  return catalog.hosts.find((entry) => entry.pluginId === registryId);
}
let queueTask;
let ownersOf;
let closeOwner;
let beginEdit;
let beginRead;
const MIN_STEP_BYTES = 256;
const idle = (kind2) => ({ kind: kind2, items: 0, bytes: 0 });
const pending = (bytes) => ({ kind: "pending", items: 1, bytes });
const admitted = (grant) => grant.maxItems >= 1 && grant.maxBytes >= MIN_STEP_BYTES;
function idKey(id2) {
  if (!Number.isSafeInteger(id2) || id2 < 0) throw new RangeError("Numeric index IDs must be nonnegative safe integers");
  return { high: 0, low: id2 === 0 ? 0 : id2 };
}
function compare(a, b) {
  return a.high < b.high ? -1 : a.high > b.high ? 1 : a.low < b.low ? -1 : a.low > b.low ? 1 : 0;
}
function nextOrdinal(key) {
  if (key.low < Number.MAX_SAFE_INTEGER) return { high: key.high, low: key.low + 1 };
  if (key.high === Number.MAX_SAFE_INTEGER) throw new RangeError("Numeric index insertion ordinal exhausted");
  return { high: key.high + 1, low: 0 };
}
function retain(node) {
  if (node) {
    checkReferences(node, 1);
    node.refs++;
  }
  return node;
}
function checkReferences(owner, count) {
  if (!Number.isSafeInteger(owner.refs) || owner.refs < 1 || owner.refs > Number.MAX_SAFE_INTEGER - count) throw new RangeError("Numeric index reference capacity exhausted");
}
function valueEntry(node) {
  if (!node.entry || node.refs < 1) throw new Error("Retired numeric index node");
  return node.entry;
}
function entryValue(entry) {
  if (!entry.payload) throw new Error("Retired numeric index payload");
  return entry.payload.value;
}
class NumericIndexRetirement {
  #head = null;
  constructor() {
    Object.freeze(this);
  }
  static {
    queueTask = (owner, task) => owner.#enqueue(task);
  }
  #enqueue(task) {
    if (task) this.#head = { task, next: this.#head };
  }
  terminalIsEmpty() {
    return this.#head === null;
  }
  advance(grant) {
    if (!this.#head) return idle("complete");
    if (!admitted(grant)) return idle("blocked");
    const cell = this.#head;
    this.#head = cell.next;
    cell.next = null;
    const task = cell.task;
    cell.task = null;
    if (task.kind === "allocation") {
      const bytes = task.allocation.closeStep(this);
      if (!task.allocation.terminalIsEmpty()) this.#enqueue(task);
      return pending(bytes + 24);
    }
    if (task.kind === "frame") {
      const frame = task.frame;
      const next = frame.next;
      frame.node = null;
      frame.next = null;
      if (next) this.#enqueue({ kind: "frame", frame: next });
      return pending(64);
    }
    if (task.kind === "entry") {
      const entry2 = task.entry;
      if (--entry2.refs < 0) throw new Error("Numeric index entry released twice");
      if (entry2.refs !== 0) return pending(24);
      const value = entryValue(entry2);
      entry2.payload = null;
      return { kind: "retired", value, items: 1, bytes: 40 };
    }
    const node = task.node;
    if (--node.refs < 0) throw new Error("Numeric index node released twice");
    if (node.refs !== 0) return pending(24);
    const left = node.left;
    const right = node.right;
    const entry = node.entry;
    node.left = null;
    node.right = null;
    node.entry = null;
    if (entry) this.#enqueue({ kind: "entry", entry });
    if (right) this.#enqueue({ kind: "node", node: right });
    if (left) this.#enqueue({ kind: "node", node: left });
    return pending(128);
  }
}
function allocationNode(key, entry, left, right) {
  return { key, entry, left, right, built: null, allocated: false };
}
class TreeAllocation {
  #reservations = [];
  #slot = 0;
  #scan = 0;
  #target = null;
  #reserved = false;
  #allocated = 0;
  #closed = false;
  nodes;
  constructor(nodes) {
    this.nodes = nodes;
  }
  advance() {
    if (!this.#reserved) {
      if (this.#target) {
        const reservation = this.#reservations[this.#scan];
        if (!reservation) {
          this.#reservations.push({ owner: this.#target, count: 1 });
          this.#target = null;
          this.#scan = 0;
          return 40;
        }
        if (reservation.owner === this.#target) {
          reservation.count++;
          this.#target = null;
          this.#scan = 0;
        } else this.#scan++;
        return 24;
      }
      if (this.#slot < this.nodes.length * 3) {
        const spec2 = this.nodes[Math.floor(this.#slot / 3)];
        const value = this.#slot % 3 === 0 ? spec2.entry : this.#slot % 3 === 1 ? spec2.left : spec2.right;
        this.#slot++;
        if (value !== null && typeof value !== "number") this.#target = value;
        return 32;
      }
      for (const reservation of this.#reservations) checkReferences(reservation.owner, reservation.count);
      for (const reservation of this.#reservations) reservation.owner.refs += reservation.count;
      this.#reserved = true;
      return 32 + this.#reservations.length * 16;
    }
    if (this.#allocated === this.nodes.length) return 0;
    const spec = this.nodes[this.#allocated];
    const take = (child) => {
      if (typeof child !== "number") return child;
      const source = this.nodes[child];
      const result = source.built;
      source.built = null;
      return result;
    };
    const left = take(spec.left);
    const right = take(spec.right);
    spec.built = { refs: 1, key: spec.key, height: 1 + Math.max(left?.height ?? 0, right?.height ?? 0), left, right, entry: spec.entry };
    spec.allocated = true;
    this.#allocated++;
    return 96;
  }
  get ready() {
    return this.#reserved && this.#allocated === this.nodes.length;
  }
  get reservationsReady() {
    return this.#target === null && this.#slot === this.nodes.length * 3;
  }
  takeRoot() {
    if (!this.ready) throw new Error("Numeric allocation is incomplete");
    const last = this.nodes[this.nodes.length - 1];
    if (!last.built) throw new Error("Numeric allocation already transferred");
    const root = last.built;
    last.built = null;
    return root;
  }
  closeStep(retirement2) {
    this.#target = null;
    const spec = this.nodes.pop();
    if (spec) {
      if (spec.built) queueTask(retirement2, { kind: "node", node: spec.built });
      if (this.#reserved && !spec.allocated) {
        queueTask(retirement2, { kind: "entry", entry: spec.entry });
        if (spec.left !== null && typeof spec.left !== "number") queueTask(retirement2, { kind: "node", node: spec.left });
        if (spec.right !== null && typeof spec.right !== "number") queueTask(retirement2, { kind: "node", node: spec.right });
      }
      spec.built = null;
      return 136;
    }
    if (this.#reservations.length) {
      this.#reservations.pop();
      return 24;
    }
    this.#closed = true;
    return 16;
  }
  terminalIsEmpty() {
    return this.#closed;
  }
}
function balancedAllocation(key, entry, left, right) {
  const balance = (left?.height ?? 0) - (right?.height ?? 0);
  if (balance > 1 && left) {
    if ((left.left?.height ?? 0) >= (left.right?.height ?? 0)) return new TreeAllocation([allocationNode(key, entry, left.right, right), allocationNode(left.key, valueEntry(left), left.left, 0)]);
    const pivot = left.right;
    return new TreeAllocation([allocationNode(left.key, valueEntry(left), left.left, pivot.left), allocationNode(key, entry, pivot.right, right), allocationNode(pivot.key, valueEntry(pivot), 0, 1)]);
  }
  if (balance < -1 && right) {
    if ((right.right?.height ?? 0) >= (right.left?.height ?? 0)) return new TreeAllocation([allocationNode(key, entry, left, right.left), allocationNode(right.key, valueEntry(right), 0, right.right)]);
    const pivot = right.left;
    return new TreeAllocation([allocationNode(key, entry, left, pivot.left), allocationNode(right.key, valueEntry(right), pivot.right, right.right), allocationNode(pivot.key, valueEntry(pivot), 0, 1)]);
  }
  return new TreeAllocation([allocationNode(key, entry, left, right)]);
}
class TreeEdit {
  #scan;
  #path = null;
  #successorPath = null;
  #target = null;
  #replacement = null;
  #replacementKey = null;
  #work = null;
  #phase = "search";
  #allocation = null;
  key;
  entry;
  retirement;
  constructor(root, key, entry, retirement2) {
    this.key = key;
    this.entry = entry;
    this.retirement = retirement2;
    this.#scan = root;
  }
  #replaceWork(node) {
    if (this.#work) queueTask(this.retirement, { kind: "node", node: this.#work });
    this.#work = node;
  }
  advance() {
    if (this.#phase === "ready" || this.#phase === "closed") return 0;
    if (this.#allocation) {
      if (!this.#allocation.ready) return this.#allocation.advance();
      const allocation2 = this.#allocation;
      this.#allocation = null;
      this.#replaceWork(allocation2.takeRoot());
      queueTask(this.retirement, { kind: "allocation", allocation: allocation2 });
      return 64;
    }
    if (this.#phase === "search") {
      const node = this.#scan;
      if (!node) {
        if (this.entry) this.#allocation = balancedAllocation(this.key, this.entry, null, null);
        this.#phase = "rebuild";
      } else {
        const order2 = compare(this.key, node.key);
        if (order2 !== 0) {
          this.#path = { node, right: order2 > 0, next: this.#path };
          this.#scan = order2 > 0 ? node.right : node.left;
        } else if (this.entry) {
          this.#allocation = balancedAllocation(this.key, this.entry, node.left, node.right);
          this.#scan = null;
          this.#phase = "rebuild";
        } else if (!node.left || !node.right) {
          this.#work = retain(node.left ?? node.right);
          this.#scan = null;
          this.#phase = "rebuild";
        } else {
          this.#target = node;
          this.#scan = node.right;
          this.#phase = "successor";
        }
      }
      return 112;
    }
    if (this.#phase === "successor") {
      const node = this.#scan;
      if (node.left) {
        this.#successorPath = { node, right: false, next: this.#successorPath };
        this.#scan = node.left;
      } else {
        this.#replacement = valueEntry(node);
        this.#replacementKey = node.key;
        this.#work = retain(node.right);
        this.#scan = null;
        this.#phase = "successor-rebuild";
      }
      return 48;
    }
    if (this.#phase === "successor-rebuild") {
      const frame2 = this.#successorPath;
      if (frame2) {
        const node = frame2.node;
        this.#successorPath = frame2.next;
        frame2.next = null;
        frame2.node = null;
        this.#allocation = balancedAllocation(node.key, valueEntry(node), this.#work, node.right);
      } else {
        this.#allocation = balancedAllocation(this.#replacementKey, this.#replacement, this.#target.left, this.#work);
        this.#target = null;
        this.#replacement = null;
        this.#replacementKey = null;
        this.#phase = "rebuild";
      }
      return 240;
    }
    const frame = this.#path;
    if (frame) {
      const node = frame.node;
      this.#path = frame.next;
      frame.next = null;
      frame.node = null;
      this.#allocation = balancedAllocation(node.key, valueEntry(node), frame.right ? node.left : this.#work, frame.right ? this.#work : node.right);
    } else this.#phase = "ready";
    return 240;
  }
  get ready() {
    return this.#phase === "ready";
  }
  takeRoot() {
    if (!this.ready) throw new Error("Numeric tree edit is not ready");
    const root = this.#work;
    this.#work = null;
    this.#phase = "closed";
    return root;
  }
  closeInto(retirement2) {
    if (this.#work) queueTask(retirement2, { kind: "node", node: this.#work });
    if (this.#path) queueTask(retirement2, { kind: "frame", frame: this.#path });
    if (this.#successorPath) queueTask(retirement2, { kind: "frame", frame: this.#successorPath });
    if (this.#allocation) queueTask(retirement2, { kind: "allocation", allocation: this.#allocation });
    this.#allocation = null;
    this.#work = null;
    this.#path = null;
    this.#successorPath = null;
    this.#target = null;
    this.#replacement = null;
    this.#replacementKey = null;
    this.#scan = null;
    this.#phase = "closed";
  }
}
let adopt;
class NumericIndex {
  #owners;
  constructor(owners) {
    this.#owners = owners;
    Object.freeze(this);
  }
  static {
    adopt = (owners) => new NumericIndex(owners);
    ownersOf = (index) => index.#live();
    closeOwner = (index, retirement2) => index.#closeInto(retirement2);
  }
  static empty(firstOrdinal = { high: 0, low: 0 }) {
    idKey(firstOrdinal.high);
    idKey(firstOrdinal.low);
    return new NumericIndex({ ids: null, order: null, size: 0, next: { high: firstOrdinal.high, low: firstOrdinal.low } });
  }
  #live() {
    if (!this.#owners) throw new Error("Numeric index owner is closed");
    return this.#owners;
  }
  get size() {
    return this.#live().size;
  }
  terminalIsEmpty() {
    return this.#owners === null;
  }
  nextOrdinal() {
    const next = this.#live().next;
    return { high: next.high, low: next.low };
  }
  capture() {
    const source = this.#live();
    this.#checkCaptureCapacity();
    return adopt({ ids: retain(source.ids), order: retain(source.order), size: source.size, next: source.next });
  }
  #checkCaptureCapacity() {
    const source = this.#live();
    if (source.ids) checkReferences(source.ids, source.ids === source.order ? 2 : 1);
    if (source.order && source.order !== source.ids) checkReferences(source.order, 1);
  }
  assertCaptureCapacity() {
    this.#checkCaptureCapacity();
  }
  get(id2) {
    const key = idKey(id2);
    let node = this.#live().ids;
    while (node) {
      const order2 = compare(key, node.key);
      if (order2 === 0) return entryValue(valueEntry(node));
      node = order2 > 0 ? node.right : node.left;
    }
    return void 0;
  }
  *[Symbol.iterator]() {
    let node = this.#live().order;
    let path = null;
    while (node || path) {
      this.#live();
      if (node) {
        path = { node, right: false, next: path };
        node = node.left;
        continue;
      }
      const frame = path;
      path = frame.next;
      node = frame.node;
      const entry = valueEntry(node);
      yield [entry.id, entryValue(entry)];
      this.#live();
      node = node.right;
    }
  }
  beginSet(id2, value) {
    const key = idKey(id2);
    return beginEdit(this.capture(), key, { value });
  }
  beginRemove(id2) {
    const key = idKey(id2);
    return beginEdit(this.capture(), key, null);
  }
  beginRead() {
    return beginRead(this.capture(), null, true);
  }
  beginSortedRead() {
    return beginRead(this.capture(), null, false);
  }
  beginLookup(id2) {
    const key = idKey(id2);
    return beginRead(this.capture(), key, false);
  }
  beginClose() {
    const retirement2 = new NumericIndexRetirement();
    this.#closeInto(retirement2);
    return retirement2;
  }
  #closeInto(retirement2) {
    const owners = this.#owners;
    this.#owners = null;
    if (owners?.ids) queueTask(retirement2, { kind: "node", node: owners.ids });
    if (owners?.order) queueTask(retirement2, { kind: "node", node: owners.order });
  }
}
class NumericIndexReader {
  #source;
  #scan;
  #path = null;
  #complete = false;
  key;
  static {
    beginRead = (source, key, ordered) => new NumericIndexReader(source, key, ordered);
  }
  constructor(source, key, ordered) {
    this.key = key;
    this.#source = source;
    const owners = ownersOf(source);
    this.#scan = ordered ? owners.order : owners.ids;
    Object.freeze(this);
  }
  advance(grant) {
    if (!this.#source) throw new Error("Numeric index reader is closed");
    if (this.#complete) return { kind: "complete", items: 0, bytes: 0 };
    if (!admitted(grant)) return { kind: "blocked", items: 0, bytes: 0 };
    if (this.key) {
      const node2 = this.#scan;
      if (!node2) {
        this.#complete = true;
        return { kind: "complete", items: 1, bytes: 16 };
      }
      const order2 = compare(this.key, node2.key);
      if (order2 !== 0) {
        this.#scan = order2 > 0 ? node2.right : node2.left;
        return { kind: "pending", items: 1, bytes: 32 };
      }
      this.#scan = null;
      this.#complete = true;
      const entry2 = valueEntry(node2);
      return { kind: "value", id: entry2.id, ordinal: { ...entry2.ordinal }, value: entryValue(entry2), items: 1, bytes: 64 };
    }
    if (this.#scan) {
      this.#path = { node: this.#scan, right: false, next: this.#path };
      this.#scan = this.#scan.left;
      return { kind: "pending", items: 1, bytes: 64 };
    }
    const frame = this.#path;
    if (!frame) {
      this.#complete = true;
      return { kind: "complete", items: 1, bytes: 16 };
    }
    const node = frame.node;
    this.#path = frame.next;
    frame.next = null;
    frame.node = null;
    this.#scan = node.right;
    const entry = valueEntry(node);
    return { kind: "value", id: entry.id, ordinal: { ...entry.ordinal }, value: entryValue(entry), items: 1, bytes: 80 };
  }
  terminalIsEmpty() {
    return this.#source === null && this.#path === null && this.#scan === null;
  }
  beginClose() {
    if (!this.#source) throw new Error("Numeric index reader is already closed");
    const retirement2 = new NumericIndexRetirement();
    closeOwner(this.#source, retirement2);
    if (this.#path) queueTask(retirement2, { kind: "frame", frame: this.#path });
    this.#source = null;
    this.#scan = null;
    this.#path = null;
    this.#complete = true;
    return retirement2;
  }
}
class NumericIndexEdit {
  #input;
  #source;
  #scan;
  #old = null;
  #entry = null;
  #tree = null;
  #ids = null;
  #order = null;
  #result = null;
  #retirement = new NumericIndexRetirement();
  #phase = "lookup";
  key;
  static {
    beginEdit = (source, key, input) => new NumericIndexEdit(source, key, input);
  }
  constructor(source, key, input) {
    this.key = key;
    this.#source = source;
    this.#scan = ownersOf(source).ids;
    this.#input = input;
    Object.freeze(this);
  }
  advance(grant) {
    if (this.#phase === "closed") return idle("complete");
    if (!admitted(grant)) return idle("blocked");
    const retirement2 = this.#retirement;
    if (!retirement2.terminalIsEmpty()) return retirement2.advance(grant);
    if (this.#phase === "ready") return idle("ready");
    if (this.#phase === "rejected") return { kind: "rejected", reason: "ordinal-exhausted", items: 0, bytes: 0 };
    const source = ownersOf(this.#source);
    if (this.#phase === "lookup") {
      const node = this.#scan;
      if (!node) this.#phase = "entry";
      else {
        const order2 = compare(this.key, node.key);
        if (order2 === 0) {
          this.#old = valueEntry(node);
          this.#scan = null;
          this.#phase = "entry";
        } else this.#scan = order2 > 0 ? node.right : node.left;
      }
      return pending(32);
    }
    if (this.#phase === "entry") {
      if (!this.#input && !this.#old) {
        this.#result = this.#source.capture();
        this.#phase = "ready";
        return pending(32);
      }
      if (this.#input) {
        if (!this.#old && source.next.high === Number.MAX_SAFE_INTEGER && source.next.low === Number.MAX_SAFE_INTEGER) {
          this.#phase = "rejected";
          return { kind: "rejected", reason: "ordinal-exhausted", items: 1, bytes: 16 };
        }
        this.#entry = { refs: 1, id: this.key.low, ordinal: this.#old?.ordinal ?? source.next, payload: this.#input };
        this.#input = null;
      }
      this.#tree = new TreeEdit(source.ids, this.key, this.#entry, retirement2);
      this.#phase = "ids";
      return pending(96);
    }
    if (this.#phase === "ids" || this.#phase === "order") {
      if (!this.#tree.ready) return pending(this.#tree.advance());
      const root = this.#tree.takeRoot();
      this.#tree = null;
      if (this.#phase === "ids") {
        this.#ids = root;
        this.#tree = new TreeEdit(source.order, this.#old?.ordinal ?? this.#entry.ordinal, this.#entry, retirement2);
        this.#phase = "order";
      } else {
        this.#order = root;
        this.#phase = "publish";
      }
      return pending(64);
    }
    const inserted = this.#entry !== null && this.#old === null;
    this.#result = adopt({ ids: this.#ids, order: this.#order, size: source.size + (inserted ? 1 : this.#entry ? 0 : -1), next: inserted ? nextOrdinal(source.next) : source.next });
    this.#ids = null;
    this.#order = null;
    this.#phase = "ready";
    return pending(64);
  }
  takeResult() {
    if (this.#phase !== "ready") return null;
    const result = this.#result;
    this.#result = null;
    return result;
  }
  terminalIsEmpty() {
    return this.#phase === "closed" && this.#retirement === null;
  }
  beginClose() {
    if (this.#phase === "closed") throw new Error("Numeric index edit is already closed");
    const retirement2 = this.#retirement;
    this.#retirement = null;
    if (this.#source) closeOwner(this.#source, retirement2);
    if (this.#result) closeOwner(this.#result, retirement2);
    if (this.#ids) queueTask(retirement2, { kind: "node", node: this.#ids });
    if (this.#order) queueTask(retirement2, { kind: "node", node: this.#order });
    if (this.#entry) queueTask(retirement2, { kind: "entry", entry: this.#entry });
    if (this.#input) queueTask(retirement2, { kind: "entry", entry: { refs: 1, id: this.key.low, ordinal: this.key, payload: this.#input } });
    this.#tree?.closeInto(retirement2);
    this.#source = null;
    this.#result = null;
    this.#ids = null;
    this.#order = null;
    this.#entry = null;
    this.#input = null;
    this.#tree = null;
    this.#scan = null;
    this.#old = null;
    this.#phase = "closed";
    return retirement2;
  }
}
export {
  descriptorPackageMemory as $,
  pluginDescriptorUrl as A,
  SHELL_LOCALES as B,
  blake3Hex as C,
  versionSatisfies as D,
  EDIT_MAXIMUM_BYTES as E,
  installPageRuntimeAssets as F,
  readByteFile as G,
  parseByteFileUrl as H,
  validateJsonSchemaSubset as I,
  publishedPageUrl as J,
  decodeDiagnosticControlled as K,
  readBool as L,
  MODULE_PLUGIN_ROUTE as M,
  NumericIndex as N,
  writeVarintU64Exact as O,
  readVarintU64Exact as P,
  writeVecBytes as Q,
  readVecBytes as R,
  SemioFaultError as S,
  matchesEncoding as T,
  decodeLocalDocumentBackboneBatch as U,
  ValueError as V,
  directRouteUrl as W,
  fetchDescriptorManifest as X,
  descriptorPackageAssets as Y,
  descriptorPackageComponents as Z,
  __vitePreload as _,
  parseModuleDirectories as a,
  resolveWorld3dText as a0,
  world3dPickTargets as a1,
  world3dSectionClipPlane as a2,
  world3dScalarLegend as a3,
  WORLD3D_SCALAR_NO_DATA_HEX as a4,
  WORLD3D_COLOR_RAMPS as a5,
  world3dScalarFieldColorBytes as a6,
  isShellTerminology as a7,
  SHELL_TERMINOLOGIES as a8,
  parseWorld3dAnnotationLayer as a9,
  validatePluginDependencyGraph as aA,
  consumedTopicsForApp as aB,
  publishProgramContributionsInstalledV1 as aC,
  scopeContributionsJson as aD,
  artifactRefUri as aE,
  Blake3Hasher as aF,
  byteFileUrl as aG,
  writeByteFile as aH,
  BYTE_CHUNK_BYTES as aI,
  resolveLayoutForMode as aJ,
  descriptorIoEntries as aK,
  validPluginTags as aL,
  schemaModule as aM,
  MODULE_VENDOR_DIRECTORY as aN,
  parseWorld3dScalarField as aa,
  parseWorld3dModellingOptions as ab,
  PlaygroundBootPlanner as ac,
  byteLink as ad,
  byteLinks as ae,
  storedReferenceLine as af,
  STAGED_FORM_BODY_LIMITS as ag,
  sameStagedFormToken as ah,
  STAGED_FORM_EVENT_ACTION as ai,
  STAGED_FORM_PAGE_ACTION as aj,
  applyStagedFormPageBinding as ak,
  applyStagedFormBinding as al,
  stagedFormValue as am,
  stagedRevisionAdmitted as an,
  STAGED_FORM_STATUS_EXTENSION as ao,
  stagedFormToken as ap,
  resolvePluginHostConfig as aq,
  readPublishedPageOrigins as ar,
  expandPluginRegistry as as,
  resolvePluginRegistryId as at,
  requiredDependencies as au,
  onDemandPluginEntries as av,
  resolvePlaygroundDefaultAppId as aw,
  catalogPluginRegistryEntries as ax,
  deferredPluginEntries as ay,
  pluginGraphErrorMessage as az,
  MODULE_BRIDGE_FILE as b,
  MODULE_EXTENSION_ROUTE as c,
  admitPluginCatalogV1 as d,
  pluginCatalogV1 as e,
  parseArtifactRef as f,
  parseDialectCoordinate as g,
  dialectCoordinate as h,
  resolvePluginLoadOrder as i,
  readVarintU64 as j,
  readStr as k,
  readBytes as l,
  moduleDirectoryName as m,
  parseStoredReferenceLine as n,
  onDemandActivationClosure as o,
  parseInstallationDirectoryV1 as p,
  writeStr as q,
  resolvePlaygroundBoot as r,
  writeBytes as s,
  writeBool as t,
  writeF64 as u,
  readF64 as v,
  writeVarintU64 as w,
  packageComponentForApp as x,
  fetchPackageAssets as y,
  dependsOnToPluginDependencies as z
};
