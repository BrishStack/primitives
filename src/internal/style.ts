/** A `style` prop as CSS text, so a part can put its own declarations in front of yours. */
export function styleText(style: unknown): string {
  if (typeof style !== 'object' || style === null) return typeof style === 'string' ? style : '';
  return Object.entries(style)
    .filter(([, value]) => value !== undefined && value !== null && value !== false)
    .map(
      ([key, value]) => `${key.startsWith('--') ? key : key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}:${value};`,
    )
    .join('');
}
