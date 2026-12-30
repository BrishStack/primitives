import { accordionParts } from '../../components/accordion/describe.js';
import { alertDialogParts } from '../../components/alert-dialog/describe.js';
import { aspectRatioParts } from '../../components/aspect-ratio/describe.js';
import { avatarParts } from '../../components/avatar/describe.js';
import { calendarParts } from '../../components/calendar/describe.js';
import { carouselParts } from '../../components/carousel/describe.js';
import { checkboxParts } from '../../components/checkbox/describe.js';
import { collapsibleParts } from '../../components/collapsible/describe.js';
import { colorPickerParts } from '../../components/color-picker/describe.js';
import { comboboxParts } from '../../components/combobox/describe.js';
import { commandParts } from '../../components/command/describe.js';
import { contextMenuParts } from '../../components/context-menu/describe.js';
import { dateFieldParts } from '../../components/date-field/describe.js';
import { datePickerParts } from '../../components/date-picker/describe.js';
import { dialogParts } from '../../components/dialog/describe.js';
import { dropdownMenuParts } from '../../components/dropdown-menu/describe.js';
import { fieldParts } from '../../components/field/describe.js';
import { focusScopeParts } from '../../components/focus-scope/describe.js';
import { hoverCardParts } from '../../components/hover-card/describe.js';
import { labelParts } from '../../components/label/describe.js';
import { listboxParts } from '../../components/listbox/describe.js';
import { menubarParts } from '../../components/menubar/describe.js';
import { navigationMenuParts } from '../../components/navigation-menu/describe.js';
import { numberInputParts } from '../../components/number-input/describe.js';
import { paginationParts } from '../../components/pagination/describe.js';
import { pinInputParts } from '../../components/pin-input/describe.js';
import { popoverParts } from '../../components/popover/describe.js';
import { progressParts } from '../../components/progress/describe.js';
import { radioGroupParts } from '../../components/radio-group/describe.js';
import { scrollAreaParts } from '../../components/scroll-area/describe.js';
import { selectParts } from '../../components/select/describe.js';
import { separatorParts } from '../../components/separator/describe.js';
import { sliderParts } from '../../components/slider/describe.js';
import { splitterParts } from '../../components/splitter/describe.js';
import { switchParts } from '../../components/switch/describe.js';
import { tabsParts } from '../../components/tabs/describe.js';
import { tagsInputParts } from '../../components/tags-input/describe.js';
import { timeFieldParts } from '../../components/time-field/describe.js';
import { toastParts } from '../../components/toast/describe.js';
import { toggleParts } from '../../components/toggle/describe.js';
import { toggleGroupParts } from '../../components/toggle-group/describe.js';
import { toolbarParts } from '../../components/toolbar/describe.js';
import { tooltipParts } from '../../components/tooltip/describe.js';
import { treeViewParts } from '../../components/tree-view/describe.js';
import { virtualListParts } from '../../components/virtual-list/describe.js';
import { visuallyHiddenParts } from '../../components/visually-hidden/describe.js';
import { solidPart, solidParts } from './make.js';

// Each is marked as pure, so that an app gets only those it uses.
/** A stack of sections that show and hide. */
export const Accordion = /* @__PURE__ */ solidParts(accordionParts);
/** The parts of an alert dialog. There is no `Close`: the user picks `Cancel` or `Action`. */
export const AlertDialog = /* @__PURE__ */ solidParts(alertDialogParts);
/** A box that keeps its width-to-height ratio. */
export const AspectRatio = /* @__PURE__ */ solidPart(aspectRatioParts);
/** A picture of a person or thing, with a stand-in. */
export const Avatar = /* @__PURE__ */ solidParts(avatarParts);
/** A month to pick a day from, or a range of days. */
export const Calendar = /* @__PURE__ */ solidParts(calendarParts);
/** Slides shown one at a time. It does not play on its own. */
export const Carousel = /* @__PURE__ */ solidParts(carouselParts);
/** A checkbox built on a button, with a native input behind it for forms. */
export const Checkbox = /* @__PURE__ */ solidParts(checkboxParts);
/** A section that shows and hides: `Root`, its `Trigger`, and the `Content`. */
export const Collapsible = /* @__PURE__ */ solidParts(collapsibleParts);
/** A colour picker. */
export const ColorPicker = /* @__PURE__ */ solidParts(colorPickerParts);
/** A field that filters a list to choose from. */
export const Combobox = /* @__PURE__ */ solidParts(comboboxParts);
/** A command palette's list. Put it in a `Dialog` to open it over the page. */
export const Command = /* @__PURE__ */ solidParts(commandParts);
/** A menu opened on an area by right-click or the menu key. Give `Content` an `aria-label`. */
export const ContextMenu = /* @__PURE__ */ solidParts(contextMenuParts);
/** A date typed part by part, in the locale's order. Name it with `aria-label`. */
export const DateField = /* @__PURE__ */ solidParts(dateFieldParts);
/** A date field with a calendar in a popover. */
export const DatePicker = /* @__PURE__ */ solidParts(datePickerParts);
/** The parts of a dialog: `Root` owns the state, and the others read it. */
export const Dialog = /* @__PURE__ */ solidParts(dialogParts);
/** A button that opens a menu of actions. */
export const DropdownMenu = /* @__PURE__ */ solidParts(dropdownMenuParts);
/** A labelled control with its description and error. It wires them up; it does not validate. */
export const Field = /* @__PURE__ */ solidParts(fieldParts);
/** Moves focus into its element when it mounts, optionally traps it there, and gives it back when it unmounts. */
export const FocusScope = /* @__PURE__ */ solidPart(focusScopeParts);
/** A card that previews a link on hover. */
export const HoverCard = /* @__PURE__ */ solidParts(hoverCardParts);
/** A `label`. Clicking it repeatedly does not select its text. */
export const Label = /* @__PURE__ */ solidPart(labelParts);
/** A list to choose from, one or many. Name it with `aria-label`. */
export const Listbox = /* @__PURE__ */ solidParts(listboxParts);
/** A row of menus, as an application's menu bar. Name `Root` with `aria-label`. */
export const Menubar = /* @__PURE__ */ solidParts(menubarParts);
/** Site navigation with panels of links. It is a list of links and disclosure buttons, not an application menu. */
export const NavigationMenu = /* @__PURE__ */ solidParts(navigationMenuParts);
/** A number field with step buttons. Name `Input` and both buttons. */
export const NumberInput = /* @__PURE__ */ solidParts(numberInputParts);
/** Page numbers with previous and next. Name `Root` with `aria-label`. */
export const Pagination = /* @__PURE__ */ solidParts(paginationParts);
/** Boxes for a code, one character each, with paste and one-time-code autofill. */
export const PinInput = /* @__PURE__ */ solidParts(pinInputParts);
/** The parts of a popover. `Trigger` and `Close` are a dialog's. */
export const Popover = /* @__PURE__ */ solidParts(popoverParts);
/** A progress bar. Give `Root` an accessible name. */
export const Progress = /* @__PURE__ */ solidParts(progressParts);
/** One choice of several. Name the group with `aria-label`. */
export const RadioGroup = /* @__PURE__ */ solidParts(radioGroupParts);
/**
 * A box that scrolls, reachable by keyboard so that it can be scrolled without a mouse. It uses the
 * browser's scrollbars. Give it `aria-label` or `aria-labelledby`.
 */
export const ScrollArea = /* @__PURE__ */ solidPart(scrollAreaParts);
/** A button that opens a list to choose from. */
export const Select = /* @__PURE__ */ solidParts(selectParts);
/** A line between groups of content. */
export const Separator = /* @__PURE__ */ solidPart(separatorParts);
/** Pick a number, or a range, by dragging or with the keyboard. */
export const Slider = /* @__PURE__ */ solidParts(sliderParts);
/** Resizable panels. */
export const Splitter = /* @__PURE__ */ solidParts(splitterParts);
/** A switch built on a button, with a native input behind it for forms. */
export const Switch = /* @__PURE__ */ solidParts(switchParts);
/** Panels, of which one shows, and a tab for each. */
export const Tabs = /* @__PURE__ */ solidParts(tabsParts);
/** A list of short values typed one after another. */
export const TagsInput = /* @__PURE__ */ solidParts(tagsInputParts);
/** A time typed part by part. Name it with `aria-label`. */
export const TimeField = /* @__PURE__ */ solidParts(timeFieldParts);
/** Short messages that leave on their own. */
export const Toast = /* @__PURE__ */ solidParts(toastParts);
/** A button that stays pressed until pressed again. Name an icon-only one with `aria-label`. */
export const Toggle = /* @__PURE__ */ solidPart(toggleParts);
/** Related toggle buttons. Name the group with `aria-label`. */
export const ToggleGroup = /* @__PURE__ */ solidParts(toggleGroupParts);
/** Controls grouped in one tab stop. Name it with `aria-label`. */
export const Toolbar = /* @__PURE__ */ solidParts(toolbarParts);
/** The parts of a tooltip. `Provider` is optional, and shares delays between tooltips. */
export const Tooltip = /* @__PURE__ */ solidParts(tooltipParts);
/** A list that nests. Name `Root` with `aria-label`. */
export const TreeView = /* @__PURE__ */ solidParts(treeViewParts);
/** A long list that keeps only what shows in the page. Name it with `aria-label`. */
export const VirtualList = /* @__PURE__ */ solidPart(virtualListParts);
/** Out of sight, but read by screen readers: the text of an icon button, say. */
export const VisuallyHidden = /* @__PURE__ */ solidPart(visuallyHiddenParts);
