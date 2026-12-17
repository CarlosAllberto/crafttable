import { ipcRenderer } from 'electron'
import type { AgentDefinitionList } from '../../shared/agent-definitions/agent-definition'

export const agentDefinitionsApi = {
  list: (): Promise<AgentDefinitionList> => ipcRenderer.invoke('agentDefinitions:list'),
  save: (input: { path: string; content: string; create: boolean }): Promise<void> =>
    ipcRenderer.invoke('agentDefinitions:save', input),
  delete: (path: string): Promise<void> => ipcRenderer.invoke('agentDefinitions:delete', path)
}
