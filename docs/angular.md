# Angular

Dialogs, menus, date fields and all the others for an Angular app. You write the look.

## 1. Install

In your Angular app:

```sh tab=npm
npm install @brishstack/primitives
```

```sh tab=pnpm
pnpm add @brishstack/primitives
```

```sh tab=yarn
yarn add @brishstack/primitives
```

```sh tab=bun
bun add @brishstack/primitives
```

It needs Angular 22 or later. No project yet? `npx @angular/cli new my-app` makes one.

## 2. Make a dialog

Copy these two files, and press the button:

```ts tab=app.ts src/app/app.ts from=frameworks/first/angular.ts check=no
import { Component } from '@angular/core';
import { Dialog } from '@brishstack/primitives/angular';

@Component({
  selector: 'app-root',
  imports: [Dialog],
  template: `
    <ng-container bsDialog>
      <button bsDialogTrigger>Send the order</button>
      <div *bsDialogOverlay class="behind"></div>
      <div *bsDialogContent class="panel">
        <h2 bsDialogTitle>Send it now?</h2>
        <p bsDialogDescription>Assam, for Nadia.</p>
        <button bsDialogClose>Send</button>
      </div>
    </ng-container>
  `,
})
export class App {}
```

```css tab=styles.css src/styles.css
.behind {
  position: fixed;
  inset: 0;
  background: rgb(0 0 0 / 0.5);
}

.panel {
  position: fixed;
  inset: 0;
  margin: auto;
  width: 18rem;
  height: fit-content;
  padding: 1.25rem;
  border-radius: 0.75rem;
  background: white;
}
```

Press Tab: the focus stays in the window. Press Escape: it closes, and the focus is on the button again. You wrote none of that.

| Write | Does |
| --- | --- |
| `bsDialog` | holds the state. On an `<ng-container>` it draws nothing |
| `bsDialogTrigger` | the button that opens it |
| `*bsDialogOverlay` | covers the page behind |
| `*bsDialogContent` | the window. Focus stays inside while it is open |
| `bsDialogTitle` | names the window for screen readers. It is needed |
| `bsDialogClose` | a button that closes it |

You write the elements, and the `bs…` attribute makes each one a part. A star is for what is not always on the page. If you forget one, the console says so.

`imports: [Dialog]` brings all the parts of a dialog.

## 3. Keep the state yourself

Often your code must open or close something. Here the dialog closes when the form is sent:

```ts tab=app.ts src/app/app.ts from=frameworks/angular.ts mark=9,15,22 check=no
import { Component, signal } from '@angular/core';
import { Dialog, Select, Switch } from '@brishstack/primitives/angular';

@Component({
  selector: 'app-root',
  imports: [Dialog, Select, Switch],
  template: `
    <p>{{ order() }}</p>
    <ng-container bsDialog [(open)]="open">
      <button bsDialogTrigger>Order tea</button>
      <div *bsDialogOverlay class="behind"></div>
      <div *bsDialogContent class="panel">
        <h2 bsDialogTitle>Your tea</h2>
        <form (submit)="send($event)">
          <ng-container bsSelect [(value)]="tea">
            <button bsSelectTrigger aria-label="Tea"><span bsSelectValue></span></button>
            <div *bsSelectContent class="list">
              <div bsSelectItem value="assam">Assam</div>
              <div bsSelectItem value="sencha">Sencha</div>
            </div>
          </ng-container>
          <button bsSwitch [(checked)]="gift" class="switch"><span bsSwitchThumb></span> A gift</button>
          <button type="submit">Order</button>
        </form>
      </div>
    </ng-container>
  `,
})
export class App {
  open = signal(false);
  tea = signal('assam');
  gift = signal(false);
  order = signal('No order yet');

  send(event: Event) {
    event.preventDefault();
    this.order.set(`${this.tea()}, ${this.gift() ? 'as a gift' : 'for me'}`);
    this.open.set(false);
  }
}
```

```css tab=styles.css src/styles.css
.list {
  z-index: 1;
  padding: 0.25rem;
  border: 1px solid #ccc;
  border-radius: 0.5rem;
  background: white;
}

.list :focus {
  background: #eee;
  outline: none;
}

.switch[data-state="checked"] {
  background: green;
  color: white;
}
```

Add the new CSS below what you have.

- `[(open)]` holds whether it is open, `[(value)]` what is chosen, and `[(checked)]` whether it is on. Each takes a signal.
- A select has a `value` and an `open`.

[Who keeps the state](state.md)

## How do I …

| I want to | Write |
| --- | --- |
| let the component keep the state | `<ng-container bsDialog defaultOpen>` in place of your own state |
| put the value in a form | `name="tea"`. [Forms](forms.md) |
| style a state | CSS: `.switch[data-state="checked"] { … }`. [Every state](#read-the-other-guides) is in the guide of the component |
| draw a link in place of a button | `<a bsDialogTrigger href="/help">` |
| write from right to left, or use another language | `<div bsDirection dir="rtl" locale="ar">` around your app, with `imports: [DirectionProvider]`. [Languages](languages.md) |
| move it in and out | CSS on `data-state="open"` and `data-state="closed"`. [Movement](movement.md) |
| hear of a change, or refuse it | `<ng-container bsDialog [open]="open()" (openChange)="ask($event)">` |
| stop what a part does | `(click)="$event.preventDefault()"`. Yours runs first |
| show a message for a moment | [`createToaster()`](toast.md), from the same import |
| draw on a server | nothing more. With `provideClientHydration()` the parts take over the HTML of the server |

## Read the other guides

All [the components](https://primitives.brishstack.com/docs/components) are here, with the same parts, options, keys and attributes. Their guides show BrishStack. Read them so:

| In the guide | In Angular |
| --- | --- |
| `from '@brishstack/primitives/select'` | `from '@brishstack/primitives/angular'`, for every component |
| `<Tabs.Root>` | `<div bsTabs>` |
| `<Tabs.Trigger value="a">` | `<button bsTabsTrigger value="a">` |
| `<Tabs.Content value="a">` | `<div *bsTabsContent="'a'">` |
| `const [tea, setTea] = signal('assam')` | `tea = signal('assam')` |
| `value={tea()} onValueChange={setTea}` | `[(value)]="tea"` |
| `onOpenChange={…}` | `(openChange)="…"`: without `on` |
| `<TagsInput.List>{(tag) => …}</TagsInput.List>` | `<ng-template bsTagsInputList let-tag>…</ng-template>` |
| `<Toast.Viewport>{(toast) => …}</Toast.Viewport>` | `<div bsToastViewport …><ng-template let-toast>…</ng-template></div>` |
| `<TreeView.Item>` with items in it | the items go in an `<ng-template>` inside it |
| `<TreeView.Item before={<Icon />}>` | `[before]="icon"`, with `<ng-template #icon>` |
| `<For each={teas}>` | `@for (tea of teas; track tea)` |
| `<Show when={on()}>` | `@if (on())` |

A part that needs a star and an option goes on an `<ng-template>`: `<ng-template bsDialogContent [option]="…"><div>…</div></ng-template>`.

## Good to know

- Import from `@brishstack/primitives/angular` only. The other imports are for BrishStack, and do not work in Angular.
- Your app gets only the components that you use. A dialog alone weighs about 12 kB, all included.
- `ngModel` and `formControl` do not work on a part. Use `[(value)]`, or a `name` in a form.
- A few parts, such as `bsCalendarGrid`, are components and fill their element. Put them on a plain element, not on a component of yours.
- `Portal` and `Presence` are not here: the parts that need it are at the end of the page by themselves, and each waits for its exit animation.
- We test with Angular 22 without zone.js, in Chromium, Firefox and WebKit. The Angular CLI is not tested.
