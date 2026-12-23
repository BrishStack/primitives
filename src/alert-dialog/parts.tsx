import { onMount, type Renderable, splitProps, useContext } from '@brishstack/js';
import { Dialog, DialogContext, type DialogRootProps, rootOptions } from '../dialog/parts.js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { type AlertDialogApi, createAlertDialog } from './create-alert-dialog.js';

export type AlertDialogRootProps = Omit<DialogRootProps, 'modal' | 'closeOnOutsidePress'>;

function useAlertDialog(): AlertDialogApi {
  const dialog = useContext(DialogContext) as Partial<AlertDialogApi> | undefined;
  if (!dialog?.getCancelProps) {
    throw new Error('@brishstack/primitives: an AlertDialog part must be used inside <AlertDialog.Root>.');
  }
  return dialog as AlertDialogApi;
}

function Root(props: AlertDialogRootProps): Renderable {
  const dialog = createAlertDialog(rootOptions(props));
  return <DialogContext.Provider value={dialog}>{props.children}</DialogContext.Provider>;
}

/** The safe way out. Focus starts here. */
function Cancel(props: PartProps<'button'>): Renderable {
  const dialog = useAlertDialog();
  const [own, rest] = splitProps(props, ['onClick', 'ref']);
  const base = dialog.getCancelProps();
  onMount(() => dialog.registerCancel());
  return (
    <Polymorphic
      tag="button"
      type={props.as === undefined || props.as === 'button' ? 'button' : undefined}
      {...rest}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, base.onClick)}
      ref={mergeRefs(own.ref as never, base.ref)}
    />
  );
}

/** Does the thing, then closes. Call `preventDefault()` in `onClick` to keep the dialog open. */
function Action(props: PartProps<'button'>): Renderable {
  const dialog = useAlertDialog();
  const [own, rest] = splitProps(props, ['onClick']);
  const base = dialog.getActionProps();
  return (
    <Polymorphic
      tag="button"
      type={props.as === undefined || props.as === 'button' ? 'button' : undefined}
      {...rest}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, base.onClick)}
    />
  );
}

/** The parts of an alert dialog. There is no `Close`: the user picks `Cancel` or `Action`. */
export const AlertDialog = {
  Root,
  Trigger: Dialog.Trigger,
  Overlay: Dialog.Overlay,
  Content: Dialog.Content,
  Title: Dialog.Title,
  Description: Dialog.Description,
  Cancel,
  Action,
};
