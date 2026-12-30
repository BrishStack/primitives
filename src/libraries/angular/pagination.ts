// Written by `npm run angular`, from `src/components/pagination`.
import { Directive, input, output } from '@angular/core';
import { paginationParts } from '../../components/pagination/describe.js';
import { type Digits, Leaving, type Option, Piece, type Told, provides, toNumber } from './make.js';

@Directive({
  selector: '[bsPagination]',
  providers: provides(() => PaginationRoot, 'Pagination'),
})
export class PaginationRoot extends Piece {
  protected readonly $of = [paginationParts, 'Root'] as const;
  readonly defaultPage = input<
    Option<typeof paginationParts, 'Root', 'defaultPage'>,
    Digits<typeof paginationParts, 'Root', 'defaultPage'>
  >(undefined, { transform: toNumber });
  readonly pageChange = output<Told<typeof paginationParts, 'Root', 'onPageChange'>>();
  /** Pages shown each side of the current one. Default 1. */
  readonly siblings = input<
    Option<typeof paginationParts, 'Root', 'siblings'>,
    Digits<typeof paginationParts, 'Root', 'siblings'>
  >(undefined, { transform: toNumber });
  /** How many pages. */
  readonly count = input.required<
    Option<typeof paginationParts, 'Root', 'count'>,
    Digits<typeof paginationParts, 'Root', 'count'>
  >({ transform: toNumber });
  readonly page = input<Option<typeof paginationParts, 'Root', 'page'>, Digits<typeof paginationParts, 'Root', 'page'>>(
    undefined,
    { transform: toNumber },
  );
}

/** The page numbers to show: `children(page)` for each, and a hidden ellipsis for gaps. */
@Directive({
  selector: '[bsPaginationItems]',
})
export class PaginationItems extends Leaving {
  protected readonly $of = [paginationParts, 'Items'] as const;
}

@Directive({
  selector: '[bsPaginationItem]',
})
export class PaginationItem extends Piece {
  protected readonly $of = [paginationParts, 'Item'] as const;
  readonly page = input.required<
    Option<typeof paginationParts, 'Item', 'page'>,
    Digits<typeof paginationParts, 'Item', 'page'>
  >({ transform: toNumber });
}

@Directive({
  selector: '[bsPaginationPrevious]',
})
export class PaginationPrevious extends Piece {
  protected readonly $of = [paginationParts, 'Previous'] as const;
}

@Directive({
  selector: '[bsPaginationNext]',
})
export class PaginationNext extends Piece {
  protected readonly $of = [paginationParts, 'Next'] as const;
}

/** Page numbers with previous and next. Name `Root` with `aria-label`. */
export const Pagination = [
  PaginationRoot,
  PaginationItems,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
] as const;
