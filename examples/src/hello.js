import { h2, p, section } from '../../common-elements.js';

document.body.mount(
  section(h2('Hello, world!'), p('This is a native DOM element.'))
);
