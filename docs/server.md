# On a server

The components can be sent as finished HTML. People see them before any script has run. You write nothing extra.

```tsx src/App.tsx
import { Collapsible } from '@brishstack/primitives/collapsible';

export const App = () => (
  <Collapsible.Root>
    <Collapsible.Trigger>Opening hours</Collapsible.Trigger>
    <Collapsible.Content>Every day from 9 to 18.</Collapsible.Content>
  </Collapsible.Root>
);
```

```tsx src/server.tsx
import { renderToString } from '@brishstack/web/server';
import { App } from './App';

export const draw = () => renderToString(() => <App />);
```

```tsx src/main.tsx
import { hydrate } from '@brishstack/web/hydrate';
import { App } from './App';

hydrate(() => <App />, document.getElementById('app')!);
```

`hydrate` keeps the elements of the server, with the focus and what someone has typed by then, and makes them work. [Server rendering](https://js.brishstack.com/docs/server) shows how to build and send such a page. With another framework, use what it has for it.

## Before the script runs

- **Windows are not there.** What stands at the end of the page, such as `Dialog.Content`, is drawn in the browser, also with `defaultOpen`.
- **`Select.Value` shows the value**, not the text of the option, because the text stands in the list. Hold the value yourself, and write the text in the `Trigger` in place of `Value`.
- **`Carousel.Dots` is empty**, and the slides have no numbers.
- **`aria-labelledby` and `aria-describedby` are missing** where the label or the description is a part of its own. The script adds them.
