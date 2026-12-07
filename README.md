# Evince

Evince is a small DOM composition library. It builds interfaces from native DOM
elements, provides helpers for composing and removing content, and provides
custom-element components and store-backed reactive bindings. It does not use a
virtual DOM or a template compiler.

## Status

This is a work-in-progress project created for research and experimentation. The
API and implementation may change without notice.

It is primarily intended for small client-side applications, prototypes, and
demos. It is not currently recommended for production use.

## Motivation

Evince is intentionally small and dependency-free. It is written as plain
JavaScript, not TypeScript, so it can be used directly in browsers with no build
step, package manager, or additional tooling.

The goal is to keep DOM composition and lightweight reactivity easy to inspect
and experiment with, especially for small client-side applications and demos.

## Getting started

Evince is an ES module and currently has no package manifest. Import it from a
browser module script:

```html
<script type="module">
  import { element } from './evince.js';

  document.body.mount(
    element(
      'main',
      element('h1', 'Hello, world!'),
      element('p', 'This is a native DOM element.')
    )
  );
</script>
```

For shorter tag-style calls, [common-elements.js](./common-elements.js) exports
helpers such as `main(...)`, `button(...)`, and `svg(...)`:

```html
<script type="module">
  import { h1, main, p } from './common-elements.js';

  document.body.mount(
    main(h1('Hello, world!'), p('This is a native DOM element.'))
  );
</script>
```

The helper module is generated from the element lists in
[generate-common-elements.sh](./generate-common-elements.sh). After changing
those lists, run `bash generate-common-elements.sh` from the repository root
to update `common-elements.js`. The script requires Bash.

The standalone [examples page](./examples/dist/index.html) can be opened
directly in a browser. It is a self-contained HTML file and does not require a
web server. The source modules should be served over HTTP: browsers generally
restrict loading ES modules from `file://` URLs.

## Core concepts

- **Elements** are real DOM elements enhanced with `mount()`, `mountBefore()`,
  `unmount()`, and `run()`.
- **Slots** are content passed into elements or components. They may be text,
  DOM nodes, arrays of slots, or objects describing attributes and event
  handlers.
- **Components** are custom elements created with `component()` or `define()`.
- **Stores** hold values and notify listeners when a value changes.
- **Bindings** created by `use()` render a store value into DOM content.

## Elements and slots

`element(name, ...slots)` creates and extends an HTML element. `elementNS(ns, name, ...slots)` does the same for an element in a namespace, such as SVG.
`extend(existingElement, ...slots)` adds Evince methods to an existing element.

```js
import { element } from './evince.js';

const button = element(
  'button',
  {
    class: 'action',
    onClick: () => console.log('Clicked'),
  },
  'Save'
);

document.body.mount(button);
```

Object slots set attributes. Keys beginning with `on` add lower-cased DOM event
listeners (`onClick` listens for `click`); `$on` preserves the event-name case
(`$onMyEvent` listens for `MyEvent`). Keys beginning with `add` append to an
existing attribute, so `{ addClass: 'active' }` adds to the `class` attribute.
An object-valued `style` slot sets inline styles.

- `mount(...slots)` appends slots in order.
- `mountBefore(...slots)` prepends slots while preserving their order.
- `unmount(slot, { deep: true })` removes a slot and visits its descendants for
  removal hooks.
- `run(callback)` calls the callback with the element and returns the element,
  which is useful when chaining.

## Components

Use `component(definition)` for an unnamed component factory, or `define(name, definition)` to register a named custom element. Both functions return a
factory. `define()` currently does not expose a separate global variable.

The definition receives an object of component properties. String and DOM node
slots become the `slot` array, while other object slots are mapped as component
attributes. Mapped attributes are available directly as properties on the
definition's argument object.

```js
import { define, element } from './evince.js';

const card = define('profile-card', ({ name, slot }) =>
  element(
    'section',
    { class: 'card' },
    element('h2', name),
    element('div', slot)
  )
);

document.body.mount(
  card({ name: 'Ada' }, element('p', 'This goes in the slot'))
);
```

## Reactivity and stores

`stores.memory()` creates an isolated in-memory store. `stores.local` and
`stores.session` use `localStorage` and `sessionStorage` respectively. Read a
value with `get(key, defaultValue)`, set it by assigning a property, and
subscribe with `bind(key, listener)`. A binding can be removed with `unbind(key, listener)`.

`use(store, defaultValue, template)` binds one store key and returns a marker
and its initial rendered content. Its template must use a single destructured
key, such as `({ count }) => ...`; that key is extracted from the function's
source code. The template may return a DOM node, a string, an array of slots, or
an attribute object.

```js
import { stores, use } from './evince.js';
import { button, h2, section } from './common-elements.js';

const counter = stores.memory();

document.body.mount(
  section(
    h2('Reactive counter'),
    use(counter, 0, ({ count }) =>
      button(
        { onClick: () => counter.count++ },
        `${count}: Click me to increment the counter`
      )
    )
  )
);
```

For a complete example, open the [standalone examples page](./examples/dist/index.html).
The example source modules are in [`examples/src/`](./examples/src/).

## API reference

| Export                                 | Purpose                                     |
| -------------------------------------- | ------------------------------------------- |
| `element(name, ...slots)`              | Create an extended HTML element             |
| `elementNS(namespace, name, ...slots)` | Create an extended namespaced element       |
| `extend(element, ...slots)`            | Add Evince methods to an existing element   |
| `component(definition)`                | Create an unnamed custom-element component  |
| `define(name, definition)`             | Register a named component                  |
| `use(store, defaultValue, template)`   | Bind a store key to rendered DOM content    |
| `stores`                               | Access local, session, and in-memory stores |

### Store helpers

`stores.local`, `stores.session`, and the stores returned by `stores.memory()`
provide:

- `get(key, defaultValue)` to read a value, optionally supplying a default.
- `bind(key, listener)` to subscribe to changes. It returns the listener.
- `unbind(key, listener)` to remove a listener.
- `bind(key).default(defaultValue).to(listener)` as a builder for setting a
  default and subscribing.
- Property assignment, such as `store.count = 1`, to save and notify listeners.

Storage-backed values are JSON-serialized. Keep stored values JSON-serializable.

## License

Licensed under MIT. You can read more about the license at [LICENSE](./LICENSE).
