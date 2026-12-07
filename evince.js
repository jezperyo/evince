/**
 * @file evince.js
 * @description Evince is a small DOM composition library. It builds interfaces
 *   from native DOM elements, provides helpers for composing and removing
 *   content, and provides custom-element components and store-backed reactive
 *   bindings. It does not use a virtual DOM or a template compiler.
 * @copyright 2026 Jesper Lindström
 * @license MIT
 * @see LICENSE
 */

const ELEMENT_PREFIX = 'evince';
const MARKER_ELEMENT_NAME = '__reactive_binding_marker__';
const REMOVAL_REASON_DEEP = 'deep';
const REMOVAL_REASON_SHALLOW = 'shallow';
const REMOVAL_REASON_REMOVE = 'remove';

/**
 * Converts the first character of a string to uppercase.
 * @param {string} s The string to convert.
 * @returns The string with the first character converted to uppercase.
 */
const firstToUpper = s => s.charAt(0).toUpperCase() + s.substring(1);

/**
 * Converts the first character of a string to lowercase.
 * @param {string} s The string to convert.
 * @returns The string with the first character converted to lowercase.
 */
const firstToLower = s => s.charAt(0).toLowerCase() + s.substring(1);

/**
 * Converts a string to camelCase.
 * @param {string} s The string to convert.
 * @returns The camelCase string.
 */
const nameToCamel = s => s.split('-').reduce((a, b) => a + firstToUpper(b));

/**
 * Injects slots into an element. If a slot is a string, it will be converted to
 * a text node. If a slot is an array, it will be recursively injected. If a
 * slot is a Node, it will be appended or prepended to the element. If a slot is
 * an object, its properties will be set as attributes or event listeners on the
 * element.
 *
 * @param {*} element The element to inject into.
 * @param {boolean} reversed Whether to inject in reverse order.
 * @param {function} prepend A function to prepend a slot to the element.
 * @param {function} append A function to append a slot to the element.
 * @param {...any} slots The slots to inject.
 * @returns The element with the injected slots.
 */
const inject = (element, reversed, prepend, append, ...slots) => {
  for (
    let i = reversed ? slots.length - 1 : 0;
    reversed ? i >= 0 : i < slots.length;
    reversed ? i-- : i++
  ) {
    var slot = slots[i];
    if (Array.isArray(slot)) {
      inject(element, reversed, prepend, append, ...slot);
      continue;
    }
    if (typeof slot === 'string') {
      slot = document.createTextNode(slot);
    }
    if (slot instanceof Node) {
      if (slot.nodeName === MARKER_ELEMENT_NAME.toUpperCase()) {
        // A reactive binding uses this otherwise invisible node as a marker.
        // The marker is evaluated while the slots are being injected, so the
        // binding can remember the concrete parent that owns its rendered
        // slots. It is not appended to the DOM.
        slot.capturedParent = element;
        slot.captureCallback(element);
        continue;
      }
      if (reversed) {
        prepend(element, slot);
      } else {
        append(element, slot);
      }
      continue;
    }
    for (const key in slot) {
      if (key.startsWith('on') && key.length > 2) {
        element.addEventListener(firstToLower(key.slice(2)), slot[key]);
      } else if (key.startsWith('$on') && key.length > 3) {
        // Support events that start with a capital letter, e.g. $onClick ->
        // 'Click'. This is useful for custom events that are named after DOM
        // events.
        element.addEventListener(key.slice(3), slot[key]);
      } else if (key.startsWith('add') && key.length > 3) {
        const attributeName = firstToLower(key.slice(3));
        if (element.hasAttribute(attributeName)) {
          element.setAttribute(
            attributeName,
            element.getAttribute(attributeName) + ' ' + slot[key]
          );
        } else {
          element.setAttribute(attributeName, slot[key]);
        }
      } else if (element instanceof EvinceHTMLElement) {
        element.mappedAttributes[key] = slot[key];
      } else if (key === 'style' && typeof slot[key] === 'object') {
        // TODO: Append to existing style rather than overwriting it?
        element.style = Object.entries(slot[key])
          .map(([k, v]) => `${k}:${v}`)
          .join(';');
      } else {
        element.setAttribute(key, slot[key]);
      }
    }
  }
  return element;
};

/**
 * Extends an element with additional functionality. Adds methods for injecting
 * slots, removing slots, and running functions on the element.
 *
 * @param {*} element The element to extend.
 * @param {...any} slots The slots to inject.
 * @returns The extended element.
 */
const extend = (element, ...slots) => {
  element =
    typeof element === 'string' ? document.createTextNode(element) : element;
  const oldRemoveChild = element.removeChild;
  element.removeChild = function (child) {
    if (child.beingRemoved) {
      child.beingRemoved(REMOVAL_REASON_REMOVE);
    }
    oldRemoveChild.apply(this, arguments);
  };

  /**
   * Runs a function on the element and returns the element.
   * @param {function} f The function to run on the element.
   * @returns The element.
   */
  element.run = f => {
    f(element);
    return element;
  };

  /**
   * Injects slots into the element in the order they are provided.
   * @param {...any} slots The slots to inject.
   * @returns The element with the injected slots.
   */
  element.mount = (...slots) =>
    inject(
      element,
      false,
      () => {},
      (element, slot) => element.append(slot),
      ...slots
    );

  /**
   * Injects slots into the element, but in reverse order.
   * @param {...any} slots The slots to inject.
   * @returns The element with the injected slots.
   */
  element.mountBefore = (...slots) =>
    inject(
      element,
      true,
      (element, slot) => element.prepend(slot),
      () => {},
      ...slots
    );

  /**
   * Removes a slot from the element.
   * @param {*} slot The slot to remove.
   * @param {*} options Options for removing the slot. If options.deep is true,
   *   all child slots will be removed as well.
   * @returns The element with the slot removed.
   */
  element.unmount = (slot, options) =>
    element.run(element => {
      if (options && options.deep) {
        // Recursively remove all child slots from the parent slot. This is
        // necessary to unbind any reactive bindings that may be attached to any
        // child slots.
        const rem = parent => {
          if (parent.beingRemoved) {
            parent.beingRemoved(REMOVAL_REASON_DEEP);
          }
          Array.from(parent.children).forEach(child => rem(child));
        };
        rem(slot);
      } else if (element.beingRemoved) {
        element.beingRemoved(REMOVAL_REASON_SHALLOW);
      }
      element.removeChild(slot);
    });
  return element.mount(...slots);
};

/**
 * Creates a new element.
 * @param {string} name The name of the element to create.
 * @param {...any} slots The slots to inject.
 * @returns The created element.
 */
const element = (name, ...slots) =>
  extend(document.createElement(name), ...slots);

/**
 * Creates a new element in the specified namespace.
 * @param {string} ns The namespace of the element to create.
 * @param {string} name The name of the element to create.
 * @param {...any} slots The slots to inject.
 * @returns The created element.
 */
const elementNS = (ns, name, ...slots) =>
  extend(document.createElementNS(ns, name), ...slots);

/**
 * A custom HTMLElement class that supports slot injection and attribute
 * mapping.
 */
class EvinceHTMLElement extends HTMLElement {
  constructor (...slot) {
    super();
    this.$slot = slot;
    this.mappedAttributes = {};
  }
  connectedCallback () {
    if (this.connectedOnce) {
      return;
    }
    this.connectedOnce = true;
    this.mountBefore(
      this.attach({ ...this.mappedAttributes, ref: this, slot: this.$slot })
    );
    for (const key in this.mappedAttributes) {
      if (key === 'class' || key === 'id' || key === 'style') {
        this.setAttribute(key, this.mappedAttributes[key]);
      }
      if (
        key === 'connectedCallback' &&
        typeof this.mappedAttributes[key] === 'function'
      ) {
        this.mappedAttributes[key](this);
      }
    }
  }
  disconnectedCallback () {
    // TODO: Unmount here?
  }
}

/**
 * Creates a new custom element with the specified name and definition.
 * @param {string} name The name of the custom element to define.
 * @param {function} definition The definition function for the custom element.
 * @returns {function} A factory for creating the custom element.
 */
const createComponent = (name, definition) => {
  const elementName = ELEMENT_PREFIX + '-' + name;
  customElements.define(
    elementName,
    class extends EvinceHTMLElement {
      attach = definition;
    }
  );
  return (...slots) => {
    const filter = slot => typeof slot === 'string' || slot instanceof Node;
    return extend(
      new (customElements.get(elementName))(...slots.filter(filter)),
      ...slots.filter(slot => !filter(slot))
    );
  };
};

/**
 * Defines a new custom element with the specified name and definition.
 * @param {string} name The name of the custom element to define.
 * @param {function} definition The definition function for the custom element.
 * @returns {function} A factory for creating the custom element.
 */
const define = (name, definition) => {
  const component = createComponent(name, definition);
  // window[nameToCamel(name)] = component;
  return component;
};

let anonymousComponentId = 0;

/**
 * Creates an unnamed custom element component.
 * @param {function} definition The definition function for the component.
 * @returns {function} A factory for creating the component.
 */
const component = definition => {
  let name;
  do {
    name = `component-${++anonymousComponentId}`;
  } while (customElements.get(`${ELEMENT_PREFIX}-${name}`));
  return createComponent(name, definition);
};

/**
 * Creates a reactive binding between a keyed value in a store and a rendered
 * template.
 *
 * `use` does not render into the DOM directly. It returns a marker element
 * followed by the template's initial slots. When the marker is later passed to
 * `mount`/`mountBefore`, `inject` recognizes it and calls `captureCallback`
 * with the element currently receiving the slots. This is how the binding
 * captures its parent at injection time rather than when `use` is called.
 *
 * The callback installs a removal hook on that parent. Store updates re-run the
 * template, insert the new slots immediately before the old slots, and then
 * remove the old slots. If the parent is removed deeply, the hook unregisters
 * the store listener so the binding cannot continue updating detached DOM.
 *
 * The template's destructured parameter is also the store key: for example,
 * `use(store, '', ({ title }) => ...)` binds to `title`.
 *
 * @param {*} store The store to bind to.
 * @param {*} defaultValue The default value to use if the store value is not
 *   found.
 * @param {*} template The template function to use for rendering.
 * @returns The marker element and the initial slots generated by the template.
 */
const use = (store, defaultValue, template) => {
  // Hack: Extract the key from the template function's string representation.
  let key = template
    .toString()
    .match(/\(\{(.+?)\}\)/)[1]
    .trim();

  // Minifiers may rename the destructured parameter, so we only use the part
  // before a colon if it exists.
  if (key.includes(':')) {
    key = key.split(':')[0].trim();
  }

  // This marker travels with the initial slots until injection establishes the
  // actual parent. A binding can therefore be created before its parent exists
  // or before the component is connected to the document.
  const marker = element(MARKER_ELEMENT_NAME);
  marker.captureCallback = parent => {
    // Each reactive binding overwrites this function. TODO: Support multiple
    // reactive bindings per parent.
    parent.beingRemoved = reason => {
      if (reason === REMOVAL_REASON_DEEP) {
        store.unbind(key, listener);
      }
    };
  };

  const listener = store.bind(key, value => {
    const arg = {};
    arg[key] = value;
    const slots = template(arg);
    const firstSlot = Array.isArray(marker.slots)
      ? marker.slots[0]
      : marker.slots;
    // Keep the binding's position stable by inserting replacement slots before
    // the old ones, then remove the old rendered slots as a group.
    inject(
      marker.capturedParent,
      false,
      () => {},
      (element, slot) => element.insertBefore(slot, firstSlot),
      slots
    );
    if (Array.isArray(marker.slots)) {
      marker.slots.forEach(slot => marker.capturedParent.removeChild(slot));
    } else {
      marker.capturedParent.removeChild(marker.slots);
    }
    marker.slots = slots;
  });

  const initial = {};
  initial[key] = store.get(key, defaultValue);
  // Store the initial render on the marker so the listener knows which nodes to
  // replace after the first store update.
  marker.slots = template(initial);
  return [marker, marker.slots];
};

/**
 * Registers a store with the specified self and store.
 * @param {*} self The self object to register the store with.
 * @param {*} store The store to register.
 * @returns The registered store.
 */
const registerStore = (self, store) =>
  new Proxy(
    (self = {
      get: (key, defaultValue) => {
        return key in self
          ? self[key]
          : key in store
          ? (self[key] = JSON.parse(store[key]))
          : (self[key] =
              typeof defaultValue === 'function'
                ? defaultValue()
                : defaultValue);
      },

      listeners: {},

      unbind: (key, listener) => {
        const listeners = self.listeners[key];
        if (!listeners) {
          return;
        }
        const index = listeners.indexOf(listener);
        if (index > -1) {
          listeners.splice(index, 1);
        }
      },

      bind: (key, listener) => {
        if (listener === undefined) {
          const builder = {
            default: defaultValue => {
              if (key in self) {
                return builder;
              }
              self[key] =
                typeof defaultValue === 'function'
                  ? defaultValue()
                  : defaultValue;
              return builder;
            },
            to: listener => self.bind(key, listener),
          };
          return builder;
        }
        var listeners = self.listeners[key];
        if (!listeners) {
          listeners = [];
          self.listeners[key] = listeners;
        }
        listeners.push(listener);
        return listener;
      },
    }),
    {
      set (obj, key, value) {
        store[key] = JSON.stringify(value);
        const result = Reflect.set(...arguments);
        const listeners = obj.listeners[key];
        if (listeners) {
          listeners.slice().forEach(listener => listener(value));
        }
        return result;
      },
    }
  );

/**
 * A set of predefined stores for localStorage, sessionStorage, and in-memory
 * storage.
 */
const stores = {
  local: registerStore({}, localStorage),
  session: registerStore({}, sessionStorage),
  memory: () => registerStore({}, {}),
};

// Extend the document body so that the user can mount slots directly into it.
extend(document.body);

export { extend, element, elementNS, define, component, use, stores };
