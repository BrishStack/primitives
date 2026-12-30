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
