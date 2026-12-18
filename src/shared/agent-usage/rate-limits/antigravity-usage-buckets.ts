import type { ProviderRateLimits, RateLimitBucket, RateLimitWindow } from './rate-limit-types'

const GEMINI_BUCKET_ID_RE = /^gemini(?:-|$)/i
const GEMINI_GROUP_NAME_RE = /^gemini\b/i
const SESSION_WINDOW_MINUTES = 300
const WEEKLY_WINDOW_MINUTES = 10_080

function isAntigravityPrimaryBucket(bucket: Pick<RateLimitBucket, 'id' | 'group'>): boolean {
  return bucket.id
    ? GEMINI_BUCKET_ID_RE.test(bucket.id)
    : GEMINI_GROUP_NAME_RE.test(bucket.group ?? '')
}

function mostConstrainedBucketWindow(
  buckets: readonly RateLimitBucket[],
  windowMinutes: number
): RateLimitWindow | null {
  let worst: RateLimitBucket | null = null
  for (const bucket of buckets) {
    if (bucket.windowMinutes !== windowMinutes) {
      continue
    }
    if (!worst || bucket.usedPercent > worst.usedPercent) {
      worst = bucket
    }
  }
  if (!worst) {
    return null
  }
  return {
    usedPercent: worst.usedPercent,
    windowMinutes: worst.windowMinutes,
    resetsAt: worst.resetsAt,
    resetDescription: worst.resetDescription
  }
}

/** True when both a Gemini primary pool and at least one third-party pool (e.g. Claude/GPT) exist. */
export function hasAntigravitySecondaryBuckets(
  buckets: readonly RateLimitBucket[] | undefined
): boolean {
  if (!buckets?.length) {
    return false
  }
  let hasPrimary = false
  let hasSecondary = false
  for (const bucket of buckets) {
    if (isAntigravityPrimaryBucket(bucket)) {
      hasPrimary = true
    } else {
      hasSecondary = true
    }
    if (hasPrimary && hasSecondary) {
      return true
    }
  }
  return false
}

/** True for third-party Antigravity pools (e.g. Claude/GPT) when a Gemini pool is also present. */
export function isAntigravitySecondaryBucket(
  buckets: readonly RateLimitBucket[] | undefined,
  window: RateLimitWindow
): boolean {
  if (!buckets?.length) {
    return false
  }
  let hasPrimary = false
  let matchesSecondary = false
  for (const bucket of buckets) {
    if (isAntigravityPrimaryBucket(bucket)) {
      hasPrimary = true
    } else if (bucket === window) {
      matchesSecondary = true
    }
  }
  return hasPrimary && matchesSecondary
}

/** Primary (Gemini) buckets for rollups when present; otherwise all buckets (e.g. single-pool accounts). */
export function selectAntigravitySummaryBuckets<T extends RateLimitBucket>(
  buckets: readonly T[]
): readonly T[] {
  const primary = buckets.filter(isAntigravityPrimaryBucket)
  return primary.length > 0 ? primary : buckets
}

/** Filters Antigravity rate limits to Gemini primary pools when hidden; leaves non-Gemini-only accounts intact. */
export function filterVisibleAntigravityRateLimits(
  limits: ProviderRateLimits,
  hideSecondary: boolean
): ProviderRateLimits {
  if (!hideSecondary || limits.provider !== 'antigravity' || !limits.buckets?.length) {
    return limits
  }
  const primary = limits.buckets.filter(isAntigravityPrimaryBucket)
  if (primary.length === 0 || primary.length === limits.buckets.length) {
    return limits
  }
  return {
    ...limits,
    buckets: primary,
    // Re-derive rollups from Gemini buckets so a stale mixed rollup cannot leak back as a weekly/session row.
    session: mostConstrainedBucketWindow(primary, SESSION_WINDOW_MINUTES),
    weekly: mostConstrainedBucketWindow(primary, WEEKLY_WINDOW_MINUTES)
  }
}
