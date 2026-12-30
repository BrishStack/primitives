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
