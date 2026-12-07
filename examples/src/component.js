import {
  caption,
  h2,
  p,
  section,
  table,
  tbody,
  td,
  th,
  thead,
  tr,
} from '../../common-elements.js';

import { component } from '../../evince.js';

const dataTable = component(({ title, columns, rows, slot }) => [
  table(
    caption(title),
    thead(tr(...columns.map(({ label }) => th({ scope: 'col' }, label)))),
    tbody(
      ...rows.map(row =>
        tr(...columns.map(({ key }) => td(String(row[key] ?? ''))))
      )
    )
  ),
  slot,
]);

document.body.mount(
  section(
    h2('Reusable data table'),
    dataTable(
      {
        title: 'Example records',
        columns: [
          { key: 'label', label: 'Label' },
          { key: 'group', label: 'Group' },
          { key: 'value', label: 'Value' },
        ],
        rows: [
          { label: 'Alpha', group: 'A', value: 12 },
          { label: 'Beta', group: 'B', value: 24 },
          { label: 'Gamma', group: 'A', value: 36 },
        ],
      },
      p(
        'The component creates its headers and rows from the supplied data. This note is passed through its content slot.'
      )
    )
  )
);
