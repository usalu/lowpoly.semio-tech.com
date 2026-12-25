const $defs$2 = { "PluginModuleStoreRecordV1": { "required": ["schema", "generationId", "entry", "installedAtMs"], "properties": { "schema": { "const": "semio.os.plugin-module-store-record/v1" }, "installedAtMs": { "maximum": 9007199254740991 } } } };
var document = {
  $defs: $defs$2,
  "x-semio-constants": { "name": "semio-plugin-module-store-v1", "storeRoot": "/_semio/plugin-module-store/v1", "serveRoute": "/_semio/plugin-modules", "lockPrefix": "semio.plugin-module:", "storeLock": "semio.plugin-module-store", "programSeparator": "@" }
};
const PLUGIN_MODULE_STORE_V1 = Object.freeze({ ...document["x-semio-constants"] });
const $defs$1 = { "DeploymentCatalogV1": { "properties": { "modules": { "items": { "properties": { "pluginId": { "type": "string", "pattern": "^[a-z0-9]+(?:-[a-z0-9]+)*$(?![\\s\\S])", "maxLength": 128 } } } } } }, "DeploymentModuleRoutesV1": { "properties": { "plugin": { "const": "/🔌️plugin-modules" }, "extension": { "const": "/🧩️extension-modules" } } }, "PluginModuleIdentityV1": { "maxLength": 256 }, "PluginModuleDigestV1": { "pattern": "^[0-9a-f]{64}$" }, "TrustedPluginModulePathV1": { "maxLength": 1024, "pattern": "^(?:(?!\\.{1,2}/)[^/\\\\\\u0000-\\u001f\\u007f?#%]+/){0,15}(?!\\.{1,2}$)[^/\\\\\\u0000-\\u001f\\u007f?#%]+$" }, "TrustedPluginModuleFileV1": { "required": ["path", "byteLength", "sha256", "blake3"], "properties": { "byteLength": { "maximum": 67108864 } } }, "TrustedPluginModuleBundleV1": { "required": ["schema", "pluginId", "packageId", "version", "sourceComponentSha256", "sourceDescriptorByteSha256", "moduleDirectory", "entry", "files"], "properties": { "schema": { "const": "semio.os.plugin-module/v1" }, "moduleDirectory": { "maxLength": 128, "pattern": "^(?!\\.{1,2}$)[^/\\\\\\u0000-\\u001f\\u007f?#%]+$" }, "files": { "minItems": 4, "maxItems": 256 } } }, "TrustedPluginModuleIndexEntryV1": { "required": ["pluginId", "packageId", "version", "componentSha256", "descriptorByteSha256", "receiptSha256", "dependencies", "dialectArtifactKinds", "extendsPluginId", "bundleSha256", "bundleByteLength", "entry"], "properties": { "dependencies": { "maxItems": 256 }, "dialectArtifactKinds": { "maxItems": 1024 }, "bundleByteLength": { "maximum": 65536 } } }, "TrustedPluginModuleIndexV1": { "required": ["schema", "generationId", "modules"], "properties": { "schema": { "const": "semio.os.plugin-module-index/v1" }, "modules": { "maxItems": 4096 } } } };
var schemaModule = {
  $defs: $defs$1
};
const definitions = { "DirectTileTemplateV1": { "maxLength": 4096, "pattern": "^https://(?=[^\\s]*\\{z\\})(?=[^\\s]*\\{x\\})(?=[^\\s]*\\{y\\})[^\\s]+$" }, "TileProxyTransportLimitsV1": { "default": { "tileBytes": 2097152, "templateBytes": 262144, "requestMs": 3e4, "templateTtlMs": 6048e5, "zoomCeiling": 30, "missTtlMs": 6e4, "errorTtlMs": 5e3, "negativeEntries": 4096, "retryAfterMs": 3e5, "upstreamConcurrency": 6, "upstreamQueue": 1024 } } };
var schema$3 = {
  definitions
};
const TILE_PROXY_TRANSPORT_LIMITS_V1 = Object.freeze({ ...schema$3.definitions.TileProxyTransportLimitsV1.default });
const directTileTemplate = new RegExp(schema$3.definitions.DirectTileTemplateV1.pattern, "u");
function isDirectTileTemplateV1(value) {
  return typeof value === "string" && value.length <= schema$3.definitions.DirectTileTemplateV1.maxLength && directTileTemplate.test(value);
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
  let text = "", length = 0;
  for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
    length += chunk.value.byteLength;
    if (length > TILE_PROXY_TRANSPORT_LIMITS_V1.templateBytes) {
      await reader.cancel();
      throw new Error("TileJSON exceeds its byte budget");
    }
    text += decoder.decode(chunk.value, { stream: true });
  }
  const template = JSON.parse(text + decoder.decode()).tiles?.[0];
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
  scope2.fetch = ((input, init) => {
    const request = typeof Request !== "undefined" && input instanceof Request ? input : void 0;
    const method = init?.method ?? request?.method ?? "GET";
    const path = method === "GET" || method === "HEAD" ? samePagePath(request?.url ?? String(input), pageOrigin) : void 0;
    const tile = path === void 0 ? void 0 : directRouteTile(path, routes2, readRuntimeBasePath());
    if (tile) return directTiles(tile, { method, signal: init?.signal ?? request?.signal, cache: init?.cache ?? request?.cache });
    if (typeof Request !== "undefined" && input instanceof Request) {
      if (input.method !== "GET" && input.method !== "HEAD") return native(input, init);
      const next2 = relocatePublishedRequestUrl(input.url, pageOrigin, origins, readRuntimeBasePath(), routes2);
      return next2 === input.url ? native(input, init) : native(new Request(next2, input), init);
    }
    const raw = typeof input === "string" ? input : input instanceof URL ? input.href : "";
    const next = raw ? relocatePublishedRequestUrl(raw, pageOrigin, origins, readRuntimeBasePath(), routes2) : "";
    return native(next || input, init);
  });
}
installPublishedPageFetch();
const plugin = "/🔌️plugin-modules";
const extension = "/🧩️extension-modules";
var routes = {
  plugin,
  extension
};
const type = "string";
const pattern = "^(?![📁📂📄])(?:\\p{Extended_Pictographic}\\uFE0F(?:\\u200D\\p{Extended_Pictographic}\\uFE0F)*|[0-9#*]\\uFE0F\\u20E3)[a-z0-9]+(?:-[a-z0-9]+)*$";
const maxLength = 192;
var schema$2 = {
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
installationDirectoryParserV1(schema$2);
const schema$1 = schemaModule.$defs.DeploymentCatalogV1;
const idSpec = schema$1.properties.modules.items.properties.pluginId;
new RegExp(idSpec.pattern, "u");
function parseModuleRoutes(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Invalid module routes");
  const value = input, properties = schemaModule.$defs.DeploymentModuleRoutesV1.properties;
  if (Object.keys(value).sort().join(",") !== "extension,plugin" || value.plugin !== properties.plugin.const || value.extension !== properties.extension.const) throw new Error("Module routes must match their exact schema authority");
  return Object.freeze({ plugin: value.plugin, extension: value.extension });
}
const MODULE_ROUTES = parseModuleRoutes(routes);
MODULE_ROUTES.plugin;
MODULE_ROUTES.extension;
const MODULE_BRIDGE_FILE = "🌉️bridge.js";
const MODULE_VENDOR_DIRECTORY = "🪞️vendor";
const $defs = { "ComponentProfilePolicies": { "const": { "release": { "directory": "dist/components/release", "maximumBytes": 1073741824, "shipped": true }, "prototype": { "directory": "dist/components/prototype", "maximumBytes": 536870912, "shipped": false } } } };
var schema = {
  $defs
};
const COMPONENT_RECEIPT_FILE = "🧾️receipt.json";
const COMPONENT_PROFILE_POLICIES = Object.freeze(Object.fromEntries(Object.entries(schema.$defs.ComponentProfilePolicies.const).map(([profile, policy]) => [profile, Object.freeze({ directory: policy.directory, maximumBytes: policy.maximumBytes, shipped: policy.shipped })])));
COMPONENT_PROFILE_POLICIES["release"].maximumBytes;
COMPONENT_PROFILE_POLICIES["prototype"].maximumBytes;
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
  let order = Array.from({ length: 16 }, (_, index) => index);
  for (let round = 0; round < 7; round++) {
    schedule.set(order, round * 16);
    order = permutation.map((index) => order[index]);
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
    let offset = 0;
    const length = input.length;
    const aligned = LITTLE_ENDIAN && (input.byteOffset & 3) === 0 ? new Uint32Array(input.buffer, input.byteOffset, length >>> 2) : null;
    while (offset < length) {
      if (this.blockLen === BLAKE3_BLOCK_LEN) {
        const flags = this.startFlag() | (this.blocksCompressed === 15 ? BLAKE3_CHUNK_END : 0);
        blake3Compress(this.cv, 0, this.loadBlockWords(), 0, this.chunkCounter, BLAKE3_BLOCK_LEN, flags, this.cv, 0, false);
        this.blockLen = 0;
        if (++this.blocksCompressed === 16) this.pushChunk();
      }
      if (this.blockLen === 0 && this.blocksCompressed < 15) {
        const direct = Math.min(15 - this.blocksCompressed, Math.floor((length - offset - 1) / BLAKE3_BLOCK_LEN));
        if (direct > 0) {
          let words;
          let wordOffset;
          if (aligned !== null && (offset & 3) === 0) {
            words = aligned;
            wordOffset = offset >>> 2;
          } else {
            const bytes = direct * BLAKE3_BLOCK_LEN;
            const view = new Uint8Array(this.aligned.buffer, 0, bytes);
            view.set(input.subarray(offset, offset + bytes));
            if (!LITTLE_ENDIAN) for (let i = 0; i < bytes >>> 2; i++) this.aligned[i] = view[i * 4] | view[i * 4 + 1] << 8 | view[i * 4 + 2] << 16 | view[i * 4 + 3] << 24;
            words = this.aligned;
            wordOffset = 0;
          }
          for (let block = 0; block < direct; block++) {
            blake3Compress(this.cv, 0, words, wordOffset + block * 16, this.chunkCounter, BLAKE3_BLOCK_LEN, this.startFlag(), this.cv, 0, false);
            this.blocksCompressed++;
          }
          offset += direct * BLAKE3_BLOCK_LEN;
          continue;
        }
      }
      const take = Math.min(BLAKE3_BLOCK_LEN - this.blockLen, length - offset);
      this.block.set(input.subarray(offset, offset + take), this.blockLen);
      this.blockLen += take;
      offset += take;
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
const utf8$1 = new TextEncoder();
class TrustedPluginModuleRefusalV1 extends Error {
  name = "TrustedPluginModuleRefusalV1";
}
function utf8OrderV1(left, right) {
  const a = utf8$1.encode(left), b = utf8$1.encode(right);
  for (let index = 0; index < Math.min(a.length, b.length); index++) if (a[index] !== b[index]) return a[index] - b[index];
  return a.length - b.length;
}
function trustedPluginModuleSourceOfEntryV1(entry) {
  return { pluginId: entry.pluginId, packageId: entry.packageId, version: entry.version, componentSha256: entry.componentSha256, descriptorByteSha256: entry.descriptorByteSha256, receiptSha256: entry.receiptSha256 };
}
async function sha256Hex(bytes) {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
async function verifyTrustedPluginModuleFileV1(file, bytes) {
  return bytes.byteLength === file.byteLength && await sha256Hex(bytes) === file.sha256 && blake3Hex(bytes) === file.blake3;
}
function trustedPluginModuleBundleSha256V1(bytes) {
  return sha256Hex(bytes);
}
const defs = schemaModule.$defs;
const bundleProperties = defs.TrustedPluginModuleBundleV1.properties;
const indexEntryProperties = defs.TrustedPluginModuleIndexEntryV1.properties;
const TRUSTED_PLUGIN_MODULE_SCHEMA = bundleProperties.schema.const;
const TRUSTED_PLUGIN_MODULE_INDEX_SCHEMA = defs.TrustedPluginModuleIndexV1.properties.schema.const;
const TRUSTED_PLUGIN_MODULE_BUNDLE_MAX_BYTES = defs.TrustedPluginModuleIndexEntryV1.properties.bundleByteLength.maximum;
const TRUSTED_PLUGIN_MODULE_FILE_MAX_BYTES = defs.TrustedPluginModuleFileV1.properties.byteLength.maximum;
const TRUSTED_PLUGIN_MODULE_INDEX_MAX_MODULES = defs.TrustedPluginModuleIndexV1.properties.modules.maxItems;
const TRUSTED_PLUGIN_MODULE_DESCRIPTOR_JSON_FILE = "🔣️.json";
const TRUSTED_PLUGIN_MODULE_DESCRIPTOR_PACK_FILE = "🛂️.descriptor.semio";
const TRUSTED_PLUGIN_MODULE_RECEIPT_FILE = COMPONENT_RECEIPT_FILE;
const IDENTITY_MAX_BYTES = defs.PluginModuleIdentityV1.maxLength;
const PATH_MAX_CHARS = defs.TrustedPluginModulePathV1.maxLength;
const PATH_PATTERN = new RegExp(defs.TrustedPluginModulePathV1.pattern, "u");
const DIRECTORY_MAX_CHARS = bundleProperties.moduleDirectory.maxLength;
const DIRECTORY_PATTERN = new RegExp(bundleProperties.moduleDirectory.pattern, "u");
const DIGEST_PATTERN = new RegExp(defs.PluginModuleDigestV1.pattern, "u");
const FILES_MIN = bundleProperties.files.minItems;
const FILES_MAX = bundleProperties.files.maxItems;
const DEPENDENCIES_MAX = indexEntryProperties.dependencies.maxItems;
const DIALECT_KINDS_MAX = indexEntryProperties.dialectArtifactKinds.maxItems;
const BUNDLE_KEYS = defs.TrustedPluginModuleBundleV1.required;
const FILE_KEYS = defs.TrustedPluginModuleFileV1.required;
const INDEX_KEYS = defs.TrustedPluginModuleIndexV1.required;
const INDEX_ENTRY_KEYS = defs.TrustedPluginModuleIndexEntryV1.required;
const refuse$1 = (reason) => {
  throw new TrustedPluginModuleRefusalV1(`trusted plugin module ${reason}`);
};
const utf8 = new TextEncoder();
function exactRecord$1(value, keys) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return refuse$1("record is not an object");
  const record = value;
  if (Object.keys(record).sort().join("\0") !== [...keys].sort().join("\0")) return refuse$1("record fields differ from the schema");
  return record;
}
function validIdentity(value) {
  return typeof value === "string" && value.length > 0 && utf8.encode(value).length <= IDENTITY_MAX_BYTES && value.trim() === value;
}
function validPackageId(value) {
  if (!validIdentity(value) || !value.startsWith("semio:")) return false;
  const name = value.slice("semio:".length);
  return name.length > 0 && !name.startsWith("-") && !name.endsWith("-") && !name.includes("--") && /^[a-z0-9-]+$/u.test(name);
}
const validDigest$1 = (value) => typeof value === "string" && DIGEST_PATTERN.test(value);
const validLength = (value, maximum) => typeof value === "number" && Number.isSafeInteger(value) && value >= 1 && value <= maximum;
function validTrustedPluginModulePathV1(value) {
  return typeof value === "string" && [...value].length <= PATH_MAX_CHARS && PATH_PATTERN.test(value);
}
function validFile(value) {
  const record = exactRecord$1(value, FILE_KEYS);
  if (!validTrustedPluginModulePathV1(record.path) || !validLength(record.byteLength, TRUSTED_PLUGIN_MODULE_FILE_MAX_BYTES) || !validDigest$1(record.sha256) || !validDigest$1(record.blake3)) return refuse$1("file record is invalid");
  return Object.freeze({ path: record.path, byteLength: record.byteLength, sha256: record.sha256, blake3: record.blake3 });
}
function validateTrustedPluginModuleBundleV1(value, source) {
  const record = exactRecord$1(value, BUNDLE_KEYS);
  if (record.schema !== TRUSTED_PLUGIN_MODULE_SCHEMA || !validIdentity(record.pluginId) || !validPackageId(record.packageId) || !validIdentity(record.version) || !validDigest$1(record.sourceComponentSha256) || !validDigest$1(record.sourceDescriptorByteSha256))
    return refuse$1("identity or schema is invalid");
  if (typeof record.moduleDirectory !== "string" || [...record.moduleDirectory].length > DIRECTORY_MAX_CHARS || !DIRECTORY_PATTERN.test(record.moduleDirectory) || !validTrustedPluginModulePathV1(record.entry)) return refuse$1("directory or entry is not a canonical path");
  if (!Array.isArray(record.files) || record.files.length < FILES_MIN || record.files.length > FILES_MAX) return refuse$1("file count is out of bounds");
  const files = record.files.map(validFile);
  const directory = `${record.moduleDirectory}/`, vendor = `${MODULE_VENDOR_DIRECTORY}/`;
  if (files.some((file2) => !file2.path.startsWith(directory) && !file2.path.startsWith(vendor))) return refuse$1("file lies outside its module directory and the vendor root");
  if (files.some((file2, index) => index > 0 && utf8OrderV1(files[index - 1].path, file2.path) >= 0)) return refuse$1("files are not in strictly ascending byte order");
  const file = (name) => files.find((candidate) => candidate.path === `${directory}${name}`);
  if (record.entry !== `${directory}${MODULE_BRIDGE_FILE}` || !file(MODULE_BRIDGE_FILE) || !file(TRUSTED_PLUGIN_MODULE_DESCRIPTOR_JSON_FILE)) return refuse$1("entry or JSON descriptor is missing");
  if (file(TRUSTED_PLUGIN_MODULE_DESCRIPTOR_PACK_FILE)?.sha256 !== record.sourceDescriptorByteSha256) return refuse$1("packed descriptor is not the package's own descriptor");
  if (file(TRUSTED_PLUGIN_MODULE_RECEIPT_FILE)?.sha256 !== source.receiptSha256) return refuse$1("component receipt is not the package's own receipt");
  if (record.pluginId !== source.pluginId || record.packageId !== source.packageId || record.version !== source.version || record.sourceComponentSha256 !== source.componentSha256 || record.sourceDescriptorByteSha256 !== source.descriptorByteSha256)
    return refuse$1("was not derived from its package");
  return Object.freeze({
    schema: record.schema,
    pluginId: record.pluginId,
    packageId: record.packageId,
    version: record.version,
    sourceComponentSha256: record.sourceComponentSha256,
    sourceDescriptorByteSha256: record.sourceDescriptorByteSha256,
    moduleDirectory: record.moduleDirectory,
    entry: record.entry,
    files: Object.freeze(files)
  });
}
function encodeTrustedPluginModuleBundleV1(bundle) {
  const ordered = {
    schema: bundle.schema,
    pluginId: bundle.pluginId,
    packageId: bundle.packageId,
    version: bundle.version,
    sourceComponentSha256: bundle.sourceComponentSha256,
    sourceDescriptorByteSha256: bundle.sourceDescriptorByteSha256,
    moduleDirectory: bundle.moduleDirectory,
    entry: bundle.entry,
    files: bundle.files.map((file) => ({ path: file.path, byteLength: file.byteLength, sha256: file.sha256, blake3: file.blake3 }))
  };
  return utf8.encode(`${JSON.stringify(ordered)}
`);
}
function decodeTrustedPluginModuleBundleV1(bytes, source) {
  if (bytes.byteLength === 0 || bytes.byteLength > TRUSTED_PLUGIN_MODULE_BUNDLE_MAX_BYTES) return refuse$1("manifest exceeds its bound");
  let value;
  try {
    value = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    return refuse$1("manifest is not UTF-8 JSON");
  }
  const bundle = validateTrustedPluginModuleBundleV1(value, source);
  const canonical = encodeTrustedPluginModuleBundleV1(bundle);
  if (canonical.byteLength !== bytes.byteLength || canonical.some((byte, index) => byte !== bytes[index])) return refuse$1("manifest is not canonical");
  return bundle;
}
function validateTrustedPluginModuleIndexV1(value) {
  const record = exactRecord$1(value, INDEX_KEYS);
  if (record.schema !== TRUSTED_PLUGIN_MODULE_INDEX_SCHEMA || !validDigest$1(record.generationId) || !Array.isArray(record.modules) || record.modules.length > TRUSTED_PLUGIN_MODULE_INDEX_MAX_MODULES) return refuse$1("index shape is invalid");
  const modules = record.modules.map((candidate) => {
    const entry = exactRecord$1(candidate, INDEX_ENTRY_KEYS);
    const dependencies = entry.dependencies;
    const dialects = entry.dialectArtifactKinds;
    if (!validIdentity(entry.pluginId) || !validPackageId(entry.packageId) || !validIdentity(entry.version) || !validDigest$1(entry.componentSha256) || !validDigest$1(entry.descriptorByteSha256) || !validDigest$1(entry.receiptSha256) || !validDigest$1(entry.bundleSha256) || !validLength(entry.bundleByteLength, TRUSTED_PLUGIN_MODULE_BUNDLE_MAX_BYTES) || !validTrustedPluginModulePathV1(entry.entry) || !Array.isArray(dependencies) || dependencies.length > DEPENDENCIES_MAX || !dependencies.every(validIdentity) || new Set(dependencies).size !== dependencies.length || !Array.isArray(dialects) || dialects.length > DIALECT_KINDS_MAX || !dialects.every(validIdentity) || dialects.some((kind, index) => index > 0 && utf8OrderV1(dialects[index - 1], kind) >= 0) || entry.extendsPluginId !== null && (!validIdentity(entry.extendsPluginId) || !dependencies.includes(entry.extendsPluginId)))
      return refuse$1("index entry is invalid");
    return Object.freeze({
      pluginId: entry.pluginId,
      packageId: entry.packageId,
      version: entry.version,
      componentSha256: entry.componentSha256,
      descriptorByteSha256: entry.descriptorByteSha256,
      receiptSha256: entry.receiptSha256,
      dependencies: Object.freeze([...dependencies]),
      dialectArtifactKinds: Object.freeze([...dialects]),
      extendsPluginId: entry.extendsPluginId,
      bundleSha256: entry.bundleSha256,
      bundleByteLength: entry.bundleByteLength,
      entry: entry.entry
    });
  });
  if (modules.some((entry, index) => index > 0 && utf8OrderV1(modules[index - 1].pluginId, entry.pluginId) >= 0)) return refuse$1("index is not in strictly ascending plugin order");
  return Object.freeze({ schema: record.schema, generationId: record.generationId, modules: Object.freeze(modules) });
}
const refuse = (reason) => {
  throw new TrustedPluginModuleRefusalV1(`plugin store ${reason}`);
};
function exactRecord(value, keys) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return refuse("record requires an object");
  const row = value;
  if (Object.keys(row).length !== keys.length || keys.some((key) => !Object.hasOwn(row, key))) return refuse("record fields differ from its schema");
  return row;
}
const validDigest = (value) => typeof value === "string" && /^[0-9a-f]{64}$/u.test(value);
const STORE_RECORD_SCHEMA = document.$defs.PluginModuleStoreRecordV1.properties.schema.const;
const STORE_RECORD_KEYS = document.$defs.PluginModuleStoreRecordV1.required;
const STORE_RECORD_TIME_MAX = document.$defs.PluginModuleStoreRecordV1.properties.installedAtMs.maximum;
function validatePluginModuleStoreRecordV1(value) {
  const record = exactRecord(value, STORE_RECORD_KEYS);
  if (record.schema !== STORE_RECORD_SCHEMA || !validDigest(record.generationId) || typeof record.installedAtMs !== "number" || !Number.isSafeInteger(record.installedAtMs) || record.installedAtMs < 0 || record.installedAtMs > STORE_RECORD_TIME_MAX)
    return refuse("store record is invalid");
  const index = validateTrustedPluginModuleIndexV1({ schema: TRUSTED_PLUGIN_MODULE_INDEX_SCHEMA, generationId: record.generationId, modules: [record.entry] });
  return Object.freeze({ schema: STORE_RECORD_SCHEMA, generationId: record.generationId, entry: index.modules[0], installedAtMs: record.installedAtMs });
}
const DIGEST = /^[0-9a-f]{64}$/u;
function pluginModuleStoreKeysV1(origin) {
  const root = `${origin}${PLUGIN_MODULE_STORE_V1.storeRoot}`;
  return Object.freeze({
    recordPrefix: `${root}/record/`,
    manifestPrefix: `${root}/manifest/`,
    blobPrefix: `${root}/blob/`,
    record: (generationId, bundleSha256) => `${root}/record/${generationId}/${bundleSha256}`,
    manifest: (bundleSha256) => `${root}/manifest/${bundleSha256}`,
    blob: (sha256) => `${root}/blob/${sha256}`
  });
}
function parseStoredPluginModuleUrlV1(pathname) {
  const prefix = `${PLUGIN_MODULE_STORE_V1.serveRoute}/`;
  if (!pathname.startsWith(prefix)) return null;
  const segments = pathname.slice(prefix.length).split("/");
  if (segments.length < 3) return null;
  const [generationId, bundleSha256, ...rest] = segments;
  let path;
  try {
    path = rest.map((segment) => decodeURIComponent(segment)).join("/");
  } catch {
    return null;
  }
  if (!DIGEST.test(generationId) || !DIGEST.test(bundleSha256) || rest.some((segment) => segment.length === 0) || !validTrustedPluginModulePathV1(path)) return null;
  return Object.freeze({ generationId, bundleSha256, path });
}
function storedPluginModuleContentTypeV1(path) {
  const extension2 = path.slice(path.lastIndexOf(".") + 1);
  if (extension2 === "js" || extension2 === "mjs") return "text/javascript; charset=utf-8";
  if (extension2 === "wasm") return "application/wasm";
  if (extension2 === "json") return "application/json";
  return "application/octet-stream";
}
async function bytesOf(response) {
  return response === void 0 ? null : new Uint8Array(await response.arrayBuffer());
}
async function readStoredPluginModuleBundleV1(cache, origin, record) {
  const keys = pluginModuleStoreKeysV1(origin);
  const bytes = await bytesOf(await cache.match(keys.manifest(record.entry.bundleSha256)));
  if (bytes === null || await trustedPluginModuleBundleSha256V1(bytes) !== record.entry.bundleSha256) return null;
  let bundle;
  try {
    bundle = decodeTrustedPluginModuleBundleV1(bytes, trustedPluginModuleSourceOfEntryV1(record.entry));
  } catch {
    return null;
  }
  const missing = [];
  for (const file of bundle.files) if (await cache.match(keys.blob(file.sha256)) === void 0) missing.push(file);
  return Object.freeze({ bundle, missing: Object.freeze(missing) });
}
async function serveStoredPluginModuleFileV1(cache, origin, pathname) {
  const address = parseStoredPluginModuleUrlV1(pathname);
  if (address === null) return { status: 404, problem: "plugin-module-store.not-a-module-path" };
  const keys = pluginModuleStoreKeysV1(origin);
  const recordKey = keys.record(address.generationId, address.bundleSha256);
  const recordBytes = await bytesOf(await cache.match(recordKey));
  if (recordBytes === null) return { status: 404, problem: "plugin-module-store.missing" };
  const corrupt = async (...extra) => {
    for (const request of [recordKey, ...extra]) await cache.delete(request);
    return { status: 404, problem: "plugin-module-store.corrupt" };
  };
  let record;
  try {
    record = validatePluginModuleStoreRecordV1(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(recordBytes)));
  } catch {
    return corrupt();
  }
  if (record.generationId !== address.generationId || record.entry.bundleSha256 !== address.bundleSha256) return corrupt();
  const stored = await readStoredPluginModuleBundleV1(cache, origin, record);
  if (stored === null) return corrupt(keys.manifest(address.bundleSha256));
  const file = stored.bundle.files.find((candidate) => candidate.path === address.path);
  if (file === void 0) return { status: 404, problem: "plugin-module-store.missing" };
  const bytes = await bytesOf(await cache.match(keys.blob(file.sha256)));
  if (bytes === null) return corrupt();
  if (!await verifyTrustedPluginModuleFileV1(file, bytes)) return corrupt(keys.blob(file.sha256));
  return { status: 200, body: bytes, contentType: storedPluginModuleContentTypeV1(file.path) };
}
const scope = globalThis;
scope.addEventListener("install", (event) => {
  const install = event;
  const routes2 = install.addRoutes && scope.URLPattern ? install.addRoutes([
    { condition: { urlPattern: new scope.URLPattern({ pathname: `${PLUGIN_MODULE_STORE_V1.serveRoute}/*` }) }, source: "fetch-event" },
    { condition: { urlPattern: new scope.URLPattern({ pathname: "/*" }) }, source: "network" }
  ]).catch(() => void 0) : Promise.resolve();
  install.waitUntil(routes2.then(() => scope.skipWaiting()));
});
scope.addEventListener("activate", (event) => {
  event.waitUntil(scope.clients.claim());
});
scope.addEventListener("fetch", (event) => {
  const fetchEvent = event;
  const url = new URL(fetchEvent.request.url);
  if (url.origin !== scope.location.origin || !url.pathname.startsWith(`${PLUGIN_MODULE_STORE_V1.serveRoute}/`) || fetchEvent.request.method !== "GET") return;
  fetchEvent.respondWith(
    (async () => {
      const answer = await serveStoredPluginModuleFileV1(await scope.caches.open(PLUGIN_MODULE_STORE_V1.name), scope.location.origin, url.pathname);
      if (answer.status === 200) return new Response(answer.body, { status: 200, headers: { "content-type": answer.contentType, "content-length": String(answer.body.byteLength), "cache-control": "no-store" } });
      return new Response(JSON.stringify({ error: answer.problem }), { status: 404, headers: { "content-type": "application/json", "cache-control": "no-store" } });
    })()
  );
});
