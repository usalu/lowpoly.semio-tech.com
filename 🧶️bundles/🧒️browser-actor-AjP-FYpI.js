const BROWSER_ACTOR_CHILD_LIMITS = Object.freeze({ actors: 2, actorBytes: 67108864, messageBytes: 262144, outputBytes: 1048576, bootMs: 3e4, loadMs: 15e3, loadBytesPerMs: 1024, invokeMs: 5e3, wasiOutputBytes: 65536, wasiOutputWrites: 128 });
const BROWSER_ACTOR_CHILD_LOAD_STAGES = Object.freeze(["received", "verified", "importing", "imported", "decode", "compile", "instantiate", "activating", "active"]);
const BROWSER_ACTOR_CHILD_SCHEMA = "semio.os.browser-actor-child/v1";
const BROWSER_ACTOR_CHILD_REJECTION_LIMITS = Object.freeze({ pathBytes: 128, classBytes: 64, messageBytes: 512, frameBytes: 256, frames: 4 });
function childRecord(value, keys) {
  if (!value || typeof value !== "object" || ![Object.prototype, null].includes(Object.getPrototypeOf(value))) return false;
  const descriptors = Object.getOwnPropertyDescriptors(value);
  return Reflect.ownKeys(value).length === keys.length && keys.every((key) => Object.hasOwn(descriptors, key) && Object.hasOwn(descriptors[key], "value"));
}
const WIT_NUMERIC_LIST_TYPES = [Uint8Array, Int8Array, Uint16Array, Int16Array, Uint32Array, Int32Array, BigUint64Array, BigInt64Array, Float32Array, Float64Array];
function isWitNumericList(value) {
  return WIT_NUMERIC_LIST_TYPES.some((type) => value instanceof type);
}
function measureChildValue(value, limit) {
  let bytes = 0, nodes = 0;
  const objects = /* @__PURE__ */ new Set(), transfers = [];
  const charge = (length) => {
    bytes += length;
    if (bytes > limit) throw new Error("browser actor child: message bound");
  };
  const visit = (item, depth) => {
    if (++nodes > 4096 || depth > 32) throw new Error("browser actor child: value depth/nodes");
    charge(8);
    if (item === null || item === void 0 || typeof item === "boolean") return;
    if (typeof item === "number") {
      if (!Number.isFinite(item)) throw new Error("browser actor child: non-finite value");
      return;
    }
    if (typeof item === "bigint") {
      if (item < -0x8000000000000000n || item > 0xffffffffffffffffn) throw new Error("browser actor child: bigint bound");
      return;
    }
    if (typeof item === "string") {
      if (item.length > limit - bytes) throw new Error("browser actor child: string bound");
      charge(new TextEncoder().encode(item).length);
      return;
    }
    if (typeof item !== "object") throw new Error("browser actor child: unsupported value type " + typeof item);
    if (objects.has(item)) throw new Error("browser actor child: value alias");
    objects.add(item);
    if (item instanceof ArrayBuffer || isWitNumericList(item)) {
      const buffer = item instanceof ArrayBuffer ? item : item.buffer;
      if (!(buffer instanceof ArrayBuffer) || buffer.resizable || !(item instanceof ArrayBuffer) && (item.byteOffset !== 0 || item.byteLength !== buffer.byteLength) || transfers.includes(buffer)) throw new Error("browser actor child: exclusive fixed buffer required");
      new Uint8Array(buffer);
      charge(buffer.byteLength);
      transfers.push(buffer);
      return;
    }
    const descriptors = Object.getOwnPropertyDescriptors(item);
    const keys = Reflect.ownKeys(item);
    if (Array.isArray(item)) {
      if (keys.length !== item.length + 1 || item.length > 4096) throw new Error("browser actor child: dense array required");
      for (let index = 0; index < item.length; index++) {
        const descriptor = descriptors[String(index)];
        if (!descriptor || !Object.hasOwn(descriptor, "value")) throw new Error("browser actor child: own array data required");
        visit(descriptor.value, depth + 1);
      }
      return;
    }
    if (![Object.prototype, null].includes(Object.getPrototypeOf(item)) || keys.length > 4096) throw new Error("browser actor child: record required");
    for (const key of keys) {
      if (typeof key !== "string" || !Object.hasOwn(descriptors[key], "value")) throw new Error("browser actor child: own record data required");
      visit(key, depth + 1);
      visit(descriptors[key].value, depth + 1);
    }
  };
  visit(value, 0);
  return { bytes, transfers };
}
function childBindingMatches(value, binding2) {
  if (!value || typeof value !== "object") return false;
  const fields = Object.getOwnPropertyDescriptors(value);
  return fields.schema?.value === binding2.schema && fields.nonce?.value === binding2.nonce && fields.generation?.value === binding2.generation;
}
function boundChildText(value, limit) {
  if (new TextEncoder().encode(value).byteLength <= limit) return value;
  let end = value.length;
  while (end > 0 && new TextEncoder().encode(value.slice(0, end)).byteLength > limit - 3) end -= 1;
  return value.slice(0, end) + "...";
}
function childRejectionReason(phase2, path, error) {
  const text = (read) => {
    try {
      const value = read();
      return typeof value === "string" ? value : null;
    } catch {
      return null;
    }
  };
  const route = path.filter((name) => typeof name === "string").join("/");
  const errorClass = text(() => error?.name) || text(() => error?.constructor?.name) || typeof error;
  const payload = text(() => {
    const value = error?.payload;
    return value === void 0 ? void 0 : JSON.stringify(value, (_key, item) => typeof item === "bigint" ? item.toString() : item instanceof Uint8Array ? `<${item.byteLength} bytes>` : item);
  });
  const message = payload ?? text(() => error?.message) ?? text(() => String(error)) ?? "";
  return Object.freeze({
    phase: phase2,
    path: boundChildText(route, BROWSER_ACTOR_CHILD_REJECTION_LIMITS.pathBytes),
    errorClass: boundChildText(errorClass, BROWSER_ACTOR_CHILD_REJECTION_LIMITS.classBytes),
    message: boundChildText(message, BROWSER_ACTOR_CHILD_REJECTION_LIMITS.messageBytes),
    frame: boundChildText(childRejectionFrame(text(() => error?.stack)), BROWSER_ACTOR_CHILD_REJECTION_LIMITS.frameBytes)
  });
}
function childRejectionFrame(stack) {
  const frames = [];
  for (const line of (stack ?? "").split("\n").slice(1)) {
    const at = /^\s*at\s+(?:(?:async\s+)?([^\s(]+)\s+)?\(?.*?:(\d+):(\d+)\)?\s*$/u.exec(line);
    if (at) frames.push((at[1] ?? "<anonymous>").split("/").pop() + "@" + at[2] + ":" + at[3]);
    if (frames.length >= BROWSER_ACTOR_CHILD_REJECTION_LIMITS.frames) break;
  }
  return frames.join("<");
}
async function childSha256(bytes) {
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)), (value) => value.toString(16).padStart(2, "0")).join("");
}
const child = globalThis;
let port = null, binding = null;
let actor = null, phase = "boot";
let sequence = 0, busy = false, actorId = "", moduleUrl = null;
const control = new AbortController();
const send = (value, transfers = []) => port?.postMessage({ ...binding, ...value }, transfers);
const retire = () => {
  if (phase === "closed") return;
  phase = "closed";
  control.abort();
  if (moduleUrl) URL.revokeObjectURL(moduleUrl);
  moduleUrl = null;
  const ownedActor = actor;
  actor = null;
  void ownedActor?.close().catch(() => {
  });
  if (port) {
    port.onmessage = null;
    port.onmessageerror = null;
    port.close();
    port = null;
  }
  child.close();
};
const fault = (reason) => {
  try {
    send(reason ? { kind: "fault", reason } : { kind: "fault" });
  } finally {
    retire();
  }
};
const denied = () => {
  throw new Error("browser actor child: host effect denied");
};
let wasiOutputBytes = 0, wasiOutputWrites = 0;
const wasiPort = Object.freeze({
  nowNs() {
    if (phase !== "loading" && phase !== "active") throw new Error("browser actor child: retired WASI clock");
    return BigInt(Math.floor(performance.now() * 1e6));
  },
  wallNs() {
    if (phase !== "loading" && phase !== "active") throw new Error("browser actor child: retired WASI clock");
    return BigInt(Date.now()) * 1000000n;
  },
  write(channel, bytes) {
    if (phase !== "loading" && phase !== "active" || channel !== "stdout" && channel !== "stderr" || !(bytes instanceof Uint8Array) || bytes.byteLength > BROWSER_ACTOR_CHILD_LIMITS.wasiOutputBytes - wasiOutputBytes || wasiOutputWrites >= BROWSER_ACTOR_CHILD_LIMITS.wasiOutputWrites) throw new Error("browser actor child: WASI output capacity");
    measureChildValue(bytes, BROWSER_ACTOR_CHILD_LIMITS.messageBytes);
    wasiOutputBytes += bytes.byteLength;
    wasiOutputWrites++;
    if (bytes.byteLength) (channel === "stdout" ? console.log : console.warn)("[browser actor " + channel + "] " + new TextDecoder().decode(bytes));
  },
  exit() {
    fault();
  }
});
const hostPort = Object.freeze({ dispatch: denied, cancelEffect: () => "closed", log: denied, traceSpan: denied, nowMs: () => BigInt(Date.now()), operationClockUs: () => BigInt(Math.floor(performance.now() * 1e3)), wasi: wasiPort });
let announcedStage = null, announcedBytes = 0;
const LOAD_PROGRESS_UNIT_BYTES = 4 * 1024 * 1024;
const announce = (stage, completedBytes, totalBytes) => {
  if (phase !== "loading" || !BROWSER_ACTOR_CHILD_LOAD_STAGES.includes(stage) || !Number.isSafeInteger(completedBytes) || !Number.isSafeInteger(totalBytes) || completedBytes < 0 || completedBytes > totalBytes) return;
  if (stage === announcedStage && completedBytes < totalBytes && completedBytes - announcedBytes < LOAD_PROGRESS_UNIT_BYTES) return;
  announcedStage = stage;
  announcedBytes = completedBytes;
  send({ kind: "progress", stage, completedBytes, totalBytes });
};
function bundleProgress(frame) {
  if (!frame || typeof frame !== "object") return;
  const { phase: stage, completed, total } = frame;
  if (typeof stage !== "string" || !BROWSER_ACTOR_CHILD_LOAD_STAGES.includes(stage)) return;
  const completedBytes = typeof completed === "number" ? completed : 0, totalBytes = typeof total === "number" ? total : 0;
  announce(stage, Math.min(completedBytes, totalBytes), totalBytes);
}
async function receive(value) {
  if (!binding || phase === "closed" || !childBindingMatches(value, binding)) return;
  const exact = (...keys) => childRecord(value, ["schema", "nonce", "generation", "kind", ...keys]);
  if (value.kind === "close" && exact()) {
    retire();
    return;
  }
  if (value.kind === "load" && exact("bytes", "sha256") && phase === "ready") {
    phase = "loading";
    const bytes = value.bytes;
    try {
      if (!(bytes instanceof ArrayBuffer) || bytes.byteLength < 1 || bytes.byteLength > BROWSER_ACTOR_CHILD_LIMITS.actorBytes || bytes.resizable || typeof value.sha256 !== "string" || !/^[0-9a-f]{64}$/.test(value.sha256)) throw new Error("load shape");
      const byteLength = bytes.byteLength;
      announce("received", byteLength, byteLength);
      const sha256 = await childSha256(bytes);
      if (sha256 !== value.sha256 || phase !== "loading") throw new Error("load digest");
      announce("verified", byteLength, byteLength);
      moduleUrl = URL.createObjectURL(new Blob([bytes], { type: "text/javascript" }));
      let module;
      announce("importing", 0, byteLength);
      try {
        module = await import(
          /* @vite-ignore */
          moduleUrl
        );
      } finally {
        URL.revokeObjectURL(moduleUrl);
        moduleUrl = null;
        new Uint8Array(bytes).fill(0);
      }
      if (phase !== "loading" || typeof module.activate !== "function") throw new Error("load activation");
      announce("imported", byteLength, byteLength);
      announce("activating", 0, byteLength);
      actor = await module.activate({ actorId, activationGeneration: BigInt(binding.generation) }, hostPort, { signal: control.signal, onProgress: bundleProgress });
      if (!actor || typeof actor.invoke !== "function" || typeof actor.close !== "function" || phase !== "loading") throw new Error("activation shape");
      announce("active", byteLength, byteLength);
      phase = "active";
      send({ kind: "loaded", byteLength, sha256 });
    } catch (error) {
      try {
        new Uint8Array(bytes).fill(0);
      } catch {
      }
      fault(childRejectionReason("load", ["activate"], error));
    }
    return;
  }
  if (value.kind === "invoke" && exact("sequence", "path", "args") && phase === "active" && !busy && Number.isSafeInteger(value.sequence) && value.sequence === sequence + 1) {
    if (!Array.isArray(value.path) || value.path.length < 1 || value.path.length > 2 || value.path.some((name) => typeof name !== "string" || name.length < 1 || name.length > 256) || !Array.isArray(value.args) || value.args.length > 64) {
      fault();
      return;
    }
    sequence = value.sequence;
    busy = true;
    try {
      measureChildValue([value.path, value.args], BROWSER_ACTOR_CHILD_LIMITS.messageBytes);
      const result = await actor.invoke(value.path, value.args);
      if (phase !== "active") return;
      const measured = measureChildValue(result, BROWSER_ACTOR_CHILD_LIMITS.outputBytes);
      send({ kind: "result", sequence, value: result }, measured.transfers);
      send({ kind: "transferred", sequence, detached: measured.transfers.filter((buffer) => buffer.byteLength === 0).length });
    } catch (error) {
      if (phase === "active") send({ kind: "rejected", sequence, reason: childRejectionReason("invoke", value.path, error) });
    } finally {
      busy = false;
    }
    return;
  }
  fault();
}
child.onmessage = (event) => {
  const value = event.data;
  if (phase !== "boot" || !childRecord(value, ["schema", "nonce", "generation", "kind", "actorId", "port"]) || value.schema !== BROWSER_ACTOR_CHILD_SCHEMA || value.kind !== "init" || typeof value.nonce !== "string" || !/^[0-9a-f-]{36}$/.test(value.nonce) || typeof value.generation !== "string" || !/^[1-9][0-9]{0,19}$/.test(value.generation) || BigInt(value.generation) > 0xffffffffffffffffn || typeof value.actorId !== "string" || value.actorId.length < 1 || value.actorId.length > 512 || /[\x00-\x1f\x7f]/.test(value.actorId) || !(value.port instanceof MessagePort)) {
    fault();
    return;
  }
  binding = { schema: BROWSER_ACTOR_CHILD_SCHEMA, nonce: value.nonce, generation: value.generation };
  actorId = value.actorId;
  port = value.port;
  phase = "ready";
  child.onmessage = null;
  port.onmessage = (event2) => {
    void receive(event2.data).catch((error) => fault(childRejectionReason(phase === "loading" ? "load" : "invoke", [], error)));
  };
  port.onmessageerror = () => fault();
  port.start();
  send({ kind: "ready" });
};
