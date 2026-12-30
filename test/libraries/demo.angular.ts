import '@angular/compiler';
import { type ApplicationRef, Component, computed, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { Combobox, Dialog, DirectionProvider, Select, Tabs } from '../../src/libraries/angular/index.js';
import type { Asked, Start } from './behaviour.js';

const COUNTRIES = ['France', 'Germany', 'Japan'];

let asked: Asked;
const Demo = Component({
  selector: 'test-demo',
  imports: [Combobox, Dialog, DirectionProvider, Select, Tabs],
  template: `<main>
  <button type="button" id="count" (click)="count.set(count() + 1)">{{ count() }}</button>
  @if (!gone()) {
    <ng-container bsDialog>
      <button bsDialogTrigger id="open">Open</button>
      <div *bsDialogOverlay class="overlay"></div>
      <div *bsDialogContent class="fade" id="mine" data-testid="dialog">
        <h2 bsDialogTitle>Hello</h2>
        <p bsDialogDescription>About it</p>
        <input id="first" aria-label="first" />
        <ng-container bsCombobox>
          <input bsComboboxInput id="inner" aria-label="inner" />
          <div *bsComboboxContent><div bsComboboxItem value="x">X</div></div>
        </ng-container>
        <button bsDialogClose id="close">Close</button>
        <button type="button" id="gone" (click)="gone.set(true)">gone</button>
      </div>
    </ng-container>
  }
  <ng-container bsDialog [open]="open()" (openChange)="change($event)">
    <button bsDialogTrigger id="owned-open">Owned</button>
    <div *bsDialogContent data-testid="owned">
      <h2 bsDialogTitle>Owned</h2>
      <button type="button">b</button>
    </div>
  </ng-container>
  <ng-container bsDialog>
    <button bsDialogTrigger id="stopped" (click)="$event.preventDefault()">Stopped</button>
    <div *bsDialogContent data-testid="never"><h2 bsDialogTitle>Never</h2></div>
  </ng-container>
  <div bsTabs defaultValue="a" class="tabs">
    <div bsTabsList aria-label="tabs">
      <button bsTabsTrigger value="a">A</button>
      <button bsTabsTrigger value="b" [disabled]="count() > 0">B</button>
      <button bsTabsTrigger value="c">C</button>
    </div>
    <div *bsTabsContent="'a'">Panel A</div>
    <div *bsTabsContent="'b'">Panel B</div>
    <div *bsTabsContent="'c'">Panel C</div>
  </div>
  <form id="form">
    <ng-container bsSelect name="size" defaultValue="m" (valueChange)="size.set($event)">
      <button bsSelectTrigger id="size" aria-label="Size"><span bsSelectValue placeholder="Pick"></span></button>
      <div *bsSelectContent>
        <div bsSelectItem value="s">Small</div>
        <div bsSelectItem value="m">Medium</div>
        <div bsSelectItem value="l">Large</div>
        <div bsSelectItem value="x" disabled>Extra</div>
      </div>
    </ng-container>
  </form>
  <output id="chosen">{{ size() }}</output>
  <ng-container bsCombobox (inputValueChange)="text.set($event)">
    <input bsComboboxInput id="country" aria-label="Country" />
    <div *bsComboboxContent>
      @for (each of found(); track each) {
        <div bsComboboxItem [value]="each">{{ each }}</div>
      }
    </div>
  </ng-container>
  <ng-container bsCombobox [inputValue]="owned()" (inputValueChange)="$event.includes('!') || owned.set($event)">
    <input bsComboboxInput id="text" aria-label="Text" />
  </ng-container>
  <div bsDirection dir="rtl">
    <ng-container bsDialog>
      <button bsDialogTrigger id="rtl">RTL</button>
      <div *bsDialogContent data-testid="rtl"><h2 bsDialogTitle>R</h2></div>
    </ng-container>
  </div>
</main>`,
})(
  class {
    open = signal(false);
    gone = signal(false);
    count = signal(0);
    text = signal('');
    size = signal('');
    owned = signal('abcd');
    found = computed(() => COUNTRIES.filter((each) => each.toLowerCase().startsWith(this.text().toLowerCase())));
    change(next: boolean) {
      asked.open.push(next);
      if (!asked.refuse) this.open.set(next);
    }
  },
);

export const start: Start = (host, given) => {
  asked = given;
  host.append(document.createElement('test-demo'));
  let app: ApplicationRef | undefined;
  bootstrapApplication(Demo).then(
    (made) => {
      app = made;
    },
    (error) => console.error(error),
  );
  return () => app?.destroy();
};
