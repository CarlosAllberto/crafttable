import type { ProjectGroup } from './project-group-types'

// Reserved name: chat-mode conversations live in this group and stay out of the Code list.
export const CHATS_GROUP_NAME = 'Orca Chats'

export function isChatsGroup(group: Pick<ProjectGroup, 'name'>): boolean {
  return group.name === CHATS_GROUP_NAME
}
