/**
 * Validates and normalizes a block definition.
 * @param {Object} definition
 * @param {string} definition.type Block type identifier.
 * @param {string} definition.label Display name.
 * @param {Function|Object} definition.icon Header icon component.
 * @param {Function|Object} definition.component Block component.
 * @param {Array} definition.sizes Allowed sizes as "WxH" strings.
 * @param {string} definition.defaultSize Default size, included in sizes.
 * @param {Array} [definition.actions] Optional actions. Each action is:
 *   { id: string, label: string, placement: "bar" | "menu", onClick: Function, icon?: Function|Object }.
 *   onClick receives blockContext: { id, size, state, appearance, setState, setAppearance, setSize, remove }.
 * @returns {Object} The definition with actions defaulted to an empty array.
 */
export default function defineBlock(definition) {
  if (!definition || typeof definition !== "object" || Array.isArray(definition)) {
    throw new TypeError("A block definition must be an object.");
  }

  const { type, label, icon, component, sizes, defaultSize, actions = [] } = definition;

  if (typeof type !== "string" || !type.trim()) {
    throw new TypeError("A block definition must have a non-empty type.");
  }
  if (typeof label !== "string" || !label.trim()) {
    throw new TypeError(`Block "${type}" must have a non-empty label.`);
  }
  if (!icon) {
    throw new TypeError(`Block "${type}" must define an icon.`);
  }
  if (!component) {
    throw new TypeError(`Block "${type}" must define a component.`);
  }
  if (
    !Array.isArray(sizes) ||
    sizes.length === 0 ||
    sizes.some((size) => typeof size !== "string" || !size.trim())
  ) {
    throw new TypeError(`Block "${type}" must define at least one size as a string.`);
  }
  if (!sizes.includes(defaultSize)) {
    throw new TypeError(`Block "${type}" defaultSize must be included in sizes.`);
  }
  if (!Array.isArray(actions)) {
    throw new TypeError(`Block "${type}" actions must be an array.`);
  }

  actions.forEach((action) => {
    if (!action || typeof action !== "object") {
      throw new TypeError(`Block "${type}" actions must be objects.`);
    }
    if (typeof action.id !== "string" || !action.id.trim()) {
      throw new TypeError(`Block "${type}" actions must have a non-empty id.`);
    }
    if (typeof action.label !== "string" || !action.label.trim()) {
      throw new TypeError(`Action "${action.id}" on block "${type}" must have a non-empty label.`);
    }
    if (action.placement !== "bar" && action.placement !== "menu") {
      throw new TypeError(
        `Action "${action.id}" on block "${type}" must use "bar" or "menu" placement.`,
      );
    }
    if (typeof action.onClick !== "function") {
      throw new TypeError(
        `Action "${action.id}" on block "${type}" must define an onClick function.`,
      );
    }
  });

  return { ...definition, actions };
}
