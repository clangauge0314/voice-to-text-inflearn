export function shouldSelectOnClick(
  event: { ctrlKey: boolean; metaKey: boolean; pointerType?: string },
  isCoarsePointer: boolean,
): boolean {
  if (isCoarsePointer) return true
  if (event.pointerType === 'touch') return true
  return event.ctrlKey || event.metaKey
}

export function shouldSelectOnPointerDown(
  event: { ctrlKey: boolean; metaKey: boolean; pointerType: string },
  isCoarsePointer: boolean,
): boolean {
  if (isCoarsePointer) return true
  if (event.pointerType === 'touch') return true
  return event.ctrlKey || event.metaKey
}
