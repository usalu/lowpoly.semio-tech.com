import { ag as requiredDependencies, a8 as expandPluginRegistry, ah as dependsOnToPluginDependencies, ai as onDemandPluginEntries, aj as isActivatedOnDemand } from "./🧱️foundation-BiuhtXk-.js";
function parseVersion(raw) {
  if (!raw) return null;
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(raw.trim());
  if (!match) return null;
  return { major: Number(match[1]), minor: Number(match[2]), patch: Number(match[3]) };
}
function parseVersionPin(raw) {
  const match = /^=(\d+\.\d+\.\d+)$/.exec(raw.trim());
  return match ? parseVersion(match[1]) : null;
}
function versionSatisfies(actual, pin) {
  const required = parseVersionPin(pin);
  const version = parseVersion(actual);
  return required !== null && version !== null && version.major === required.major && version.minor === required.minor && version.patch === required.patch;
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
  function visit(id) {
    if (cycle || !leftover.has(id) || visited.has(id)) return;
    if (visiting.has(id)) {
      const start = stack.indexOf(id);
      cycle = stack.slice(start);
      return;
    }
    visiting.add(id);
    stack.push(id);
    for (const dependency of byId.get(id)?.dependencies ?? []) {
      if (leftover.has(dependency.pluginId)) visit(dependency.pluginId);
      if (cycle) return;
    }
    stack.pop();
    visiting.delete(id);
    visited.add(id);
  }
  for (const id of [...leftover].sort()) {
    visit(id);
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
  const order = [];
  const remaining = new Map(indegree);
  const queue = [...indegree.entries()].filter(([, count]) => count === 0).map(([id]) => id);
  while (queue.length > 0) {
    queue.sort();
    const id = queue.shift();
    order.push(id);
    for (const dependent of dependents.get(id) ?? []) {
      const next = (remaining.get(dependent) ?? 0) - 1;
      remaining.set(dependent, next);
      if (next === 0) queue.push(dependent);
    }
  }
  if (order.length === nodes.length) return { order, errors: [] };
  const leftover = new Set(nodes.map((node) => node.pluginId).filter((id) => !order.includes(id)));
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
  const { order, errors } = new PluginGraph(nodes).loadOrder();
  const byId = new Map(entries.map((entry) => [entry.pluginId, entry]));
  if (errors.length === 0) {
    return { order: order.map((id) => byId.get(id)).filter((entry) => entry !== void 0), errors: [] };
  }
  const blocked = new Set(errors.flatMap((error) => error.code === "transaction.cycle" ? error.members : [error.pluginId]));
  const remaining = entries.filter((entry) => !blocked.has(entry.pluginId));
  const retried = orderPluginRegistryEntries(remaining);
  return { order: retried.order, errors: [...errors, ...retried.errors] };
}
function resolveLocalizedLabel(label, locale) {
  return label[locale] ?? label.en ?? Object.values(label)[0] ?? "";
}
function pluginGraphErrorMessage(error, locale) {
  switch (error.code) {
    case "transaction.dependency-missing":
      return resolveLocalizedLabel(
        {
          en: `Plugin "${error.pluginId}" needs "${error.dependsOn}", which is not installed.`,
          de: `Das Plugin „${error.pluginId}“ benötigt „${error.dependsOn}“, welches nicht installiert ist.`
        },
        locale
      );
    case "transaction.version-mismatch":
      return resolveLocalizedLabel(
        {
          en: `Plugin "${error.pluginId}" needs "${error.dependsOn}" ${error.required}, but ${error.actual} is installed.`,
          de: `Das Plugin „${error.pluginId}“ benötigt „${error.dependsOn}“ ${error.required}, installiert ist jedoch ${error.actual}.`
        },
        locale
      );
    case "transaction.cycle":
      return resolveLocalizedLabel(
        {
          en: `Plugin dependency cycle: ${error.members.join(" → ")}.`,
          de: `Zyklische Plugin-Abhängigkeit: ${error.members.join(" → ")}.`
        },
        locale
      );
  }
}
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
export {
  PlaygroundBootPlanner as P,
  resolvePluginLoadOrder as a,
  resolvePluginHostConfig as b,
  resolvePluginRegistryId as c,
  resolvePlaygroundDefaultAppId as d,
  catalogPluginRegistryEntries as e,
  deferredPluginEntries as f,
  pluginGraphErrorMessage as p,
  resolvePlaygroundBoot as r,
  validatePluginDependencyGraph as v
};
