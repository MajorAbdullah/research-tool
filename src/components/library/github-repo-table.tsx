import { formatCompactNumber, formatDate } from '@/components/library/format'
import type { GithubKindFields } from '@/components/library/types'

export interface GithubRepoTableProps {
  fields: GithubKindFields
}

/**
 * Deliverable #7 — "what it does, language, stars, last commit, licence" — rendered as a real
 * `<table>` (key/value rows, not a multi-column spreadsheet) so it never risks the horizontal
 * scroll the phase's hard mobile requirement forbids: two columns, values wrap naturally at
 * 390 px. `primary_use_case` (also present on `kind_fields`, docs/API.md §2) is included as a
 * bonus sixth row since the live API always returns it alongside `what_it_does` and dropping data
 * the model already produced would be wasteful.
 */
const ROW_HEADER_CLASS =
  'w-32 py-3 pr-4 text-left align-top text-xs font-medium text-muted-foreground sm:w-40'
const VALUE_CLASS = 'py-3 text-foreground'
const NUMERIC_VALUE_CLASS = 'py-3 text-right font-mono text-xs text-foreground tabular-nums'

export function GithubRepoTable({ fields }: GithubRepoTableProps) {
  return (
    <table className="w-full border-collapse border-y border-rule text-sm">
      <caption className="sr-only">Repository details</caption>
      <tbody className="divide-y divide-border">
        {fields.what_it_does && (
          <tr>
            <th scope="row" className={ROW_HEADER_CLASS}>
              What it does
            </th>
            <td className={VALUE_CLASS}>{fields.what_it_does}</td>
          </tr>
        )}
        <tr>
          <th scope="row" className={ROW_HEADER_CLASS}>
            Language
          </th>
          <td className={VALUE_CLASS}>{fields.language ?? '—'}</td>
        </tr>
        <tr>
          <th scope="row" className={ROW_HEADER_CLASS}>
            Stars
          </th>
          <td className={NUMERIC_VALUE_CLASS}>{formatCompactNumber(fields.stars)}</td>
        </tr>
        <tr>
          <th scope="row" className={ROW_HEADER_CLASS}>
            Last commit
          </th>
          <td className={NUMERIC_VALUE_CLASS}>
            {fields.last_commit ? formatDate(fields.last_commit) : '—'}
          </td>
        </tr>
        <tr>
          <th scope="row" className={ROW_HEADER_CLASS}>
            License
          </th>
          <td className={VALUE_CLASS}>{fields.license ?? '—'}</td>
        </tr>
        {fields.primary_use_case && (
          <tr>
            <th scope="row" className={ROW_HEADER_CLASS}>
              Primary use case
            </th>
            <td className={VALUE_CLASS}>{fields.primary_use_case}</td>
          </tr>
        )}
      </tbody>
    </table>
  )
}
