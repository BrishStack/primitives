// Written by `npm run angular`, from `src/components/toast`.
import { Component, Directive, input } from '@angular/core';
import { toastParts } from '../../components/toast/describe.js';
import { Filled, INSIDE, type Option, PARTS_OF_INNER, Piece, Repeated, provides } from './make.js';

/** Where toasts show: a named region whose list is announced politely. Render one, early. */
@Component({
  selector: '[bsToastViewport]',
  template: INSIDE,
  imports: [PARTS_OF_INNER],
  providers: provides(() => ToastViewport, 'Toast'),
})
export class ToastViewport extends Repeated {
  protected readonly $of = [toastParts, 'Viewport'] as const;
  /** What `createToaster` gave. */
  readonly toaster = input.required<Option<typeof toastParts, 'Viewport', 'toaster'>>();
  /** The name of the region. */
  readonly label = input.required<Option<typeof toastParts, 'Viewport', 'label'>>();
}

@Component({
  selector: '[bsToast]',
  template: INSIDE,
  imports: [PARTS_OF_INNER],
  providers: provides(() => ToastRoot, 'Toast'),
})
export class ToastRoot extends Filled {
  protected readonly $of = [toastParts, 'Root'] as const;
  readonly toast = input.required<Option<typeof toastParts, 'Root', 'toast'>>();
}

@Directive({
  selector: '[bsToastTitle]',
})
export class ToastTitle extends Piece {
  protected readonly $of = [toastParts, 'Title'] as const;
}

@Directive({
  selector: '[bsToastDescription]',
})
export class ToastDescription extends Piece {
  protected readonly $of = [toastParts, 'Description'] as const;
}

@Directive({
  selector: '[bsToastClose]',
})
export class ToastClose extends Piece {
  protected readonly $of = [toastParts, 'Close'] as const;
}

/** Short messages that leave on their own. */
export const Toast = [ToastViewport, ToastRoot, ToastTitle, ToastDescription, ToastClose] as const;
