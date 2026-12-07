import { button, h2, section } from '../../common-elements.js';

import { stores, use } from '../../evince.js';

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
