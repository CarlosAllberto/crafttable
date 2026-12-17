export type AgentDefinition = {
  name: string
  description: string
  path: string
  content: string
  /** Project name; null for the user's own `~/.claude/agents`. */
  project: string | null
}

/** A `.claude/agents` folder agents can be written to. */
export type AgentFolder = {
  path: string
  project: string | null
}

export type AgentDefinitionList = {
  agents: AgentDefinition[]
  folders: AgentFolder[]
}
