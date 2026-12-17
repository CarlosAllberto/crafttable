/** The title row only earns its space in splits and chat view; a lone terminal's tab already names and closes it. */
export function showsPaneHeaders(args: {
  showSplitButton?: boolean
  paneCount: number
  isChatView: boolean
}): boolean {
  return args.showSplitButton !== false && (args.paneCount > 1 || args.isChatView)
}
