import type { Repo } from '../../../../../../shared/repository/repo-types'
import { Label } from '../../../ui/label'
import { RepoMarkTile, useRepoMarkAppearance } from '../../../repo/RepoMark'
import { useTranslate } from '@/i18n/use-translate'

export function RepositoryIconPicker({ repo }: { repo: Repo }): React.JSX.Element {
  const t = useTranslate()
  const appearance = useRepoMarkAppearance(repo)
  const detected = appearance.icon.type === 'image'
  return (
    <div className="flex items-center gap-3">
      <RepoMarkTile appearance={appearance} />
      <div className="min-w-0 flex-1">
        <Label className="text-sm font-semibold">
          {t('auto.components.settings.RepositoryIconPicker.43bf3709dd', 'Project icon')}
        </Label>
        <div className="mt-1 truncate text-xs text-muted-foreground">
          {detected
            ? t('auto.components.settings.RepositoryIconPicker.faviconDetected', 'Favicon detected')
            : t('auto.components.settings.RepositoryIconPicker.noFavicon', 'No favicon found')}
        </div>
      </div>
    </div>
  )
}
