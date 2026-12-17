export type PlayCommandSettings = {
  /** Play button command typed by the user, by repo id (folder workspaces: workspace key). */
  playCommands?: Record<string, string>
  /** Freeze the Play dev server's processes (SIGSTOP) while an agent works in its workspace; macOS/Linux, local only. */
  pauseProjectWhileAgentEdits?: boolean
}
