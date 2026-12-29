const $defs$3 = { "PluginModuleWorkerCapabilityV1": { "const": "semio.plugin-module-store-capability/v1" }, "PluginModuleStoreRecordV1": { "required": ["schema", "generationId", "entry", "installedAtMs"], "properties": { "schema": { "const": "semio.os.plugin-module-store-record/v1" }, "installedAtMs": { "maximum": 9007199254740991 } } } };
var document = {
  $defs: $defs$3,
  "x-semio-constants": { "name": "semio-plugin-module-store-v1", "storeRoot": "/_semio/plugin-module-store/v1", "serveRoute": "/_semio/plugin-modules", "lockPrefix": "semio.plugin-module:", "storeLock": "semio.plugin-module-store", "programSeparator": "@" }
};
const PLUGIN_MODULE_STORE_V1 = Object.freeze({ ...document["x-semio-constants"] });
const PLUGIN_MODULE_WORKER_CAPABILITY_V1 = document.$defs.PluginModuleWorkerCapabilityV1.const;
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
  const required = parseVersionPin(pin);
  const version = parseVersion(actual);
  return required !== null && version === required;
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
  const hash = reference.indexOf("#"), document2 = hash < 0 ? reference : reference.slice(0, hash), fragment = decodeURIComponent(hash < 0 ? "" : reference.slice(hash + 1)), id = resolveSchemaDocumentReference(document2, typeof jsonSchemaSubsetObject(scope2.root)?.$id === "string" ? jsonSchemaSubsetObject(scope2.root).$id : void 0);
  const currentId = jsonSchemaSubsetObject(scope2.root)?.$id, originalId = jsonSchemaSubsetObject(scope2.originalRoot)?.$id;
  const root = document2 === "" || typeof currentId === "string" && resolveSchemaDocumentReference(currentId) === id ? scope2.root : typeof originalId === "string" && resolveSchemaDocumentReference(originalId) === id ? scope2.originalRoot : scope2.documents.get(id);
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
    const id = resolveSchemaDocumentReference(declared);
    if (indexed.has(id)) throw Error("duplicate sibling schema id " + id);
    indexed.set(id, document2);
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
    const required = Array.isArray(contract.required) ? contract.required.filter((key) => typeof key === "string") : [];
    const dependencies = Object.entries(jsonSchemaSubsetObject(contract.dependencies) ?? {}).map(([key, value]) => [key, Array.isArray(value) ? value.filter((name) => typeof name === "string") : prepare(value, scope22)]);
    const properties = jsonSchemaSubsetObject(contract.properties) ?? {};
    const entries = Object.entries(properties).map(([key, child]) => [key, prepare(child, scope22)]);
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
      const object = jsonSchemaSubsetObject(value);
      if (object) {
        const keys = Object.keys(object), size = keys.length;
        if (typeof contract.minProperties === "number" && size < contract.minProperties) errors.push(`${path} must contain at least ${contract.minProperties} property(s)`);
        if (typeof contract.maxProperties === "number" && size > contract.maxProperties) errors.push(`${path} must contain at most ${contract.maxProperties} property(s)`);
        for (const key of required) if (!Object.hasOwn(object, key)) errors.push(`${path}/${key} is required`);
        for (const [key, dependency] of dependencies) if (Object.hasOwn(object, key)) {
          if (typeof dependency === "function") errors.push(...dependency(value, path));
          else for (const name of dependency) if (!Object.hasOwn(object, name)) errors.push(`${path}/${name} is required by ${key}`);
        }
        for (const [key, child] of entries) if (Object.hasOwn(object, key)) errors.push(...child(object[key], `${path}/${key}`));
        for (const key of keys) {
          if (names) errors.push(...names(key, `${path}/${key} (name)`));
          let matched = false;
          for (const [pattern22, child] of patterns) if (pattern22.test(key)) {
            matched = true;
            errors.push(...child(object[key], `${path}/${key}`));
          }
          if (Object.hasOwn(properties, key) || matched) continue;
          if (contract.additionalProperties === false) errors.push(`${path}/${key} is not allowed`);
          else if (additional) errors.push(...additional(object[key], `${path}/${key}`));
        }
      }
      return errors;
    };
    return check2;
  };
  const check = prepare(schema2, scope2);
  return Object.freeze({ validate: (value) => check(value, "") });
}
const $defs$2 = /* @__PURE__ */ JSON.parse('{"PluginTags":{"description":"Unlocalized group identifiers declared by a plugin. A plugin can belong to several groups.","type":"array","maxItems":256,"items":{"type":"string","maxLength":256,"pattern":"^[a-z0-9]+(-[a-z0-9]+)*$"},"uniqueItems":true,"default":[]},"CapabilityDescription":{"description":"💬️ What an agent-published verb says about itself in `semantics.description` — every `ActionDefinition`/`CommandDefinition` whose resolved `CapabilityAudience` is `agent` MUST declare one. The `LocalizedLabel` matrix (terminology × locale): every cell is one to three sentences on one line saying what the verb does, to what, and with which consequence; a destructive or export verb names exactly what is lost or written. English AND German, no default language. Three cross-field rules a JSON Schema cannot state are part of this contract and are enforced identically by Rust `catalog::description_problems` and TypeScript `capabilityDescriptionProblems` (`🌉️mcp/🗂️catalog`): the German cell differs from the English cell, no cell repeats the verb\'s own title in that locale, and no two verbs of one app share an English description.","type":"object","additionalProperties":false,"required":["native","reuse"],"properties":{"native":{"$ref":"#/$defs/CapabilityDescriptionLocales"},"reuse":{"$ref":"#/$defs/CapabilityDescriptionLocales"}}},"CapabilityDescriptionLocales":{"description":"🌐️ One terminology row of a `CapabilityDescription`: an English and a German sentence, both required.","type":"object","additionalProperties":false,"required":["de","en"],"properties":{"de":{"$ref":"#/$defs/CapabilityDescriptionSentence"},"en":{"$ref":"#/$defs/CapabilityDescriptionSentence"}}},"CapabilityDescriptionSentence":{"description":"✍️ One cell of a `CapabilityDescription`: starts with a capital letter or digit, stays on one line, ends with sentence punctuation, and is long enough to name an object and a consequence.","type":"string","minLength":24,"maxLength":480,"pattern":"^[A-ZÄÖÜ0-9].*[.!?]$"},"AppRef":{"type":"object","additionalProperties":false,"required":["pluginId","appId"],"properties":{"pluginId":{"type":"string","x-semio-ui":{"widget":"text","role":"value","label":{"en":"Plugin","de":"Plugin"},"group":"app","order":10}},"appId":{"type":"string","x-semio-ui":{"widget":"text","role":"value","label":{"en":"App","de":"App"},"group":"app","order":20}}}},"AppRole":{"type":"string","enum":["viewer","editor"]},"ToolRunDefinition":{"$ref":"https://json.schemas.assets.semio-tech.com/framework/tool-run/schema.json#/$defs/ToolRunDefinition"},"ToolDefinition":{"type":"object","additionalProperties":false,"required":["id","label","iconId"],"properties":{"id":{"type":"string","minLength":1},"label":{"$ref":"https://json.schemas.assets.semio-tech.com/framework/tool-run/schema.json#/$defs/LocalizedLabel"},"iconId":{"type":"string","minLength":1},"keys":{"type":"string","minLength":1},"run":{"$ref":"#/$defs/ToolRunDefinition"}}},"UtilityDefinition":{"type":"object","additionalProperties":false,"required":["id","label","iconId"],"properties":{"id":{"type":"string","minLength":1},"label":{"$ref":"https://json.schemas.assets.semio-tech.com/framework/tool-run/schema.json#/$defs/LocalizedLabel"},"iconId":{"type":"string","minLength":1},"group":{"type":"string"},"groupLabel":{"$ref":"https://json.schemas.assets.semio-tech.com/framework/tool-run/schema.json#/$defs/LocalizedLabel"},"keys":{"type":"string","minLength":1},"cursor":{"type":"string"},"category":{"enum":["selection","utilities","history","sync"]},"allowsActionsWhileActive":{"type":"boolean"},"run":{"$ref":"#/$defs/ToolRunDefinition"}}},"ShellFooterItemV1":{"type":"object","additionalProperties":false,"required":["id","placement","caption","logos"],"properties":{"id":{"type":"string","minLength":1},"placement":{"enum":["leading","trailing"]},"caption":{"type":"object","additionalProperties":false,"required":["en","de"],"properties":{"en":{"type":"string"},"de":{"type":"string"}}},"separator":{"type":"object","additionalProperties":false,"required":["en","de"],"properties":{"en":{"type":"string"},"de":{"type":"string"}}},"logos":{"type":"array","minItems":1,"items":{"type":"object","additionalProperties":false,"required":["href","src","alt"],"properties":{"href":{"type":"string","pattern":"^https://"},"src":{"type":"string","pattern":"^/"},"darkSrc":{"type":"string","pattern":"^/"},"alt":{"type":"string","minLength":1}}}}},"x-semio-formats":["🔣️jsonschema"]},"InputLabel":{"description":"🌐️ A localized input label or description: one text per locale ({en, de}), or the full LocalizedLabel matrix ({native: {en, de}, reuse: {en, de}}). Every locale is required and no text is empty — there is no default language.","oneOf":[{"$ref":"#/$defs/InputLabelLocales"},{"type":"object","additionalProperties":false,"required":["native","reuse"],"properties":{"native":{"$ref":"#/$defs/InputLabelLocales"},"reuse":{"$ref":"#/$defs/InputLabelLocales"}}}],"x-semio-formats":["🔣️jsonschema","🟦️typescript"]},"InputLabelLocales":{"description":"🌐️ One non-empty text per shell locale.","type":"object","additionalProperties":false,"required":["en","de"],"properties":{"en":{"type":"string","minLength":1},"de":{"type":"string","minLength":1}},"x-semio-formats":["🔣️jsonschema","🟦️typescript"]},"SchemaInvariant":{"description":"🧷️ One payload-intrinsic invariant a schema states that JSON Schema draft-07 cannot express (a cross-field or ordering rule): a stable kebab-case id, which a refusal outcome (`🎯️outcome`, code mutation.invariant) names as `invariant`, and its description per locale.","type":"object","additionalProperties":false,"required":["id","description"],"properties":{"id":{"type":"string","pattern":"^[a-z0-9]+(?:-[a-z0-9]+)*$"},"description":{"$ref":"#/$defs/InputLabelLocales"}},"x-semio-formats":["🔣️jsonschema","🟦️typescript"]},"SchemaInvariants":{"description":"🧷️ The value of one x-semio-invariant annotation: the invariants the annotated schema node states, each id unique within the annotation (one id may annotate every node it governs). Read by parseSchemaInvariants (TypeScript) and the schema-mutation-payload-parity lint.","type":"array","minItems":1,"items":{"$ref":"#/$defs/SchemaInvariant"},"x-semio-formats":["🔣️jsonschema","🟦️typescript"]},"FaultNoticeCode":{"description":"📢️ An app fault notice code: three or more dot-separated kebab segments — the app, the area, the refusal (generation3d.gumball.mesh-missing). Read by manifest::is_fault_notice_code (Rust) and isFaultNoticeCode (TypeScript).","type":"string","pattern":"^[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?:\\\\.[a-z][a-z0-9]*(?:-[a-z0-9]+)*){2,}$"},"FaultNoticeText":{"description":"🗣️ One notice text: not blank, each {name} placeholder a param name ([a-z][A-Za-z0-9]*) filled from Fault.params, no other brace. That every cell of a notice names the same placeholders is checked by validate_fault_notices / validateFaultNotices.","allOf":[{"type":"string","pattern":"\\\\S"},{"type":"string","pattern":"^[^{}]*(?:\\\\{[a-z][A-Za-z0-9]*\\\\}[^{}]*)*$"}]},"FaultNoticeLocales":{"description":"🌐️ One notice text per shell locale.","type":"object","additionalProperties":false,"required":["en","de"],"properties":{"en":{"$ref":"#/$defs/FaultNoticeText"},"de":{"$ref":"#/$defs/FaultNoticeText"}}},"FaultNoticeDefinition":{"description":"📢️ One app-declared fault notice (design §20.12, AppDefinition.faultNotices): the code a guest refusal carries and its text in every terminology × locale cell. Codes are unique within an app (validate_fault_notices).","type":"object","additionalProperties":false,"required":["code","label"],"properties":{"code":{"$ref":"#/$defs/FaultNoticeCode"},"label":{"type":"object","additionalProperties":false,"required":["native","reuse"],"properties":{"native":{"$ref":"#/$defs/FaultNoticeLocales"},"reuse":{"$ref":"#/$defs/FaultNoticeLocales"}}}}},"FaultNoticeTable":{"description":"📋️ An app\'s published fault notices, in declaration order.","type":"array","items":{"$ref":"#/$defs/FaultNoticeDefinition"}},"InputUi":{"description":"🎛️ The value of the x-semio-ui annotation on one mutation input (a leaf payload property or the $defs entry it references): UI facts only, never a validation constraint — hard bounds stay in the standard keywords. An outer annotation overrides the one on its $ref target key by key. Read by manifest::mutation_input_defs (Rust) and mutationInputDefs (TypeScript).","type":"object","additionalProperties":false,"properties":{"widget":{"enum":["slider","stepper","dial","toggle","select","segmented","text","multiline","vector","color","reference","hidden"]},"role":{"enum":["value","target","discriminator"]},"label":{"$ref":"#/$defs/InputLabel"},"description":{"$ref":"#/$defs/InputLabel"},"step":{"type":"number","exclusiveMinimum":0},"precision":{"type":"integer","minimum":0,"maximum":15},"softMin":{"type":"number"},"softMax":{"type":"number"},"snaps":{"type":"array","items":{"type":"number"}},"optionSource":{"description":"🗝️ A string choice\'s options when no enum lists them: the KEYS of the object this RFC 6901 pointer template leads to in the document the editor previews; each {field} segment takes the edited payload\'s top-level member of that name — an object\'s key, or, on an array, the record whose own member of that name equals it (/hostSnapshot/widgets/{id}/params). A UI fact only — the payload schema stays open, so the fold decides an unknown key.","type":"object","additionalProperties":false,"required":["snapshot"],"properties":{"snapshot":{"type":"string","pattern":"^/"}}},"valueSource":{"description":"📸️ The document value a command form shows for this input when it opens: an RFC 6901 pointer into the artifact snapshot, where a {argument} segment picks the record of an array whose id equals that argument\'s value. argument names the form argument where it is not the property\'s own name. A UI fact only; a pointer that resolves to nothing leaves the declared default.","type":"object","additionalProperties":false,"required":["snapshot"],"properties":{"snapshot":{"type":"string","pattern":"^/"},"argument":{"type":"string","minLength":1}}},"snapSource":{"oneOf":[{"type":"object","additionalProperties":false,"required":["step"],"properties":{"step":{"const":true}}},{"type":"object","additionalProperties":false,"required":["config"],"properties":{"config":{"type":"string","minLength":1}}},{"type":"object","additionalProperties":false,"required":["snapshot"],"properties":{"snapshot":{"type":"string","pattern":"^(/.*)?$"}}}]},"unit":{"type":"string","minLength":1},"displayUnit":{"type":"string","minLength":1},"displayFactor":{"type":"number","not":{"const":0}},"scale":{"enum":["linear","log"]},"group":{"type":"string","minLength":1},"order":{"type":"integer"},"options":{"type":"object","additionalProperties":{"$ref":"#/$defs/InputLabel"}},"ref":{"type":"object","additionalProperties":false,"properties":{"kind":{"oneOf":[{"type":"string","minLength":1},{"type":"array","minItems":1,"items":{"type":"string","minLength":1}}]},"domain":{"type":"string","minLength":1},"granularity":{"type":"string","minLength":1}}}},"x-semio-formats":["🔣️jsonschema","🟦️typescript"]},"InputLabelGlossary":{"description":"📚️ The framework input-label glossary (🛂️manifest/🔣️input-labels.json): a label in every locale for the most frequent mutation input names, the fallback when an input carries no x-semio-ui.label.","type":"object","additionalProperties":false,"required":["schema","labels"],"properties":{"schema":{"const":"semio.manifest.input-label-glossary/v1"},"labels":{"type":"object","minProperties":200,"additionalProperties":{"$ref":"#/$defs/InputLabelLocales"}}},"x-semio-formats":["🔣️jsonschema","🟦️typescript"]},"InteractionOwner":{"description":"The one slot that owns an interaction domain\'s selection: an app-wide Tool (mode tool or ambient tool) or a window-specific Utility. `broadcast` on the selection spec is peer presence, not window scope.","oneOf":[{"type":"object","additionalProperties":false,"required":["kind","id"],"properties":{"kind":{"const":"tool"},"id":{"type":"string","minLength":1}}},{"type":"object","additionalProperties":false,"required":["kind","id"],"properties":{"kind":{"const":"utility"},"id":{"type":"string","minLength":1}}}]},"PanelSlot":{"description":"The slot a custom panel tab fills: the UI of one app-wide Tool, or the app-wide shell status surface (operation progress and cancellation).","oneOf":[{"type":"object","additionalProperties":false,"required":["kind","id"],"properties":{"kind":{"const":"tool"},"id":{"type":"string","minLength":1}}},{"type":"object","additionalProperties":false,"required":["kind"],"properties":{"kind":{"const":"status"}}}]},"InteractionOwnerDefinition":{"type":"object","additionalProperties":false,"required":["interactionId","owner"],"properties":{"interactionId":{"type":"string","minLength":1},"owner":{"$ref":"#/$defs/InteractionOwner"}}},"PanelSlotDefinition":{"type":"object","additionalProperties":false,"required":["panelTabId","slot"],"properties":{"panelTabId":{"type":"string","minLength":1},"slot":{"$ref":"#/$defs/PanelSlot"}}},"AppScopes":{"description":"Scope declarations of one app. Ambient tools are always-on app-wide Tools that no mode lists.","type":"object","additionalProperties":false,"properties":{"windowCatalogue":{"type":"boolean","description":"The windows\' Actions panels show the grouped catalogue the app publishes with its engagements."},"ambientTools":{"type":"array","items":{"$ref":"#/$defs/ToolDefinition"}},"interactionOwners":{"type":"array","items":{"$ref":"#/$defs/InteractionOwnerDefinition"}},"panelSlots":{"type":"array","items":{"$ref":"#/$defs/PanelSlotDefinition"}}}}}');
var schema$3 = {
  $defs: $defs$2
};
const tagSchema = schema$3.$defs.PluginTags;
const tags = compileJsonSchemaSubset(tagSchema);
function validPluginTags(value) {
  return Array.isArray(value) && value.length <= tagSchema.maxItems && tags.validate(value).length === 0;
}
const $defs$1 = { "DeploymentCatalogV1": { "properties": { "modules": { "items": { "properties": { "pluginId": { "type": "string", "pattern": "^[a-z0-9]+(?:-[a-z0-9]+)*$(?![\\s\\S])", "maxLength": 128 } } } } } }, "DeploymentModuleRoutesV1": { "properties": { "plugin": { "const": "/🔌️plugin-modules" }, "extension": { "const": "/🧩️extension-modules" } } }, "PluginModuleIdentityV1": { "maxLength": 256 }, "PluginModuleDigestV1": { "pattern": "^[0-9a-f]{64}$" }, "TrustedPluginModulePathV1": { "maxLength": 1024, "pattern": "^(?:(?!\\.{1,2}/)[^/\\\\\\u0000-\\u001f\\u007f?#%]+/){0,15}(?!\\.{1,2}$)[^/\\\\\\u0000-\\u001f\\u007f?#%]+$" }, "TrustedPluginModuleFileV1": { "required": ["path", "byteLength", "sha256", "blake3"], "properties": { "byteLength": { "maximum": 67108864 } } }, "TrustedPluginModuleBundleV1": { "required": ["schema", "pluginId", "packageId", "version", "sourceComponentSha256", "sourceDescriptorByteSha256", "moduleDirectory", "entry", "files"], "properties": { "schema": { "const": "semio.os.plugin-module/v1" }, "moduleDirectory": { "maxLength": 128, "pattern": "^(?!\\.{1,2}$)[^/\\\\\\u0000-\\u001f\\u007f?#%]+$" }, "files": { "minItems": 4, "maxItems": 256 } } }, "TrustedPluginModuleIndexEntryV1": { "required": ["pluginId", "packageId", "version", "componentSha256", "descriptorByteSha256", "receiptSha256", "dependencies", "dialectArtifactKinds", "extendsPluginId", "bundleSha256", "bundleByteLength", "entry"], "properties": { "dependencies": { "maxItems": 256, "items": { "required": ["pluginId", "version"], "properties": { "version": { "description": "The exact version pin from the admitted package descriptor.", "type": "string", "maxLength": 63, "pattern": "^=(?:0|[1-9][0-9]{0,19})(?:\\.(?:0|[1-9][0-9]{0,19})){2}(?![\\s\\S])" } } } }, "dialectArtifactKinds": { "maxItems": 1024 }, "bundleByteLength": { "maximum": 65536 } } }, "TrustedPluginModuleIndexV1": { "required": ["schema", "generationId", "modules"], "properties": { "schema": { "const": "semio.os.plugin-module-index/v1" }, "modules": { "maxItems": 4096 } } } };
var schemaModule = {
  $defs: $defs$1
};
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
const dependencyProperties = indexEntryProperties.dependencies.items;
const DEPENDENCIES_MAX = indexEntryProperties.dependencies.maxItems;
const DEPENDENCY_VERSION_PATTERN = new RegExp(dependencyProperties.properties.version.pattern, "u");
const DIALECT_KINDS_MAX = indexEntryProperties.dialectArtifactKinds.maxItems;
const BUNDLE_KEYS = defs.TrustedPluginModuleBundleV1.required;
const FILE_KEYS = defs.TrustedPluginModuleFileV1.required;
const INDEX_KEYS = defs.TrustedPluginModuleIndexV1.required;
const INDEX_ENTRY_KEYS = defs.TrustedPluginModuleIndexEntryV1.required;
const refuse$1 = (reason) => {
  throw new TrustedPluginModuleRefusalV1(`trusted plugin module ${reason}`);
};
const utf8 = new TextEncoder();
function exactRecord$1(value, keys, optional = []) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return refuse$1("record is not an object");
  const record = value;
  if (!keys.every((key) => Object.hasOwn(record, key)) || Object.keys(record).some((key) => !keys.includes(key) && !optional.includes(key))) return refuse$1("record fields differ from the schema");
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
    const entry = exactRecord$1(candidate, INDEX_ENTRY_KEYS, ["tags"]);
    let tags2;
    if (Object.hasOwn(entry, "tags")) {
      if (!validPluginTags(entry.tags)) return refuse$1("index entry tags are invalid");
      tags2 = Object.freeze([...entry.tags]);
    }
    if (!Array.isArray(entry.dependencies) || entry.dependencies.length > DEPENDENCIES_MAX) return refuse$1("index dependencies are invalid");
    const dependencyIds = /* @__PURE__ */ new Set();
    const dependencies = entry.dependencies.map((value2) => {
      const { pluginId, version } = exactRecord$1(value2, dependencyProperties.required);
      if (!validIdentity(pluginId) || typeof version !== "string" || version.length > dependencyProperties.properties.version.maxLength || !DEPENDENCY_VERSION_PATTERN.test(version) || !versionSatisfies(version.slice(1), version) || dependencyIds.has(pluginId)) {
        return refuse$1("index dependency is invalid");
      }
      dependencyIds.add(pluginId);
      return Object.freeze({ pluginId, version });
    });
    const dialects = entry.dialectArtifactKinds;
    if (!validIdentity(entry.pluginId) || !validPackageId(entry.packageId) || !validIdentity(entry.version) || !validDigest$1(entry.componentSha256) || !validDigest$1(entry.descriptorByteSha256) || !validDigest$1(entry.receiptSha256) || !validDigest$1(entry.bundleSha256) || !validLength(entry.bundleByteLength, TRUSTED_PLUGIN_MODULE_BUNDLE_MAX_BYTES) || !validTrustedPluginModulePathV1(entry.entry) || !Array.isArray(dialects) || dialects.length > DIALECT_KINDS_MAX || !dialects.every(validIdentity) || dialects.some((kind, index) => index > 0 && utf8OrderV1(dialects[index - 1], kind) >= 0) || entry.extendsPluginId !== null && (!validIdentity(entry.extendsPluginId) || !dependencyIds.has(entry.extendsPluginId)))
      return refuse$1("index entry is invalid");
    return Object.freeze({
      pluginId: entry.pluginId,
      packageId: entry.packageId,
      version: entry.version,
      componentSha256: entry.componentSha256,
      descriptorByteSha256: entry.descriptorByteSha256,
      receiptSha256: entry.receiptSha256,
      dependencies: Object.freeze(dependencies),
      ...tags2 === void 0 ? {} : { tags: tags2 },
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
const PLUGIN_WORKER_CAPABILITY_V1 = PLUGIN_MODULE_WORKER_CAPABILITY_V1;
const scope = globalThis;
scope.addEventListener("install", (event) => {
  const install = event;
  const routes2 = install.addRoutes && scope.URLPattern ? install.addRoutes([
    { condition: { urlPattern: new scope.URLPattern({ pathname: `${PLUGIN_MODULE_STORE_V1.serveRoute}/*` }) }, source: "fetch-event" },
    { condition: { urlPattern: new scope.URLPattern({ pathname: "/*" }) }, source: "network" }
  ]).catch(() => void 0) : Promise.resolve();
  install.waitUntil(routes2);
});
scope.addEventListener("message", (event) => {
  const message = event;
  if (message.data === PLUGIN_WORKER_CAPABILITY_V1) message.ports[0]?.postMessage(true);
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
