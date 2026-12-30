// Written by `npm run angular`, from `src/components/avatar`.
import { Directive } from '@angular/core';
import { avatarParts } from '../../components/avatar/describe.js';
import { Leaving, Piece, provides } from './make.js';

@Directive({
  selector: '[bsAvatar]',
  providers: provides(() => AvatarRoot, 'Avatar'),
})
export class AvatarRoot extends Piece {
  protected readonly $of = [avatarParts, 'Root'] as const;
}

/** Shown once it has loaded. Give it `alt`. */
@Directive({
  selector: '[bsAvatarImage]',
})
export class AvatarImage extends Piece {
  protected readonly $of = [avatarParts, 'Image'] as const;
}

/** Shown while the image loads, and if it fails. */
@Directive({
  selector: '[bsAvatarFallback]',
})
export class AvatarFallback extends Leaving {
  protected readonly $of = [avatarParts, 'Fallback'] as const;
}

/** A picture of a person or thing, with a stand-in. */
export const Avatar = [AvatarRoot, AvatarImage, AvatarFallback] as const;
