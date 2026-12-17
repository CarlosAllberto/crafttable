import React from 'react'
import {
  RiBox3Line,
  RiBracesLine,
  RiBriefcaseLine,
  RiBuildingLine,
  RiCodeSSlashLine,
  RiCpuLine,
  RiDashboard3Line,
  RiDatabase2Line,
  RiFolderLine,
  RiGlobalLine,
  RiPaletteLine,
  RiRobotLine,
  RiRocketLine,
  RiServerLine,
  RiShapesLine,
  RiSparklingLine,
  RiStackLine,
  RiTerminalBoxLine,
  RiToolsLine,
  type RemixiconComponentType
} from '@remixicon/react'
import { displayRepoIcon, type RepoIcon } from '../../../../shared/repository/appearance/repo-icon'
import { cn } from '@/lib/class-names'
import { translate } from '@/i18n/i18n'
import { createLocalizedCatalog } from '@/i18n/localized-catalog'

export const getRepoLucideIconOptions = createLocalizedCatalog(() => [
  {
    name: 'Folder',
    label: translate('auto.components.repo.repo.icon.bed2674f9d', 'Folder'),
    icon: RiFolderLine
  },
  {
    name: 'Code2',
    label: translate('auto.components.repo.repo.icon.65b437c381', 'Code'),
    icon: RiCodeSSlashLine
  },
  {
    name: 'SquareTerminal',
    label: translate('auto.components.repo.repo.icon.3eba7387ab', 'Terminal'),
    icon: RiTerminalBoxLine
  },
  {
    name: 'Bot',
    label: translate('auto.components.repo.repo.icon.07012dc113', 'Agent'),
    icon: RiRobotLine
  },
  {
    name: 'Package',
    label: translate('auto.components.repo.repo.icon.787490e9bd', 'Package'),
    icon: RiBox3Line
  },
  {
    name: 'Database',
    label: translate('auto.components.repo.repo.icon.477b28c948', 'Database'),
    icon: RiDatabase2Line
  },
  {
    name: 'Globe',
    label: translate('auto.components.repo.repo.icon.3c5a593bc8', 'Web'),
    icon: RiGlobalLine
  },
  {
    name: 'Server',
    label: translate('auto.components.repo.repo.icon.d37b4e2641', 'Server'),
    icon: RiServerLine
  },
  {
    name: 'Cpu',
    label: translate('auto.components.repo.repo.icon.b5fac337aa', 'Compute'),
    icon: RiCpuLine
  },
  {
    name: 'Layers',
    label: translate('auto.components.repo.repo.icon.70bef15d40', 'Layers'),
    icon: RiStackLine
  },
  {
    name: 'Braces',
    label: translate('auto.components.repo.repo.icon.31826b712e', 'API'),
    icon: RiBracesLine
  },
  {
    name: 'Rocket',
    label: translate('auto.components.repo.repo.icon.ecf63ec3ef', 'Launch'),
    icon: RiRocketLine
  },
  {
    name: 'Wrench',
    label: translate('auto.components.repo.repo.icon.febfbe0cd5', 'Tools'),
    icon: RiToolsLine
  },
  {
    name: 'Briefcase',
    label: translate('auto.components.repo.repo.icon.4ab9433660', 'Work'),
    icon: RiBriefcaseLine
  },
  {
    name: 'Building2',
    label: translate('auto.components.repo.repo.icon.c4fd14299d', 'Company'),
    icon: RiBuildingLine
  },
  {
    name: 'Palette',
    label: translate('auto.components.repo.repo.icon.d202c659a3', 'Design'),
    icon: RiPaletteLine
  },
  {
    name: 'Gauge',
    label: translate('auto.components.repo.repo.icon.137bdb1856', 'Metrics'),
    icon: RiDashboard3Line
  },
  {
    name: 'Sparkles',
    label: translate('auto.components.repo.repo.icon.b1b8d99fc4', 'AI'),
    icon: RiSparklingLine
  },
  {
    name: 'Shapes',
    label: translate('auto.components.repo.repo.icon.857977b901', 'Shapes'),
    icon: RiShapesLine
  },
  {
    name: 'Box',
    label: translate('auto.components.repo.repo.icon.0ad395d475', 'Box'),
    icon: RiBox3Line
  }
])

export function getRepoLucideIcon(name: string | null | undefined): RemixiconComponentType {
  return getRepoLucideIconOptions().find((option) => option.name === name)?.icon ?? RiFolderLine
}

export function RepoIconGlyph({
  repoIcon,
  className,
  iconClassName,
  color
}: {
  repoIcon: RepoIcon | null | undefined
  className?: string
  iconClassName?: string
  color?: string
}): React.JSX.Element {
  const shown = displayRepoIcon(repoIcon)
  const imageSrc = shown.type === 'image' ? shown.src : null
  // Track failed URLs without hiding later replacement icons.
  const [failedImageSrc, setFailedImageSrc] = React.useState<string | null>(null)

  if (imageSrc !== null && failedImageSrc !== imageSrc) {
    return (
      <span className={cn('inline-flex items-center justify-center overflow-hidden', className)}>
        <img
          src={imageSrc}
          alt=""
          // Keep in step with MobileRepoIcon's radii.mark.
          className={cn('size-full rounded-[4px] object-contain', iconClassName)}
          draggable={false}
          onError={() => setFailedImageSrc(imageSrc)}
        />
      </span>
    )
  }

  const Icon = getRepoLucideIcon(shown.type === 'lucide' ? shown.name : 'Folder')
  return (
    <span className={cn('inline-flex items-center justify-center', className)}>
      {React.createElement(Icon, {
        className: iconClassName,
        style: color ? { color } : undefined
      })}
    </span>
  )
}
