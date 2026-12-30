# It does not work

What people meet first, and then every message of the package with its reason.

## It has no look

That is meant so: the parts bring only what they do. Give each a class, or your own CSS. [Styling follows the state](movement.md#in-and-out) through `data-state`. For the same components with a finished look there is `@brishstack/ui`.

## The window opens, but I do not see it

- It stands at the end of the page, not where you wrote it. So CSS such as `.card .window` does not reach it. Give the class to the part itself.
- `Dialog.Content` has no place of its own. Give it `position: fixed`, and a `z-index` above your header.
- It has the colour of what is behind it. Give it a background.

## The menu stands in the wrong place

- Something of yours sets its `left`, `top` or `position`. Those belong to the part.
- It has a `margin`. Use `offset` for the gap.
- It is animated with `left` or `top`. Move it with [`translate`](movement.md#from-the-side-it-stands-on).

## It closes without its movement

- The movement hangs on `data-state="open"` only. It needs one for `closed` too.
- You draw the part inside your own `<Show>`. Then your code takes it away at once. Give `open` to the `Root` in place of that.
- It is one that [does not wait](movement.md#what-does-not-wait).

## Nothing happens when I press it

- There is a `value`, `open` or `checked`, and nothing changes it. [Keep the state, or let it](state.md#two-mistakes).
- A handler of yours calls `preventDefault()`. The part then does nothing.
- `as` names a component of yours that does not pass its props on. It must spread them on one element: `<button {...props} />`.

## The page does not scroll any more

A dialog is open, perhaps without its content. Look for a `Root` that stays `open`. When a part with a window is taken off the page, the page scrolls again.

## The wrong window goes away

With Escape, the newest one goes first: a menu in a dialog, then the dialog. A panel that you made yourself is not counted. While it is there, keep the dialog: call `event.preventDefault()` in `onEscapeKeyDown` of the dialog.

## The form does not get the value

The component needs a [`name`](forms.md#what-a-form-gets). In a DatePicker it belongs on the `Field`.

## The days are in another language

They follow the browser until you say otherwise. [Give a `locale`](languages.md#dates-and-numbers).

## `document is not defined`, on a server

Code of yours uses the page while it is drawn. Do that in `onMount`, which runs in the browser only. [On a server](server.md) shows the rest.

## Every message

These stop the app, because a part has lost its component:

| Message | What to do |
| --- | --- |
| `a Select part must be used inside <Select.Root>`, and the same for every other component | Put the part inside its `Root`. It may be deep inside, also in components of yours |
| `an Accordion part must be used inside <Accordion.Item>`, and the same with `Sub`, `RadioGroup` or another part | It belongs in that part, not beside it. `Trigger` and `Content` stand together in one `Item`, a `RadioItem` in a `RadioGroup` |
| `a Toast part must be used inside <Toast.Viewport>` | Draw the messages in the function that you give the `Viewport` |
| `write a star: ….`, such as `*bsDialogContent`, only in Angular | Put a `*` before the name: the part is not always on the page. [Angular](angular.md) |

Is the part inside, and the message comes all the same? Then two copies of the package are in your app. `npm ls @brishstack/primitives` shows them.

These are warnings in the console. You see each once, and only while you develop:

| Message | What to do |
| --- | --- |
| `Dialog needs a Title, so that it has an accessible name.` | Add a `Title`. Put it in [VisuallyHidden](visually-hidden.md) when nobody should see it |
| `Dialog.Close has no text and no labels.close, so it has no accessible name.` | Give the `Root` `labels={{ close: 'Close' }}` |
| `AlertDialog needs a Description, so the user knows what they decide.` | Say what will happen |
| `AlertDialog needs a Cancel, the safe way out.` | Add a `Cancel`. The focus starts there |
| `TagsInput.Remove has no labels.remove, so each button needs its own name.` | ``labels={{ remove: (tag) => `Remove ${tag}` }}`` on the `Root` |
| `this browser has no "…" calendar, so the Gregorian one is shown.` | Look for a mistake in the name of the `calendar` |
