import { ah as dependsOnToPluginDependencies, ak as pluginDescriptorUrl, n as blake3Hex } from "./🧱️foundation-BiuhtXk-.js";
class PluginModuleUnavailableError extends Error {
  name = "PluginModuleUnavailableError";
  sourceId;
  pluginId;
  constructor(sourceId, pluginId, detail) {
    super(`plugin module ${pluginId} is unavailable from source ${sourceId}: ${detail}`);
    this.sourceId = sourceId;
    this.pluginId = pluginId;
  }
}
async function requireServedPluginModule(sourceId, pluginId, moduleUrl, signal) {
  const response = await fetch(pluginDescriptorUrl(moduleUrl), { method: "HEAD", signal, cache: "no-store" });
  await response.arrayBuffer();
  if (!response.ok) throw new PluginModuleUnavailableError(sourceId, pluginId, `descriptor answered HTTP ${response.status}`);
}
function createBundledPluginSource(registry) {
  const byId = new Map(registry.map((entry) => [entry.pluginId, entry]));
  const bootVersion = Date.now();
  const snapshot = { kind: "snapshot", plugins: registry.map((entry) => ({ pluginId: entry.pluginId, rebuiltAt: void 0 })) };
  return {
    id: "bundled",
    async list() {
      return registry;
    },
    async acquireModule(pluginId, rebuiltAt, acquisition) {
      const entry = byId.get(pluginId);
      if (!entry) throw new PluginModuleUnavailableError("bundled", pluginId, "no registry entry");
      await requireServedPluginModule("bundled", pluginId, entry.moduleUrl, acquisition.signal);
      const separator = entry.moduleUrl.includes("?") ? "&" : "?";
      const stamp = rebuiltAt ?? bootVersion;
      return { moduleUrl: `${entry.moduleUrl}${separator}v=${stamp}`, rebuiltAt: stamp };
    },
    subscribe(listener) {
      queueMicrotask(() => listener(snapshot));
      return () => {
      };
    }
  };
}
function extensionRegistryFromCatalog(catalog) {
  return catalog.extensions.map((target) => ({
    pluginId: target.pluginId,
    moduleUrl: catalog.extensionModuleUrl(target.pluginId),
    contributes: target.contributes,
    consumes: target.consumes,
    activationEvents: target.activationEvents,
    dependencies: dependsOnToPluginDependencies(target.dependsOn)
  }));
}
function multiplexPluginSources(...sources) {
  if (sources.length === 0) throw new Error("multiplexPluginSources requires at least one source");
  if (sources.length === 1) {
    const source = sources[0];
    if (!source) throw new Error("multiplexPluginSources requires an occupied source");
    return source;
  }
  return {
    id: sources.map((source) => source.id).join("+"),
    async list() {
      const merged = /* @__PURE__ */ new Map();
      for (const entries of await Promise.all(sources.map((source) => source.list()))) {
        for (const entry of entries) merged.set(entry.pluginId, entry);
      }
      return [...merged.values()];
    },
    async acquireModule(pluginId, rebuiltAt, acquisition) {
      const refusals = [];
      for (const source of sources) {
        try {
          return await source.acquireModule(pluginId, rebuiltAt, acquisition);
        } catch (error) {
          if (!(error instanceof PluginModuleUnavailableError)) throw error;
          refusals.push(error.message);
        }
      }
      throw new PluginModuleUnavailableError(sources.map((source) => source.id).join("+"), pluginId, refusals.join("; "));
    },
    subscribe(listener) {
      const unsubscribes = sources.map((source) => source.subscribe(listener));
      return () => {
        for (const unsubscribe of unsubscribes) unsubscribe();
      };
    }
  };
}
const $defs$1 = { "HubProgramIdV1": { "maxLength": 321, "pattern": "^\\S(?:.*\\S)?@[0-9a-f]{64}$" }, "PluginModuleStoreRecordV1": { "required": ["schema", "generationId", "entry", "installedAtMs"], "properties": { "schema": { "const": "semio.os.plugin-module-store-record/v1" }, "installedAtMs": { "maximum": 9007199254740991 } } } };
const document = {
  $defs: $defs$1,
  "x-semio-constants": { "name": "semio-plugin-module-store-v1", "storeRoot": "/_semio/plugin-module-store/v1", "serveRoute": "/_semio/plugin-modules", "lockPrefix": "semio.plugin-module:", "storeLock": "semio.plugin-module-store", "programSeparator": "@" },
  "x-semio-transfer-retry": { "transientStatuses": [502, 503, 504], "maxAttempts": 4, "backoffInitialMs": 500, "backoffMaxMs": 8e3 }
};
const PLUGIN_MODULE_STORE_V1 = Object.freeze({ ...document["x-semio-constants"] });
const PLUGIN_MODULE_TRANSFER_RETRY_V1 = Object.freeze({ ...document["x-semio-transfer-retry"] });
const HUB_PROGRAM_ID_PATTERN = new RegExp(document.$defs.HubProgramIdV1.pattern, "u");
const HUB_PROGRAM_ID_MAX_CHARS = document.$defs.HubProgramIdV1.maxLength;
const utf8 = new TextEncoder();
class TrustedPluginModuleRefusalV1 extends Error {
  name = "TrustedPluginModuleRefusalV1";
}
function utf8OrderV1(left, right) {
  const a = utf8.encode(left), b = utf8.encode(right);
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
function hubProgramReuseMatchesV1(loaded, requested) {
  if (loaded === void 0 || loaded.pluginId !== requested.pluginId || loaded.generationId !== requested.generationId || loaded.bundleSha256 !== requested.bundleSha256) return false;
  const peers = Object.entries(requested.peers);
  return Object.keys(loaded.peers).length === peers.length && peers.every(([id, program]) => Object.hasOwn(loaded.peers, id) && loaded.peers[id] === program);
}
function hubProgramIdV1(pluginId, bundleSha256) {
  const programId = `${pluginId}${PLUGIN_MODULE_STORE_V1.programSeparator}${bundleSha256}`;
  if (programId.length > HUB_PROGRAM_ID_MAX_CHARS || !HUB_PROGRAM_ID_PATTERN.test(programId)) throw new Error(`hub program id for ${pluginId} is invalid`);
  return programId;
}
function parseHubProgramIdV1(programId) {
  if (programId.length > HUB_PROGRAM_ID_MAX_CHARS || !HUB_PROGRAM_ID_PATTERN.test(programId)) return null;
  const separator = programId.lastIndexOf(PLUGIN_MODULE_STORE_V1.programSeparator);
  return Object.freeze({ pluginId: programId.slice(0, separator), bundleSha256: programId.slice(separator + 1) });
}
function localPluginModuleRootV1(localModuleUrl, bundleEntry) {
  const base = localModuleUrl.split(/[?#]/u)[0];
  let path;
  try {
    path = decodeURI(base);
  } catch {
    return null;
  }
  if (!path.endsWith(`/${bundleEntry}`)) return null;
  return path.slice(0, path.length - bundleEntry.length);
}
async function resolvePluginModuleSourceV1(input) {
  if (input.storedComplete) return { source: "store" };
  if (input.readLocal === null) return { source: "hub" };
  const own = `${input.bundle.moduleDirectory}/`;
  const ordered = [...input.bundle.files.filter((file) => file.path.startsWith(own)), ...input.bundle.files.filter((file) => !file.path.startsWith(own))];
  const files = [];
  for (const file of ordered) {
    input.signal.throwIfAborted();
    const bytes = await input.readLocal(file);
    input.signal.throwIfAborted();
    if (bytes === null || !await verifyTrustedPluginModuleFileV1(file, bytes)) return { source: "hub" };
    input.onVerified?.(bytes.byteLength);
    files.push([file, bytes]);
  }
  return { source: "local", files };
}
function hubCatalogOwnerOfDialectV1(index, artifactKind) {
  const owners = index.modules.filter((entry) => entry.dialectArtifactKinds.includes(artifactKind));
  return owners.length === 1 ? owners[0] : null;
}
function hubCatalogClosureV1(index, pluginId) {
  const byId = new Map(index.modules.map((entry) => [entry.pluginId, entry]));
  const members = /* @__PURE__ */ new Set();
  const visiting = /* @__PURE__ */ new Set();
  const order = [];
  const visit = (id) => {
    if (members.has(id)) return true;
    const entry = byId.get(id);
    if (entry === void 0 || visiting.has(id)) return false;
    visiting.add(id);
    if (!entry.dependencies.every(visit)) return false;
    visiting.delete(id);
    members.add(id);
    order.push(entry);
    return true;
  };
  if (!visit(pluginId)) return null;
  for (let grew = true; grew; ) {
    grew = false;
    for (const entry of index.modules) {
      if (entry.extendsPluginId === null || !members.has(entry.extendsPluginId) || members.has(entry.pluginId)) continue;
      if (!visit(entry.pluginId)) return null;
      grew = true;
    }
  }
  return order;
}
const $defs = { "id": { "maxLength": 256 }, "reference": { "required": ["$schema", "spaceId", "artifactId", "kind", "pin"] } };
const schema = {
  "const": { "topic": "os.artifact.request", "capabilities": { "list": "registry-query", "kinds": "registry-query", "describe": "artifact-read", "read": "artifact-read", "unwatch": "artifact-read", "write": "artifact-write", "cancel": "artifact-write" }, "maximumRequestBytes": 4194304, "maximumWrites": 4096 },
  $defs
};
const ARTIFACT_REQUEST_TOPIC_V1 = schema.const.topic;
class ArtifactAccessErrorV1 extends Error {
  constructor(code, reason) {
    super(`${code}: ${reason}`);
    this.code = code;
    this.reason = reason;
    this.name = "ArtifactAccessErrorV1";
  }
  code;
  reason;
}
const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const isId = (value) => typeof value === "string" && value.length > 0 && value.length <= schema.$defs.id.maxLength;
const onlyKeys = (value, keys) => Object.keys(value).every((key) => keys.includes(key));
const flag = (value) => value === void 0 || typeof value === "boolean";
function isReference(value) {
  if (!isRecord(value) || !onlyKeys(value, schema.$defs.reference.required)) return false;
  const pin = value.pin;
  return value.$schema === "artifact" && isId(value.spaceId) && isId(value.artifactId) && isId(value.kind) && (pin === "live" || isRecord(pin) && onlyKeys(pin, ["checkpoint"]) && isId(pin.checkpoint));
}
function isWrite(value) {
  if (!isRecord(value) || !isId(value.mutationId) || !isRecord(value.inputs) || value.op !== "create" && value.op !== "update") return false;
  if ([value.kind, value.spaceId, value.artifactId, value.mutation].some((entry) => entry !== void 0 && !isId(entry)) || value.name !== void 0 && typeof value.name !== "string") return false;
  return value.op === "create" ? isId(value.kind) : isId(value.artifactId);
}
function decodeArtifactRequestV1(payload) {
  if (payload.length > schema.const.maximumRequestBytes) return null;
  let value;
  try {
    value = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(payload)));
  } catch {
    return null;
  }
  if (!isRecord(value) || !isId(value.requestId) || !isId(value.responseAction)) return null;
  const only = (...keys) => onlyKeys(value, ["requestId", "responseAction", "op", ...keys]);
  const valid = value.op === "kinds" ? only() : value.op === "list" ? only("spaceId") && (value.spaceId === void 0 || isId(value.spaceId)) : value.op === "describe" ? only("artifact", "kind", "progress") && flag(value.progress) && (value.artifact === void 0 ? isId(value.kind) : value.kind === void 0 && isReference(value.artifact)) : value.op === "read" ? only("artifact", "watch", "progress") && isReference(value.artifact) && flag(value.watch) && flag(value.progress) : value.op === "unwatch" ? only("watchId") && isId(value.watchId) : value.op === "cancel" ? only("cancelId") && isId(value.cancelId) : value.op === "write" && only("writes", "progress") && flag(value.progress) && Array.isArray(value.writes) && value.writes.length > 0 && value.writes.length <= schema.const.maximumWrites && value.writes.every(isWrite);
  return valid ? value : null;
}
function releaseArtifactWatchesV1(watches, gone) {
  for (const [key, stop] of watches) {
    if (!gone(key.slice(0, key.indexOf("\0")))) continue;
    watches.delete(key);
    stop();
  }
}
async function answerArtifactRequestV1({ payload, owner, capabilities, port, watches, reply }) {
  const request = decodeArtifactRequestV1(payload);
  if (request === null) return false;
  const { requestId, responseAction } = request;
  const succeed = (value) => reply(responseAction, { requestId, ok: true, value });
  const refuse = (code, reason) => reply(responseAction, { requestId, ok: false, error: { code, ...reason === void 0 ? {} : { reason } } });
  const right = request.op === "describe" && request.kind !== void 0 ? schema.const.capabilities.write : schema.const.capabilities[request.op];
  if (!capabilities.includes(right)) {
    await refuse("capability");
    return true;
  }
  if (port === void 0) {
    await refuse("unavailable");
    return true;
  }
  const key = (watchId) => `${owner}\0${watchId}`;
  const stop = (watchId) => {
    watches.get(key(watchId))?.();
    watches.delete(key(watchId));
  };
  const controller = new AbortController();
  const running = () => controller.abort();
  const settle = () => {
    if (watches.get(key(requestId)) === running) watches.delete(key(requestId));
  };
  const step = async (done, total, phase) => {
    if (request.progress === true && !await reply(responseAction, { requestId, ok: true, progress: { done, total, ...phase === void 0 ? {} : { phase } } })) controller.abort();
  };
  const control = { signal: controller.signal, opening: () => step(0, 1, "opening") };
  try {
    if (request.op === "kinds") await succeed(await port.kinds());
    else if (request.op === "list") await succeed(await port.list(request.spaceId));
    else if (request.op === "unwatch" || request.op === "cancel") {
      stop(request.op === "unwatch" ? request.watchId : request.cancelId);
      await succeed(null);
    } else if (request.op === "describe") {
      watches.set(key(requestId), running);
      const described = await port.describe(request.artifact === void 0 ? { kind: request.kind } : { artifact: request.artifact }, control);
      if (!controller.signal.aborted) await succeed(described);
    } else if (request.op === "read") {
      stop(requestId);
      watches.set(key(requestId), running);
      const changed = request.watch === true ? (snapshot) => void succeed(snapshot).then((alive) => {
        if (!alive) stop(requestId);
      }) : null;
      const reading = await port.read(request.artifact, changed, control);
      if (controller.signal.aborted) reading.stop();
      else {
        if (changed === null) reading.stop();
        else watches.set(key(requestId), reading.stop);
        if (!await succeed(reading.snapshot)) stop(requestId);
      }
    } else {
      const permitted = [];
      const refused = [];
      for (const write of request.writes) {
        if (await port.mayWrite(write)) permitted.push(write);
        else refused.push({ mutationId: write.mutationId, code: "missing-right" });
      }
      watches.set(key(requestId), running);
      let done = 0;
      const progress = (count, total) => {
        done = count;
        return step(count, total);
      };
      await succeed([...permitted.length > 0 ? await port.write(permitted, { signal: controller.signal, progress, opening: () => step(done, permitted.length, "opening") }) : [], ...refused]);
    }
  } catch (error) {
    if (!controller.signal.aborted) {
      if (error instanceof ArtifactAccessErrorV1) await refuse(error.code, error.reason);
      else await refuse("unavailable");
    }
  } finally {
    if (request.op === "read" || request.op === "describe" || request.op === "write") settle();
  }
  return true;
}
export {
  ARTIFACT_REQUEST_TOPIC_V1 as A,
  PLUGIN_MODULE_STORE_V1 as P,
  TrustedPluginModuleRefusalV1 as T,
  hubCatalogOwnerOfDialectV1 as a,
  hubCatalogClosureV1 as b,
  createBundledPluginSource as c,
  hubProgramReuseMatchesV1 as d,
  extensionRegistryFromCatalog as e,
  answerArtifactRequestV1 as f,
  document as g,
  hubProgramIdV1 as h,
  trustedPluginModuleSourceOfEntryV1 as i,
  PluginModuleUnavailableError as j,
  resolvePluginModuleSourceV1 as k,
  localPluginModuleRootV1 as l,
  multiplexPluginSources as m,
  PLUGIN_MODULE_TRANSFER_RETRY_V1 as n,
  ArtifactAccessErrorV1 as o,
  parseHubProgramIdV1 as p,
  releaseArtifactWatchesV1 as r,
  trustedPluginModuleBundleSha256V1 as t,
  utf8OrderV1 as u,
  verifyTrustedPluginModuleFileV1 as v
};
