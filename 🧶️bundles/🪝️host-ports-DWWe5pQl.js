import { _ as __vitePreload } from "./🧱️foundation-BiuhtXk-.js";
import { s as schemaModule, f as MODULE_VENDOR_DIRECTORY, b as MODULE_BRIDGE_FILE, e as pluginCatalogV1, d as admitPluginCatalogV1 } from "./📇️plugin-registry-xs02fl03.js";
import { u as utf8OrderV1, T as TrustedPluginModuleRefusalV1, g as document$1, t as trustedPluginModuleBundleSha256V1, i as trustedPluginModuleSourceOfEntryV1, P as PLUGIN_MODULE_STORE_V1, v as verifyTrustedPluginModuleFileV1, j as PluginModuleUnavailableError, l as localPluginModuleRootV1, k as resolvePluginModuleSourceV1, h as hubProgramIdV1, n as PLUGIN_MODULE_TRANSFER_RETRY_V1, o as ArtifactAccessErrorV1 } from "./🔌️plugin-source-CSseieTh.js";
const schema$2 = "semio.os.directory.access-policy/v1";
const grants = [{ "effect": "allow", "roles": ["authenticated"], "actions": ["space.create", "preference.record", "preference.read"] }, { "effect": "allow", "roles": ["admin"], "actions": ["space.create", "space.rename", "space.visibility", "space.archive", "space.delete", "member.upsert", "member.remove", "invite.create", "invite.revoke", "document.announce"] }, { "effect": "allow", "roles": ["owner"], "actions": ["space.archive", "space.delete"] }, { "effect": "allow", "roles": ["author"], "actions": ["space.rename", "space.visibility", "member.upsert", "member.remove", "invite.create", "invite.revoke", "document.announce", "agent.delegate", "document.read", "document.write", "document.check-in", "artifact.create", "blob.read", "blob.write"] }, { "effect": "allow", "roles": ["spectator"], "actions": ["document.read", "blob.read"] }, { "effect": "allow", "roles": ["share"], "actions": ["document.read"] }, { "effect": "allow", "roles": ["agent-reader"], "actions": ["document.read", "blob.read"] }, { "effect": "allow", "roles": ["agent-editor"], "actions": ["document.announce", "document.read", "document.write", "document.check-in", "artifact.create", "blob.read", "blob.write"] }, { "effect": "deny", "roles": ["admin", "owner", "author", "agent-editor"], "actions": ["document.write", "document.check-in", "artifact.create", "blob.write"], "spaceKinds": ["archive"] }];
const document = {
  schema: schema$2,
  grants
};
const $defs$3 = { "DirectoryAccessRoleV1": { "enum": ["admin", "owner", "author", "spectator", "share", "authenticated", "agent-reader", "agent-editor"] }, "DirectoryAccessActionV1": { "enum": ["space.create", "space.rename", "space.visibility", "space.archive", "space.delete", "member.upsert", "member.remove", "invite.create", "invite.revoke", "document.announce", "document.read", "document.write", "document.check-in", "artifact.create", "blob.read", "blob.write", "agent.delegate", "preference.record", "preference.read"] }, "DirectoryAccessGrantV1": { "properties": { "spaceKinds": { "items": { "enum": ["atelier", "studio", "archive"] } } } }, "DirectoryAccessPolicyV1": { "properties": { "schema": { "const": "semio.os.directory.access-policy/v1" }, "grants": { "minItems": 1, "maxItems": 64 } } } };
const schema$1 = {
  $defs: $defs$3
};
function exactRecord$2(value, required, optional = []) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) throw new Error("access policy requires an object");
  const row = value;
  if (required.some((key) => !Object.hasOwn(row, key)) || Object.keys(row).some((key) => !required.includes(key) && !optional.includes(key))) throw new Error("access policy fields differ from its schema");
  return row;
}
function choices(value, allowed) {
  if (!Array.isArray(value) || value.length === 0 || value.some((item) => typeof item !== "string" || !allowed.includes(item)) || new Set(value).size !== value.length) throw new Error("access policy choices must be known, nonempty and unique");
  return [...value];
}
function parseDirectoryAccessPolicyV1(value) {
  const row = exactRecord$2(value, ["schema", "grants"]), contract = schema$1.$defs.DirectoryAccessPolicyV1.properties;
  if (row.schema !== contract.schema.const || !Array.isArray(row.grants) || row.grants.length < contract.grants.minItems || row.grants.length > contract.grants.maxItems) throw new Error("access policy schema or grant count is invalid");
  const grants2 = row.grants.map((value2) => {
    const grant = exactRecord$2(value2, ["effect", "roles", "actions"], ["spaceKinds"]);
    if (grant.effect !== "allow" && grant.effect !== "deny") throw new Error("access policy effect is invalid");
    const roles = choices(grant.roles, schema$1.$defs.DirectoryAccessRoleV1.enum);
    const actions = choices(grant.actions, schema$1.$defs.DirectoryAccessActionV1.enum);
    return { effect: grant.effect, roles, actions, ...Object.hasOwn(grant, "spaceKinds") ? { spaceKinds: choices(grant.spaceKinds, schema$1.$defs.DirectoryAccessGrantV1.properties.spaceKinds.items.enum) } : {} };
  });
  return { schema: "semio.os.directory.access-policy/v1", grants: grants2 };
}
function directoryAccessPermits(policy, roles, action, spaceKind) {
  let allowed = false;
  for (const grant of policy.grants) {
    if (!grant.actions.includes(action) || !grant.roles.some((role) => roles.includes(role))) continue;
    if (grant.spaceKinds !== void 0 && spaceKind === void 0) continue;
    if (grant.effect === "deny") return false;
    allowed = true;
  }
  return allowed;
}
const properties = { "operationRevealDelay": { "anyOf": [{ "type": "integer", "minimum": 0, "maximum": 2e3, "multipleOf": 50 }, { "type": "null" }], "default": 400 } };
const $defs$2 = { "DataClasses": { "const": { "appearance": "persistedShared", "layout": "persistedLocalOnly", "driverId": "persistedShared", "customDrivers": "persistedShared", "locale": "persistedShared", "terminology": "persistedShared", "operationRevealDelay": "persistedLocalOnly", "themeId": "persistedShared", "customThemes": "persistedShared", "keybindingOverrides": "persistedShared", "namedLayouts": "persistedShared" } } };
const uiPreferencesSchema = {
  properties,
  $defs: $defs$2
};
const UI_OPERATION_REVEAL_DELAY_V1 = (() => {
  const declared = uiPreferencesSchema.properties.operationRevealDelay;
  const integer = declared.anyOf.find((branch) => branch.type === "integer");
  if (integer?.minimum === void 0 || integer.maximum === void 0 || integer.multipleOf === void 0) throw Error("operationRevealDelay declares no integer range in the ui-preferences schema");
  return Object.freeze({ default: declared.default, minimum: integer.minimum, maximum: integer.maximum, step: integer.multipleOf });
})();
const UI_PREFERENCE_DATA_CLASSES = uiPreferencesSchema.$defs.DataClasses.const;
const $defs$1 = /* @__PURE__ */ JSON.parse('{"PreferenceKeys":{"$comment":"The one UiPreferences key each mutation writes; its data class is that key\'s (`../../../🎨️ui-preferences/🔣️.json` DataClasses).","const":{"setAppearance":"appearance","setLayout":"layout","setDriver":"driverId","setCustomDriver":"customDrivers","setLocale":"locale","setTerminology":"terminology","setOperationRevealDelay":"operationRevealDelay","setTheme":"themeId","setCustomTheme":"customThemes","setKeybindingOverride":"keybindingOverrides","setNamedLayout":"namedLayouts"}},"SetAppearance":{"type":"object","additionalProperties":false,"required":["mutation","appearance"],"properties":{"mutation":{"type":"string","const":"setAppearance","x-semio-ui":{"widget":"hidden","role":"discriminator","label":{"en":"Preference","de":"Einstellung"}}},"appearance":{"anyOf":[{"type":"string","enum":["system","light","dark"]},{"type":"null"}],"x-semio-ui":{"widget":"segmented","role":"value","label":{"en":"Appearance","de":"Erscheinungsbild"},"options":{"system":{"en":"System","de":"System"},"light":{"en":"Light","de":"Hell"},"dark":{"en":"Dark","de":"Dunkel"}},"group":"shell","order":20}}},"x-semio-ui":{"label":{"en":"Appearance","de":"Erscheinungsbild"}}},"SetLayout":{"type":"object","additionalProperties":false,"required":["mutation","layout"],"properties":{"mutation":{"type":"string","const":"setLayout","x-semio-ui":{"widget":"hidden","role":"discriminator","label":{"en":"Preference","de":"Einstellung"}}},"layout":{"anyOf":[{"type":"string","enum":["desktop","tablet"]},{"type":"null"}],"x-semio-ui":{"widget":"segmented","role":"value","label":{"en":"Layout","de":"Layout"},"options":{"desktop":{"en":"Desktop","de":"Desktop"},"tablet":{"en":"Tablet","de":"Tablet"}},"group":"shell","order":20}}},"x-semio-ui":{"label":{"en":"Layout","de":"Layout"}}},"SetDriver":{"type":"object","additionalProperties":false,"required":["mutation","driverId"],"properties":{"mutation":{"const":"setDriver","x-semio-ui":{"widget":"hidden","role":"discriminator","label":{"en":"Preference","de":"Einstellung"}}},"driverId":{"anyOf":[{"type":"string"},{"type":"null"}],"x-semio-ui":{"widget":"text","role":"value","label":{"en":"Driver","de":"Treiber"},"description":{"en":"Id of the input driver; empty resets to the default.","de":"ID des Eingabetreibers; leer setzt auf den Standard zurück."},"group":"shell","order":20}}},"x-semio-ui":{"label":{"en":"Driver","de":"Treiber"}}},"SetCustomDriver":{"type":"object","additionalProperties":false,"required":["mutation","driverId","driver"],"properties":{"mutation":{"const":"setCustomDriver","x-semio-ui":{"widget":"hidden","role":"discriminator","label":{"en":"Preference","de":"Einstellung"}}},"driverId":{"type":"string","x-semio-ui":{"widget":"text","role":"value","label":{"en":"Driver ID","de":"Treiber-ID"},"group":"identity","order":20}},"driver":{"anyOf":[{"$ref":"#/$defs/UiDriver"},{"type":"null"}],"x-semio-ui":{"role":"value","label":{"en":"Driver","de":"Treiber"},"group":"record","order":30}}},"x-semio-ui":{"label":{"en":"Custom driver","de":"Eigener Treiber"}}},"SetLocale":{"type":"object","additionalProperties":false,"required":["mutation","locale"],"properties":{"mutation":{"type":"string","const":"setLocale","x-semio-ui":{"widget":"hidden","role":"discriminator","label":{"en":"Preference","de":"Einstellung"}}},"locale":{"anyOf":[{"type":"string","enum":["en","de"]},{"type":"null"}],"x-semio-ui":{"widget":"segmented","role":"value","label":{"en":"Language","de":"Sprache"},"options":{"en":{"en":"English","de":"Englisch"},"de":{"en":"German","de":"Deutsch"}},"group":"shell","order":20}}},"x-semio-ui":{"label":{"en":"Language","de":"Sprache"}}},"SetTerminology":{"type":"object","additionalProperties":false,"required":["mutation","terminology"],"properties":{"mutation":{"const":"setTerminology","x-semio-ui":{"widget":"hidden","role":"discriminator","label":{"en":"Preference","de":"Einstellung"}}},"terminology":{"anyOf":[{"type":"string"},{"type":"null"}],"x-semio-ui":{"widget":"text","role":"value","label":{"en":"Terminology","de":"Terminologie"},"description":{"en":"Terminology the shell names things with; empty resets it.","de":"Terminologie, mit der die Oberfläche Dinge benennt; leer setzt sie zurück."},"group":"shell","order":20}}},"x-semio-ui":{"label":{"en":"Terminology","de":"Terminologie"}}},"SetOperationRevealDelay":{"type":"object","additionalProperties":false,"required":["mutation","operationRevealDelay"],"properties":{"mutation":{"const":"setOperationRevealDelay","x-semio-ui":{"widget":"hidden","role":"discriminator","label":{"en":"Preference","de":"Einstellung"}}},"operationRevealDelay":{"anyOf":[{"type":"integer","minimum":0,"maximum":2000,"multipleOf":50},{"type":"null"}],"default":400,"x-semio-ui":{"widget":"stepper","role":"value","label":{"en":"Operation reveal delay","de":"Einblendeverzögerung für Vorgänge"},"description":{"en":"Milliseconds an operation must run before its progress and Cancel control appear; 0 shows them at once, empty restores the default.","de":"Millisekunden, die ein Vorgang laufen muss, bevor sein Fortschritt und Abbrechen erscheinen; 0 zeigt sie sofort, leer stellt den Standard wieder her."},"step":50,"unit":"ms","group":"shell","order":30}}},"x-semio-ui":{"label":{"en":"Operation reveal delay","de":"Einblendeverzögerung für Vorgänge"}}},"SetTheme":{"type":"object","additionalProperties":false,"required":["mutation","themeId"],"properties":{"mutation":{"const":"setTheme","x-semio-ui":{"widget":"hidden","role":"discriminator","label":{"en":"Preference","de":"Einstellung"}}},"themeId":{"anyOf":[{"type":"string"},{"type":"null"}],"x-semio-ui":{"widget":"text","role":"value","label":{"en":"Theme","de":"Design"},"group":"shell","order":20}}},"x-semio-ui":{"label":{"en":"Theme","de":"Design"}}},"SetCustomTheme":{"type":"object","additionalProperties":false,"required":["mutation","themeId","theme"],"properties":{"mutation":{"const":"setCustomTheme","x-semio-ui":{"widget":"hidden","role":"discriminator","label":{"en":"Preference","de":"Einstellung"}}},"themeId":{"type":"string","x-semio-ui":{"widget":"text","role":"value","label":{"en":"Theme ID","de":"Design-ID"},"group":"identity","order":20}},"theme":{"anyOf":[{"$ref":"#/$defs/UiTheme"},{"type":"null"}],"x-semio-ui":{"role":"value","label":{"en":"Theme","de":"Design"},"group":"record","order":30}}},"x-semio-ui":{"label":{"en":"Custom theme","de":"Eigenes Design"}}},"SetKeybindingOverride":{"type":"object","additionalProperties":false,"required":["mutation","controlId","keys"],"properties":{"mutation":{"const":"setKeybindingOverride","x-semio-ui":{"widget":"hidden","role":"discriminator","label":{"en":"Preference","de":"Einstellung"}}},"controlId":{"type":"string","x-semio-ui":{"widget":"text","role":"value","label":{"en":"Control","de":"Steuerelement"},"description":{"en":"Id of the remappable control.","de":"ID des umbelegbaren Steuerelements."},"group":"keybinding","order":20}},"keys":{"anyOf":[{"type":"string"},{"type":"null"}],"x-semio-ui":{"widget":"text","role":"value","label":{"en":"Key binding","de":"Tastenkürzel"},"description":{"en":"Chord such as Ctrl+Shift+Z; empty restores the default.","de":"Tastenkombination wie Strg+Umschalt+Z; leer stellt den Standard wieder her."},"group":"keybinding","order":30}}},"x-semio-ui":{"label":{"en":"Key binding","de":"Tastenkürzel"}}},"SetNamedLayout":{"type":"object","additionalProperties":false,"required":["mutation","appId","layoutId","layout"],"properties":{"mutation":{"const":"setNamedLayout","x-semio-ui":{"widget":"hidden","role":"discriminator","label":{"en":"Preference","de":"Einstellung"}}},"appId":{"type":"string","minLength":1,"x-semio-ui":{"widget":"text","role":"value","label":{"en":"App","de":"App"},"group":"identity","order":20}},"layoutId":{"type":"string","minLength":1,"x-semio-ui":{"widget":"text","role":"value","label":{"en":"Layout ID","de":"Layout-ID"},"group":"identity","order":30}},"layout":{"anyOf":[{"$ref":"#/$defs/UserNamedLayout"},{"type":"null"}],"x-semio-ui":{"role":"value","label":{"en":"Named layout","de":"Benanntes Layout"},"group":"record","order":40}}},"x-semio-ui":{"label":{"en":"Named layout","de":"Benanntes Layout"}}},"UiDriver":{"type":"object","additionalProperties":false,"required":["driverId","label","config"],"properties":{"driverId":{"type":"string","x-semio-ui":{"widget":"text","role":"value","label":{"en":"Driver ID","de":"Treiber-ID"},"group":"identity","order":10}},"label":{"type":"string","x-semio-ui":{"widget":"text","role":"value","label":{"en":"Label","de":"Bezeichnung"},"group":"identity","order":20}},"config":{"x-semio-ui":{"role":"value","label":{"en":"Configuration","de":"Konfiguration"},"group":"record","order":30}}}},"UiTheme":{"type":"object","additionalProperties":false,"required":["themeId","label","config"],"properties":{"themeId":{"type":"string","x-semio-ui":{"widget":"text","role":"value","label":{"en":"Theme ID","de":"Design-ID"},"group":"identity","order":10}},"label":{"type":"string","x-semio-ui":{"widget":"text","role":"value","label":{"en":"Label","de":"Bezeichnung"},"group":"identity","order":20}},"config":{"x-semio-ui":{"role":"value","label":{"en":"Configuration","de":"Konfiguration"},"group":"record","order":30}}}},"UserNamedLayout":{"$comment":"Same shape as `../../../🎨️ui-preferences/🔣️.json` $defs.UserNamedLayout.","type":"object","additionalProperties":false,"required":["label","layout"],"properties":{"label":{"type":"string","minLength":1,"maxLength":256,"x-semio-ui":{"widget":"text","role":"value","label":{"en":"Label","de":"Bezeichnung"},"group":"identity","order":10}},"layout":{"$ref":"#/$defs/WindowLayout","x-semio-ui":{"role":"value","label":{"en":"Window layout","de":"Fensterlayout"},"group":"record","order":20}}}},"WindowLayout":{"type":"object","additionalProperties":false,"required":["root"],"properties":{"root":{"oneOf":[{"$ref":"#/$defs/WindowLayoutStackNode"},{"$ref":"#/$defs/WindowLayoutSplitNode"}],"x-semio-ui":{"role":"value","label":{"en":"Root","de":"Wurzel"},"group":"record","order":10}}}},"WindowLayoutSplitNode":{"type":"object","additionalProperties":false,"required":["kind","axis","children"],"properties":{"kind":{"const":"split","x-semio-ui":{"widget":"hidden","role":"discriminator","label":{"en":"Kind","de":"Art"}}},"axis":{"enum":["horizontal","vertical"],"x-semio-ui":{"widget":"segmented","role":"value","label":{"en":"Direction","de":"Richtung"},"options":{"horizontal":{"en":"Horizontal","de":"Horizontal"},"vertical":{"en":"Vertical","de":"Vertikal"}},"group":"layout","order":10}},"size":{"type":"number","exclusiveMinimum":0,"maximum":1,"x-semio-ui":{"widget":"stepper","role":"value","label":{"en":"Size","de":"Größe"},"description":{"en":"Fraction of the parent split\'s extent.","de":"Anteil an der Ausdehnung des Elternknotens."},"step":0.05,"precision":2,"group":"layout","order":20}},"children":{"type":"array","items":{"oneOf":[{"$ref":"#/$defs/WindowLayoutStackNode"},{"$ref":"#/$defs/WindowLayoutSplitNode"}]},"x-semio-ui":{"role":"value","label":{"en":"Children","de":"Kinder"},"group":"record","order":30},"minItems":2}},"x-semio-ui":{"label":{"en":"Split","de":"Aufteilung"}}},"WindowLayoutStackNode":{"type":"object","additionalProperties":false,"required":["kind","children"],"properties":{"kind":{"const":"stack","x-semio-ui":{"widget":"hidden","role":"discriminator","label":{"en":"Kind","de":"Art"}}},"size":{"type":"number","exclusiveMinimum":0,"maximum":1,"x-semio-ui":{"widget":"stepper","role":"value","label":{"en":"Size","de":"Größe"},"description":{"en":"Fraction of the parent split\'s extent.","de":"Anteil an der Ausdehnung des Elternknotens."},"step":0.05,"precision":2,"group":"layout","order":20}},"activeWindowId":{"type":"string","minLength":1,"x-semio-ui":{"widget":"text","role":"value","label":{"en":"Active window","de":"Aktives Fenster"},"group":"layout","order":25}},"children":{"type":"array","items":{"$ref":"#/$defs/WindowLayoutWindowNode"},"x-semio-ui":{"role":"value","label":{"en":"Children","de":"Kinder"},"group":"record","order":30}}},"x-semio-ui":{"label":{"en":"Window stack","de":"Fensterstapel"}}},"WindowLayoutWindowNode":{"type":"object","additionalProperties":false,"required":["kind","windowKindId"],"properties":{"kind":{"const":"window","x-semio-ui":{"widget":"hidden","role":"discriminator","label":{"en":"Kind","de":"Art"}}},"windowKindId":{"type":"string","x-semio-ui":{"widget":"text","role":"value","label":{"en":"Window kind","de":"Fensterart"},"group":"window","order":20}},"title":{"type":"string","x-semio-ui":{"widget":"text","role":"value","label":{"en":"Title","de":"Titel"},"group":"window","order":30}},"instanceId":{"type":"string","x-semio-ui":{"widget":"text","role":"value","label":{"en":"Window instance","de":"Fensterinstanz"},"group":"window","order":40}},"templateId":{"type":"string","x-semio-ui":{"widget":"text","role":"value","label":{"en":"Template","de":"Vorlage"},"group":"window","order":50}},"corner":{"enum":["topLeft","topRight","bottomLeft","bottomRight"],"x-semio-ui":{"widget":"select","role":"value","label":{"en":"Corner","de":"Ecke"},"options":{"topLeft":{"en":"Top left","de":"Oben links"},"topRight":{"en":"Top right","de":"Oben rechts"},"bottomLeft":{"en":"Bottom left","de":"Unten links"},"bottomRight":{"en":"Bottom right","de":"Unten rechts"}},"group":"window","order":60}}}}}');
const uiPreferencesMutationSchema = {
  $defs: $defs$1
};
const UI_PREFERENCE_MUTATION_KEYS = uiPreferencesMutationSchema.$defs.PreferenceKeys.const;
function uiPreferenceMutationDataClassV1(mutation) {
  return UI_PREFERENCE_DATA_CLASSES[UI_PREFERENCE_MUTATION_KEYS[mutation.mutation]];
}
const $defs = { "ComponentProfilePolicies": { "const": { "release": { "directory": "dist/components/release", "maximumBytes": 1073741824, "shipped": true }, "prototype": { "directory": "dist/components/prototype", "maximumBytes": 536870912, "shipped": false } } } };
const schema = {
  $defs
};
const COMPONENT_RECEIPT_FILE = "🧾️receipt.json";
const COMPONENT_PROFILE_POLICIES = Object.freeze(Object.fromEntries(Object.entries(schema.$defs.ComponentProfilePolicies.const).map(([profile, policy]) => [profile, Object.freeze({ directory: policy.directory, maximumBytes: policy.maximumBytes, shipped: policy.shipped })])));
COMPONENT_PROFILE_POLICIES["release"].maximumBytes;
COMPONENT_PROFILE_POLICIES["prototype"].maximumBytes;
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
const STORE_RECORD_SCHEMA = document$1.$defs.PluginModuleStoreRecordV1.properties.schema.const;
const STORE_RECORD_KEYS = document$1.$defs.PluginModuleStoreRecordV1.required;
const STORE_RECORD_TIME_MAX = document$1.$defs.PluginModuleStoreRecordV1.properties.installedAtMs.maximum;
function validatePluginModuleStoreRecordV1(value) {
  const record = exactRecord(value, STORE_RECORD_KEYS);
  if (record.schema !== STORE_RECORD_SCHEMA || !validDigest(record.generationId) || typeof record.installedAtMs !== "number" || !Number.isSafeInteger(record.installedAtMs) || record.installedAtMs < 0 || record.installedAtMs > STORE_RECORD_TIME_MAX)
    return refuse("store record is invalid");
  const index = validateTrustedPluginModuleIndexV1({ schema: TRUSTED_PLUGIN_MODULE_INDEX_SCHEMA, generationId: record.generationId, modules: [record.entry] });
  return Object.freeze({ schema: STORE_RECORD_SCHEMA, generationId: record.generationId, entry: index.modules[0], installedAtMs: record.installedAtMs });
}
function pluginModuleStoreRecordV1(generationId, entry, installedAtMs) {
  return validatePluginModuleStoreRecordV1({ schema: STORE_RECORD_SCHEMA, generationId, entry, installedAtMs });
}
class PluginModuleStoreQuotaError extends Error {
  name = "PluginModuleStoreQuotaError";
}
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
function storedPluginModuleUrlV1(generationId, bundleSha256, path) {
  return `${PLUGIN_MODULE_STORE_V1.serveRoute}/${generationId}/${bundleSha256}/${path.split("/").map(encodeURIComponent).join("/")}`;
}
async function bytesOf(response) {
  return response === void 0 ? null : new Uint8Array(await response.arrayBuffer());
}
async function readPluginModuleStoreRecordsV1(cache, origin) {
  const keys = pluginModuleStoreKeysV1(origin);
  const records = [];
  for (const request of await cache.keys()) {
    if (!request.url.startsWith(keys.recordPrefix)) continue;
    try {
      const record = validatePluginModuleStoreRecordV1(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(await bytesOf(await cache.match(request.url)))));
      if (request.url !== keys.record(record.generationId, record.entry.bundleSha256)) throw new Error("record key differs from its content");
      records.push(record);
    } catch {
      await cache.delete(request.url);
    }
  }
  return records;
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
async function storedPluginModuleBlobPresentV1(cache, origin, sha256) {
  return await cache.match(pluginModuleStoreKeysV1(origin).blob(sha256)) !== void 0;
}
async function put(cache, request, bytes, contentType) {
  try {
    await cache.put(request, new Response(bytes, { headers: { "content-type": contentType, "content-length": String(bytes.byteLength) } }));
  } catch (error) {
    if (error instanceof Error && (error.name === "QuotaExceededError" || /quota/iu.test(error.message))) throw new PluginModuleStoreQuotaError(`the plugin module store is full: ${error.message}`);
    throw error;
  }
}
async function storePluginModuleBlobV1(cache, origin, file, bytes) {
  if (!await verifyTrustedPluginModuleFileV1(file, bytes)) throw new Error(`plugin module file ${file.path} differs from its manifest`);
  await put(cache, pluginModuleStoreKeysV1(origin).blob(file.sha256), bytes, "application/octet-stream");
}
async function commitPluginModuleBundleV1(cache, origin, record, manifestBytes) {
  const keys = pluginModuleStoreKeysV1(origin);
  if (await trustedPluginModuleBundleSha256V1(manifestBytes) !== record.entry.bundleSha256) throw new Error("plugin module manifest differs from its content address");
  const bundle = decodeTrustedPluginModuleBundleV1(manifestBytes, trustedPluginModuleSourceOfEntryV1(record.entry));
  for (const file of bundle.files) if (!await storedPluginModuleBlobPresentV1(cache, origin, file.sha256)) throw new Error(`plugin module file ${file.path} is not stored`);
  await put(cache, keys.manifest(record.entry.bundleSha256), manifestBytes, "application/json");
  await put(cache, keys.record(record.generationId, record.entry.bundleSha256), new TextEncoder().encode(JSON.stringify(record)), "application/json");
}
async function collectPluginModuleStoreGarbageV1(cache, origin, currentGenerationId, release) {
  const keys = pluginModuleStoreKeysV1(origin);
  const removedRecords = [], removedManifests = [], removedBlobs = [];
  const kept = [];
  for (const record of await readPluginModuleStoreRecordsV1(cache, origin)) {
    if (record.generationId !== currentGenerationId && await release(record)) {
      await cache.delete(keys.record(record.generationId, record.entry.bundleSha256));
      removedRecords.push(keys.record(record.generationId, record.entry.bundleSha256));
    } else kept.push(record);
  }
  const liveManifests = new Set(kept.map((record) => keys.manifest(record.entry.bundleSha256)));
  const liveBlobs = /* @__PURE__ */ new Set();
  for (const record of kept) {
    const stored = await readStoredPluginModuleBundleV1(cache, origin, record);
    for (const file of stored?.bundle.files ?? []) liveBlobs.add(keys.blob(file.sha256));
  }
  for (const request of await cache.keys()) {
    if (request.url.startsWith(keys.manifestPrefix) && !liveManifests.has(request.url)) {
      await cache.delete(request.url);
      removedManifests.push(request.url);
    } else if (request.url.startsWith(keys.blobPrefix) && !liveBlobs.has(request.url)) {
      await cache.delete(request.url);
      removedBlobs.push(request.url);
    }
  }
  return Object.freeze({ records: Object.freeze(removedRecords), manifests: Object.freeze(removedManifests), blobs: Object.freeze(removedBlobs) });
}
const HUB_SAME_ORIGIN_MOUNT = "/_semio/hub";
const HUB_PLUGIN_MODULE_ROUTE = "/trusted-catalog/plugin-modules";
const HUB_PLUGIN_MODULE_INDEX_MAX_BYTES = 4 * 1024 * 1024;
const PLUGIN_MODULE_STORE_CONTROL_DEADLINE_MS = 1e4;
async function readBounded(response, maximum, onChunk) {
  const declared = Number(response.headers.get("content-length") ?? "0");
  if (declared > maximum) throw new TrustedPluginModuleRefusalV1(`trusted plugin module response declares ${declared} bytes against ${maximum}`);
  const reader = response.body?.getReader();
  if (!reader) return new Uint8Array(await response.arrayBuffer());
  const chunks = [];
  let length = 0;
  for (; ; ) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > maximum) {
      await reader.cancel();
      throw new TrustedPluginModuleRefusalV1(`trusted plugin module response exceeds ${maximum} bytes`);
    }
    chunks.push(value);
    onChunk(value.byteLength);
  }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}
class TrustedPluginModuleTransientError extends TrustedPluginModuleRefusalV1 {
}
async function fetchBytes(url, maximum, signal, onChunk = () => {
}) {
  let response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    signal.throwIfAborted();
    throw new TrustedPluginModuleTransientError(`trusted plugin module ${url} failed before any answer: ${error instanceof Error ? error.message : String(error)}`);
  }
  if (!response.ok) {
    await response.body?.cancel();
    const message = `trusted plugin module ${url} answered HTTP ${response.status}`;
    throw PLUGIN_MODULE_TRANSFER_RETRY_V1.transientStatuses.includes(response.status) ? new TrustedPluginModuleTransientError(message) : new TrustedPluginModuleRefusalV1(message);
  }
  return readBounded(response, maximum, onChunk);
}
function transferBackoff(attempt, signal) {
  const delayMs = Math.min(PLUGIN_MODULE_TRANSFER_RETRY_V1.backoffMaxMs, PLUGIN_MODULE_TRANSFER_RETRY_V1.backoffInitialMs * 2 ** (attempt - 1));
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", abandon);
      resolve();
    }, delayMs);
    const abandon = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    signal.addEventListener("abort", abandon, { once: true });
  });
}
async function withTransferRetry(run, signal, onRetry = () => {
}) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await run();
    } catch (error) {
      if (!(error instanceof TrustedPluginModuleTransientError) || attempt >= PLUGIN_MODULE_TRANSFER_RETRY_V1.maxAttempts) throw error;
      onRetry(attempt + 1, PLUGIN_MODULE_TRANSFER_RETRY_V1.maxAttempts);
      await transferBackoff(attempt, signal);
    }
  }
}
function hubFileUrl(hubMount, bundleSha256, path) {
  return `${hubMount}${HUB_PLUGIN_MODULE_ROUTE}/${bundleSha256}/${path.split("/").map(encodeURIComponent).join("/")}`;
}
function createHubPluginSource(options) {
  const now = options.now ?? (() => Date.now());
  const held = /* @__PURE__ */ new Set();
  let readiness = null;
  const store = () => options.caches.open(PLUGIN_MODULE_STORE_V1.name);
  const ready = () => {
    readiness ??= (async () => {
      await options.serviceWorker.register(options.storeWorkerUrl, { type: "module", scope: "/" });
      await options.serviceWorker.ready;
      if (options.serviceWorker.controller) return;
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("the plugin module store's service worker did not take control")), PLUGIN_MODULE_STORE_CONTROL_DEADLINE_MS);
        options.serviceWorker.addEventListener("controllerchange", () => {
          clearTimeout(timer);
          resolve();
        }, { once: true });
      });
    })();
    return readiness;
  };
  const hold = (bundleSha256) => {
    if (held.has(bundleSha256)) return;
    held.add(bundleSha256);
    void options.locks.request(`${PLUGIN_MODULE_STORE_V1.lockPrefix}${bundleSha256}`, { mode: "shared" }, () => new Promise(() => {
    }));
  };
  const collect = async (cache, generationId) => {
    await options.locks.request(
      PLUGIN_MODULE_STORE_V1.storeLock,
      { mode: "exclusive" },
      () => collectPluginModuleStoreGarbageV1(
        cache,
        options.origin,
        generationId,
        (record) => options.locks.request(`${PLUGIN_MODULE_STORE_V1.lockPrefix}${record.entry.bundleSha256}`, { mode: "exclusive", ifAvailable: true }, (lock) => lock !== null)
      )
    );
  };
  const fetchIndex = async (signal) => {
    const bytes = await withTransferRetry(() => fetchBytes(`${options.hubMount}${HUB_PLUGIN_MODULE_ROUTE}`, HUB_PLUGIN_MODULE_INDEX_MAX_BYTES, signal), signal);
    return validateTrustedPluginModuleIndexV1(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)));
  };
  const acquired = (record) => {
    hold(record.entry.bundleSha256);
    return { moduleUrl: storedPluginModuleUrlV1(record.generationId, record.entry.bundleSha256, record.entry.entry), rebuiltAt: now() };
  };
  const fetchManifest = async (entry, signal) => {
    const manifestBytes = await withTransferRetry(() => fetchBytes(`${options.hubMount}${HUB_PLUGIN_MODULE_ROUTE}/${entry.bundleSha256}`, TRUSTED_PLUGIN_MODULE_BUNDLE_MAX_BYTES, signal), signal);
    if (manifestBytes.byteLength !== entry.bundleByteLength || await trustedPluginModuleBundleSha256V1(manifestBytes) !== entry.bundleSha256) throw new TrustedPluginModuleRefusalV1("trusted plugin module manifest differs from its content address");
    const bundle = decodeTrustedPluginModuleBundleV1(manifestBytes, trustedPluginModuleSourceOfEntryV1(entry));
    if (bundle.entry !== entry.entry) throw new TrustedPluginModuleRefusalV1("trusted plugin module entry differs from its index");
    return { manifestBytes, bundle };
  };
  const downloadNeeded = async (cache, entry, bundle, acquisition) => {
    const needed = [];
    for (const file of bundle.files) if (!await storedPluginModuleBlobPresentV1(cache, options.origin, file.sha256)) needed.push(file);
    const totalBytes = needed.reduce((sum, file) => sum + file.byteLength, 0);
    let completedBytes = 0;
    acquisition.onProgress?.({ completedBytes, totalBytes });
    const downloaded = [];
    for (const file of needed) {
      acquisition.signal.throwIfAborted();
      let retry;
      const startedAt = completedBytes;
      const bytes = await withTransferRetry(
        () => {
          completedBytes = startedAt;
          return fetchBytes(hubFileUrl(options.hubMount, entry.bundleSha256, file.path), Math.min(file.byteLength, TRUSTED_PLUGIN_MODULE_FILE_MAX_BYTES), acquisition.signal, (chunk) => {
            completedBytes += chunk;
            acquisition.onProgress?.({ completedBytes, totalBytes, ...retry === void 0 ? {} : { retry } });
          });
        },
        acquisition.signal,
        (attempt, of) => {
          completedBytes = startedAt;
          retry = { attempt, of };
          acquisition.onProgress?.({ completedBytes, totalBytes, retry });
        }
      );
      if (retry !== void 0) acquisition.onProgress?.({ completedBytes, totalBytes });
      if (!await verifyTrustedPluginModuleFileV1(file, bytes)) throw new TrustedPluginModuleRefusalV1(`trusted plugin module file ${file.path} differs from its manifest`);
      downloaded.push([file, bytes]);
    }
    return downloaded;
  };
  const commit = async (cache, generationId, entry, manifestBytes, files, signal) => {
    signal.throwIfAborted();
    const record = pluginModuleStoreRecordV1(generationId, entry, now());
    try {
      await options.locks.request(PLUGIN_MODULE_STORE_V1.storeLock, { mode: "exclusive" }, async () => {
        for (const [file, bytes] of files) if (!await storedPluginModuleBlobPresentV1(cache, options.origin, file.sha256)) await storePluginModuleBlobV1(cache, options.origin, file, bytes);
        await commitPluginModuleBundleV1(cache, options.origin, record, manifestBytes);
      });
    } catch (error) {
      if (error instanceof PluginModuleStoreQuotaError) options.onNotice({ kind: "quota-exceeded", pluginId: entry.pluginId });
      throw error;
    }
    await options.persist?.().catch(() => false);
    return record;
  };
  const install = async (cache, generationId, entry, acquisition) => {
    const { manifestBytes, bundle } = await fetchManifest(entry, acquisition.signal);
    return commit(cache, generationId, entry, manifestBytes, await downloadNeeded(cache, entry, bundle, acquisition), acquisition.signal);
  };
  const readLocal = (root, signal) => async (file) => {
    let response;
    try {
      response = await fetch(`${root}${file.path.split("/").map(encodeURIComponent).join("/")}`, { signal, cache: "no-store" });
    } catch {
      signal.throwIfAborted();
      return null;
    }
    if (!response.ok) {
      await response.body?.cancel();
      return null;
    }
    try {
      return await readBounded(response, file.byteLength, () => {
      });
    } catch {
      signal.throwIfAborted();
      return null;
    }
  };
  const storedComplete = async (cache, generationId, entry) => {
    const record = (await readPluginModuleStoreRecordsV1(cache, options.origin)).find((candidate) => candidate.generationId === generationId && candidate.entry.bundleSha256 === entry.bundleSha256);
    const stored = record ? await readStoredPluginModuleBundleV1(cache, options.origin, record) : null;
    return { record, complete: record !== void 0 && stored !== null && stored.missing.length === 0 };
  };
  const records = async () => readPluginModuleStoreRecordsV1(await store(), options.origin);
  const index = async (signal) => {
    try {
      return await fetchIndex(signal);
    } catch {
      signal.throwIfAborted();
      return null;
    }
  };
  const newestRecord = (rows, pluginId) => rows.filter((row) => row.entry.pluginId === pluginId).sort((left, right) => right.installedAtMs - left.installedAtMs)[0];
  return {
    id: "hub",
    ready,
    async list() {
      const current = await index(new AbortController().signal);
      const rows = current?.modules.map((entry) => ({ generationId: current.generationId, entry })) ?? (await records()).map((record) => ({ generationId: record.generationId, entry: record.entry }));
      return rows.map(({ generationId, entry }) => ({ pluginId: entry.pluginId, moduleUrl: storedPluginModuleUrlV1(generationId, entry.bundleSha256, entry.entry), dependencies: entry.dependencies.map((pluginId) => ({ pluginId })) }));
    },
    async ownerOfDialect(artifactKind) {
      const current = await index(new AbortController().signal);
      const entries = current?.modules ?? (await records()).map((record) => record.entry);
      return entries.find((entry) => entry.dialectArtifactKinds.includes(artifactKind))?.pluginId;
    },
    catalog: index,
    async installProgram(generationId, entry, localModuleUrl, acquisition) {
      try {
        await ready();
      } catch (error) {
        throw new PluginModuleUnavailableError("hub", entry.pluginId, error instanceof Error ? error.message : String(error));
      }
      const cache = await store();
      const held2 = await storedComplete(cache, generationId, entry);
      let source = "store";
      if (!held2.complete) {
        const { manifestBytes, bundle } = await fetchManifest(entry, acquisition.signal);
        const root = localModuleUrl === null ? null : localPluginModuleRootV1(localModuleUrl, bundle.entry);
        const totalBytes = bundle.files.reduce((sum, file) => sum + file.byteLength, 0);
        let completedBytes = 0;
        const resolution = await resolvePluginModuleSourceV1({
          bundle,
          storedComplete: false,
          readLocal: root === null ? null : readLocal(root, acquisition.signal),
          signal: acquisition.signal,
          onVerified: (bytes) => {
            completedBytes += bytes;
            acquisition.onProgress?.({ completedBytes, totalBytes });
          }
        });
        if (held2.record) options.onNotice({ kind: "reinstalling", pluginId: entry.pluginId });
        source = resolution.source;
        await commit(cache, generationId, entry, manifestBytes, resolution.source === "local" ? resolution.files : await downloadNeeded(cache, entry, bundle, acquisition), acquisition.signal);
      }
      await collect(cache, generationId);
      hold(entry.bundleSha256);
      return Object.freeze({
        programId: hubProgramIdV1(entry.pluginId, entry.bundleSha256),
        pluginId: entry.pluginId,
        generationId,
        bundleSha256: entry.bundleSha256,
        moduleUrl: storedPluginModuleUrlV1(generationId, entry.bundleSha256, entry.entry),
        source
      });
    },
    async acquireModule(pluginId, _rebuiltAt, acquisition) {
      try {
        await ready();
      } catch (error) {
        throw new PluginModuleUnavailableError("hub", pluginId, error instanceof Error ? error.message : String(error));
      }
      const cache = await store();
      const stored = await readPluginModuleStoreRecordsV1(cache, options.origin);
      const current = await index(acquisition.signal);
      if (current === null) {
        const record2 = newestRecord(stored, pluginId);
        const complete2 = record2 ? await readStoredPluginModuleBundleV1(cache, options.origin, record2) : null;
        if (record2 && complete2 && complete2.missing.length === 0) return acquired(record2);
        throw new PluginModuleUnavailableError("hub", pluginId, "the hub index is unreachable and this device holds no complete copy");
      }
      const entry = current.modules.find((candidate) => candidate.pluginId === pluginId);
      if (!entry) throw new PluginModuleUnavailableError("hub", pluginId, `generation ${current.generationId} carries no plugin module for it`);
      const record = stored.find((candidate) => candidate.generationId === current.generationId && candidate.entry.bundleSha256 === entry.bundleSha256);
      const complete = record ? await readStoredPluginModuleBundleV1(cache, options.origin, record) : null;
      if (record && complete && complete.missing.length === 0) {
        await collect(cache, current.generationId);
        return acquired(record);
      }
      if (record) options.onNotice({ kind: "reinstalling", pluginId });
      const installed = await install(cache, current.generationId, entry, acquisition);
      await collect(cache, current.generationId);
      return acquired(installed);
    },
    subscribe() {
      return () => {
      };
    }
  };
}
const pluginModuleStoreWorkerUrl = "/%F0%9F%A7%B6%EF%B8%8Fbundles/%F0%9F%97%84%EF%B8%8Fplugin-module-store-DzaIwEvu.js";
const SHELL_ARTIFACT_ALREADY_APPLIED_V1 = "transaction.already-applied";
const SHELL_ARTIFACT_RESIDENT_V1 = 4;
const SHELL_ARTIFACT_RETRY_MILLISECONDS_V1 = [500, 1e3, 2e3, 4e3];
const LOCAL = "local";
function composedAddressV1(child, children) {
  return children.filter((other) => other.slot === child.slot).length === 1 ? child.slot : `${child.slot}:${child.childId}`;
}
function composedContentV1(content, children) {
  if (children.length === 0 || content === null || typeof content !== "object") return content;
  return Object.fromEntries([...Object.entries(content), ...children.flatMap((child) => Object.entries(child.value !== null && typeof child.value === "object" ? child.value : {}).map(([member, value]) => [`${composedAddressV1(child, children)}/${member}`, value]))]);
}
async function composedRevisionV1(revision, children) {
  if (children.length === 0) return revision;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(children)));
  return `${revision}:${Array.from(new Uint8Array(digest, 0, 8), (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}
async function createdArtifactIdV1(spaceId, mutationId) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${spaceId}\0${mutationId}`));
  return `artifact-${Array.from(new Uint8Array(digest, 0, 16), (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}
const INVALID_FAULTS = ["transaction.unknown-mutation", "transaction.member-rejected"];
function createShellArtifactAccessV1(bridge) {
  const opened = async (instances) => {
    const rows = await Promise.all(instances.map(async (instance) => {
      const identity = await bridge.identity(instance).catch(() => null);
      return identity === null ? null : { instance, ...identity };
    }));
    return rows.filter((row) => row !== null);
  };
  const keyOf = (spaceId, artifactId) => `${spaceId ?? LOCAL}\0${artifactId}`;
  const held = async (spaceId, artifactId) => {
    const holders = (await opened(bridge.instances())).filter((row) => row.documentId === artifactId && (spaceId === void 0 || row.instance.spaceId === spaceId));
    return holders.find((row) => row.instance.writable) ?? holders[0];
  };
  const opening = /* @__PURE__ */ new Map();
  const resident = /* @__PURE__ */ new Map();
  const claims = /* @__PURE__ */ new Map();
  const closing = /* @__PURE__ */ new Map();
  const leave = (key, entry) => {
    resident.delete(key);
    entry.unwatch?.();
    closing.set(key, bridge.release(entry.instance).catch(() => {
    }).finally(() => closing.delete(key)));
  };
  const trim = () => {
    let local = [...resident.values()].filter((entry) => !entry.shared).length;
    for (const [key, entry] of resident) {
      if (entry.unsaved || claims.has(key)) continue;
      if (!entry.shared) {
        if (local <= SHELL_ARTIFACT_RESIDENT_V1) continue;
        local -= 1;
        leave(key, entry);
      } else if (!bridge.unsent(entry.instance)) leave(key, entry);
      else entry.unwatch ??= bridge.subscribe(entry.instance, () => {
        if (!bridge.unsent(entry.instance)) trim();
      });
    }
  };
  const hold = (spaceId, artifactId) => {
    const key = keyOf(spaceId, artifactId);
    claims.set(key, (claims.get(key) ?? 0) + 1);
    const entry = resident.get(key);
    if (entry !== void 0) {
      resident.delete(key);
      resident.set(key, entry);
    }
    let dropped = false;
    return () => {
      if (dropped) return;
      dropped = true;
      const left = claims.get(key) - 1;
      if (left > 0) claims.set(key, left);
      else claims.delete(key);
      trim();
    };
  };
  const connect = async (artifact, signal) => {
    for (let attempt = 0; ; attempt++) {
      const instance = await bridge.openShared(artifact, signal);
      if (instance !== "offline" || attempt >= SHELL_ARTIFACT_RETRY_MILLISECONDS_V1.length) return instance;
      await bridge.pause(SHELL_ARTIFACT_RETRY_MILLISECONDS_V1[attempt], signal);
      signal.throwIfAborted();
    }
  };
  const start = (key, shared, open) => {
    const controller = new AbortController();
    const entry = { waiting: 0, controller, result: Promise.resolve("") };
    entry.result = open(controller.signal).then(async (instance) => {
      if (typeof instance === "string") return instance;
      resident.set(key, { instance, unsaved: false, shared });
      const row = (await opened([instance]))[0] ?? (shared ? "session" : "closed");
      if (!claims.has(key)) trim();
      return row;
    }).finally(() => opening.delete(key));
    opening.set(key, entry);
    return entry;
  };
  const find = async (spaceId, artifactId, kind, control) => {
    const key = keyOf(spaceId, artifactId);
    await closing.get(key);
    const holder = await held(spaceId, artifactId);
    if (holder !== void 0) return holder;
    const shared = spaceId !== void 0 && spaceId !== LOCAL;
    if (shared ? kind === void 0 : !bridge.closed().some((entry) => entry.documentId === artifactId)) return "closed";
    await control.opening();
    control.signal.throwIfAborted();
    const pending = opening.get(key) ?? start(key, shared, (signal) => shared ? connect({ spaceId, artifactId, kind }, signal) : bridge.open(artifactId));
    pending.waiting += 1;
    let abort;
    const aborted = new Promise((_, reject) => {
      abort = () => reject(control.signal.reason);
    });
    control.signal.addEventListener("abort", abort, { once: true });
    try {
      return await Promise.race([pending.result, aborted]);
    } finally {
      control.signal.removeEventListener("abort", abort);
      pending.waiting -= 1;
      if (pending.waiting === 0 && control.signal.aborted) pending.controller.abort();
    }
  };
  const revisionOf = async (instance, revision) => composedRevisionV1(revision, await bridge.children(instance));
  const snapshot = async (artifact, row) => {
    if (artifact.pin !== "live") return { artifact, revision: row.revision, content: await bridge.content(row.instance, artifact.pin.checkpoint) };
    const children = await bridge.children(row.instance);
    return { artifact, revision: await composedRevisionV1(row.revision, children), content: composedContentV1(await bridge.content(row.instance, void 0), children) };
  };
  let writing = Promise.resolve();
  const refusal = (write, fault) => ({ mutationId: write.mutationId, artifactId: write.artifactId, code: INVALID_FAULTS.includes(fault) ? "invalid" : "conflict", reason: fault });
  const creation = async (instance, write) => {
    if (write.mutation !== void 0) return [[write.mutationId, { ...write.inputs, mutation: write.mutation }]];
    const names = Object.keys(write.inputs);
    if (names.length === 0) return [];
    const initial = (await bridge.describe(instance)).initial ?? [];
    const unknown = names.find((name) => !initial.some((entry) => entry.name === name));
    if (unknown !== void 0) return `unknown-input:${unknown}`;
    return initial.filter((entry) => names.includes(entry.name)).map((entry) => [`${write.mutationId}/${entry.name}`, { mutation: entry.mutation, [entry.argument]: write.inputs[entry.name] }]);
  };
  const create = async (write, signal) => {
    const { mutationId } = write;
    const artifactId = await createdArtifactIdV1("local", mutationId);
    const made = await held(LOCAL, artifactId);
    if (made !== void 0 || bridge.closed().some((entry) => entry.documentId === artifactId)) return { mutationId, artifactId, duplicate: true };
    const instance = await bridge.spawn(write.kind, write.name ?? write.kind);
    if (typeof instance === "string") return { mutationId, code: "unavailable", reason: instance };
    let kept = false;
    try {
      const claimed = await bridge.claim(instance, artifactId);
      if (claimed !== null) return { mutationId, code: "unavailable", reason: claimed };
      const steps = await creation(instance, write);
      if (typeof steps === "string") return { mutationId, code: "invalid", reason: steps };
      for (const [transactionId, mutation] of steps) {
        const fault = await bridge.apply(instance, transactionId, mutation);
        if (fault !== null) return refusal(write, fault);
      }
      signal.throwIfAborted();
      await bridge.keep(instance, signal);
      kept = true;
      const identity = await bridge.identity(instance);
      if (identity === null) return { mutationId, code: "unavailable", reason: "create" };
      return { mutationId, artifactId, revision: await revisionOf(instance, identity.revision), duplicate: false };
    } finally {
      if (!kept) await bridge.discard(instance);
    }
  };
  const update = async (write, control) => {
    const { mutationId, artifactId } = write;
    if (write.mutation === void 0) return { mutationId, artifactId, code: "invalid" };
    const release = hold(write.spaceId, artifactId);
    try {
      const row = await find(write.spaceId, artifactId, write.kind, control);
      if (typeof row === "string") return { mutationId, artifactId, code: "unavailable", reason: row };
      if (!row.instance.writable) return { mutationId, artifactId, code: "missing-right" };
      const refused = await bridge.apply(row.instance, mutationId, { ...write.inputs, mutation: write.mutation });
      if (refused !== null && refused !== SHELL_ARTIFACT_ALREADY_APPLIED_V1) return refusal(write, refused);
      const entry = resident.get(keyOf(write.spaceId, artifactId));
      if (refused === null || entry?.unsaved) {
        if (entry !== void 0) entry.unsaved = true;
        await bridge.publish(row.instance, control.signal);
        if (entry !== void 0) entry.unsaved = false;
      }
      const revision = await revisionOf(row.instance, (await bridge.identity(row.instance))?.revision ?? row.revision);
      return { mutationId, artifactId, revision, duplicate: refused !== null };
    } finally {
      release();
    }
  };
  const describe = async (target, control) => {
    const described = async (instance, kind, title) => ({ kind, title, ...await bridge.describe(instance) });
    if (target.artifact !== void 0) {
      const { spaceId, artifactId, kind } = target.artifact;
      const release = hold(spaceId, artifactId);
      try {
        const row = await find(spaceId, artifactId, kind, control);
        if (typeof row === "string") throw new ArtifactAccessErrorV1("unavailable", row);
        return await described(row.instance, row.instance.kind, row.instance.name);
      } finally {
        release();
      }
    }
    const open = bridge.instances().find((instance) => instance.kind === target.kind && instance.writable);
    if (open !== void 0) return described(open, target.kind, bridge.title(target.kind));
    const spawned = await bridge.spawn(target.kind, bridge.title(target.kind));
    if (typeof spawned === "string") throw new ArtifactAccessErrorV1("unavailable", spawned);
    try {
      return await described(spawned, target.kind, bridge.title(target.kind));
    } finally {
      await bridge.discard(spawned);
    }
  };
  return {
    describe,
    kinds: async () => bridge.creatable(),
    async list(spaceId) {
      const rows = await opened(bridge.instances().filter((instance) => spaceId === void 0 || instance.spaceId === spaceId));
      const entries = [...rows.map(({ instance, documentId }) => ({ ...instance, documentId })), ...bridge.closed().filter((entry) => spaceId === void 0 || entry.spaceId === spaceId)];
      const seen = /* @__PURE__ */ new Set();
      return entries.filter((entry) => !seen.has(entry.documentId) && seen.add(entry.documentId) !== void 0).map((entry) => ({ artifact: { $schema: "artifact", spaceId: entry.spaceId, artifactId: entry.documentId, kind: entry.kind, pin: "live" }, name: entry.name, writable: entry.writable }));
    },
    async read(artifact, changed, control) {
      const release = hold(artifact.spaceId, artifact.artifactId);
      let row;
      let first;
      try {
        const found = await find(artifact.spaceId, artifact.artifactId, artifact.kind, control);
        if (typeof found === "string") throw new ArtifactAccessErrorV1("unavailable", found);
        row = found;
        first = await snapshot(artifact, row);
      } catch (error) {
        release();
        throw error;
      }
      if (changed === null || artifact.pin !== "live") {
        release();
        return { snapshot: first, stop() {
        } };
      }
      let revision = first.revision;
      let stopped = false;
      let reading = false;
      let again = false;
      const follow = async () => {
        if (reading) {
          again = true;
          return;
        }
        reading = true;
        do {
          again = false;
          const identity = await bridge.identity(row.instance).catch(() => null);
          if (stopped || identity === null || identity.documentId !== row.documentId) continue;
          const next = await snapshot(artifact, { ...row, revision: identity.revision }).catch(() => null);
          if (stopped || next === null || next.revision === revision) continue;
          revision = next.revision;
          changed(next);
        } while (again && !stopped);
        reading = false;
      };
      const unsubscribe = bridge.subscribe(row.instance, () => void follow());
      void follow();
      return { snapshot: first, stop() {
        stopped = true;
        unsubscribe();
        release();
      } };
    },
    mayWrite: async (write) => {
      if (write.op === "create") return true;
      const holder = await held(write.spaceId, write.artifactId);
      if (holder !== void 0) return holder.instance.writable;
      if (write.spaceId !== void 0 && write.spaceId !== LOCAL) return bridge.mayShare(write.spaceId);
      return bridge.closed().find((entry) => entry.documentId === write.artifactId)?.writable !== false;
    },
    write(writes, control) {
      const run = writing.then(async () => {
        const answers = [];
        const releases = writes.filter((write) => write.op === "update").map((write) => hold(write.spaceId, write.artifactId));
        try {
          for (const write of writes) {
            if (control.signal.aborted) break;
            const answer = await (write.op === "create" ? create(write, control.signal) : update(write, control)).catch(() => control.signal.aborted ? null : { mutationId: write.mutationId, artifactId: write.artifactId, code: "unavailable" });
            if (answer === null) break;
            answers.push(answer);
            await control.progress(answers.length, writes.length);
          }
          return answers;
        } finally {
          for (const release of releases) release();
        }
      });
      writing = run.catch(() => {
      });
      return run;
    }
  };
}
const omittedEngineMessageV1 = (engine) => `This build does not include the ${engine} engine, so this content cannot be opened here. / Diese Ausgabe enthält die ${engine}-Engine nicht, daher lässt sich dieser Inhalt hier nicht öffnen.`;
const omitted = (engine) => () => Promise.reject(new Error(omittedEngineMessageV1(engine)));
const WASM_BINDINGS_V1 = Object.freeze({
  surface: () => __vitePreload(() => import("./🗺️surface/🌉️bridge-5jn96Sh4.js"), true ? [] : void 0),
  flow: omitted("flow"),
  editor: omitted("editor"),
  nodeGraph: () => __vitePreload(() => import("./🕸️graph/🌉️bridge-4jYN18mV.js"), true ? [] : void 0)
});
const declaredAccessPolicy = parseDirectoryAccessPolicyV1(document);
const UI_PREFERENCE_VOCABULARY_V1 = Object.freeze({
  knows: (mutationName) => mutationName in UI_PREFERENCE_MUTATION_KEYS,
  keyOf: (mutation) => UI_PREFERENCE_MUTATION_KEYS[mutation.mutation],
  dataClassOf: uiPreferenceMutationDataClassV1
});
const OPERATION_REVEAL_DELAY_BOUNDS_V1 = UI_OPERATION_REVEAL_DELAY_V1;
const CATALOG_ADMISSION_PORT_V1 = Object.freeze({ admit: admitPluginCatalogV1, catalogOf: pluginCatalogV1 });
const PLUGIN_DISTRIBUTION_PORT_V1 = Object.freeze({
  ...{},
  hubPluginSource: ({ onNotice }) => typeof navigator !== "undefined" && "serviceWorker" in navigator && typeof caches !== "undefined" && "locks" in navigator ? createHubPluginSource({
    hubMount: HUB_SAME_ORIGIN_MOUNT,
    storeWorkerUrl: pluginModuleStoreWorkerUrl,
    origin: globalThis.location.origin,
    onNotice,
    caches,
    locks: navigator.locks,
    serviceWorker: navigator.serviceWorker,
    persist: () => navigator.storage?.persist?.() ?? Promise.resolve(false)
  }) : null
});
const DOCUMENT_ACCESS_PORT_V1 = Object.freeze({ permitsDocumentWrite: (role) => directoryAccessPermits(declaredAccessPolicy, [role], "document.write") });
function createFrameworkOsHostPortsV1(productPorts = {}) {
  return Object.freeze({
    ...productPorts,
    catalogAdmission: CATALOG_ADMISSION_PORT_V1,
    pluginDistribution: PLUGIN_DISTRIBUTION_PORT_V1,
    documentAccess: DOCUMENT_ACCESS_PORT_V1,
    artifactAccess: createShellArtifactAccessV1,
    preferenceVocabulary: UI_PREFERENCE_VOCABULARY_V1,
    operationRevealDelay: OPERATION_REVEAL_DELAY_BOUNDS_V1,
    wasmBindings: WASM_BINDINGS_V1
  });
}
export {
  OPERATION_REVEAL_DELAY_BOUNDS_V1,
  UI_PREFERENCE_VOCABULARY_V1,
  createFrameworkOsHostPortsV1
};
