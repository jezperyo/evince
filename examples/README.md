# Examples

The examples are written as separate modules in [`src/`](./src/):

- `hello.js` shows basic element composition.
- `counter.js` shows a reactive binding to an in-memory store.
- `component.js` shows a reusable component.
- `index.html` loads all three modules, and `style.css` styles the page.

The modules import the named element helpers they use from the repository's
[`common-elements.js`](../common-elements.js).

## View the examples

Open [`dist/index.html`](./dist/index.html) directly in a browser. This built
page has its JavaScript and CSS embedded, so it works from the filesystem and
does not need a web server.

The source page uses JavaScript modules. Browsers generally restrict loading
modules from `file://` URLs, so serve `src/index.html` from a local web server
when working on the unbundled source.

## Build the standalone page

Install [Bun](https://bun.sh/), then run this command from the `examples/`
directory to bundle and minify the source page into `dist/`:

```bash
bun build --compile --target=browser --minify ./src/index.html --outdir=./dist
```

Open [`dist/index.html`](./dist/index.html) directly in a browser after the
build; the bundled page does not need a web server.
