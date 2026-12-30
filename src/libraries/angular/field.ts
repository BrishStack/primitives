// Written by `npm run angular`, from `src/components/field`.
import { Directive, input } from '@angular/core';
import { fieldParts } from '../../components/field/describe.js';
import { type Flag, Leaving, type Option, Piece, provides, toBoolean } from './make.js';

@Directive({
  selector: '[bsField]',
  providers: provides(() => FieldRoot, 'Field'),
})
export class FieldRoot extends Piece {
  protected readonly $of = [fieldParts, 'Root'] as const;
  /** The value failed your check: the error shows and the control says so. */
  readonly invalid = input<Option<typeof fieldParts, 'Root', 'invalid'>, Flag<typeof fieldParts, 'Root', 'invalid'>>(
    undefined,
    { transform: toBoolean },
  );
  readonly disabled = input<Option<typeof fieldParts, 'Root', 'disabled'>, Flag<typeof fieldParts, 'Root', 'disabled'>>(
    undefined,
    { transform: toBoolean },
  );
  readonly required = input<Option<typeof fieldParts, 'Root', 'required'>, Flag<typeof fieldParts, 'Root', 'required'>>(
    undefined,
    { transform: toBoolean },
  );
  /** The id of the control, when you need to know it. The label follows. */
  readonly controlId = input<Option<typeof fieldParts, 'Root', 'controlId'>>();
}

@Directive({
  selector: '[bsFieldLabel]',
})
export class FieldLabel extends Piece {
  protected readonly $of = [fieldParts, 'Label'] as const;
}

/** The input, or whatever `as` names: it gets the id, description, and invalid, required and disabled states. */
@Directive({
  selector: '[bsFieldControl]',
})
export class FieldControl extends Piece {
  protected readonly $of = [fieldParts, 'Control'] as const;
}

@Directive({
  selector: '[bsFieldDescription]',
})
export class FieldDescription extends Piece {
  protected readonly $of = [fieldParts, 'Description'] as const;
}

/** Shown only while the field is invalid. */
@Directive({
  selector: '[bsFieldError]',
})
export class FieldError extends Leaving {
  protected readonly $of = [fieldParts, 'Error'] as const;
}

/** A labelled control with its description and error. It wires them up; it does not validate. */
export const Field = [FieldRoot, FieldLabel, FieldControl, FieldDescription, FieldError] as const;
