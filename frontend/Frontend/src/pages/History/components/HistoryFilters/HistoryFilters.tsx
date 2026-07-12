import styles from './HistoryFilters.module.css';
import type { HistoryFilter } from '@/types/history';
import type { Verdict, MediaType } from '@/types/analysis';

interface HistoryFiltersProps {
  filter: HistoryFilter;
  onChange: (patch: Partial<HistoryFilter>) => void;
  onClear: () => void;
  total: number;
}

const VERDICTS: { value: Verdict | ''; label: string }[] = [
  { value: '',              label: 'All verdicts'  },
  { value: 'authentic',    label: 'Authentic'      },
  { value: 'manipulated',  label: 'Manipulated'    },
  { value: 'inconclusive', label: 'Inconclusive'   },
];

const MEDIA_TYPES: { value: MediaType | ''; label: string }[] = [
  { value: '',      label: 'All media'  },
  { value: 'image', label: 'Images'     },
  { value: 'video', label: 'Videos'     },
];

const SORT_OPTIONS: { value: HistoryFilter['sort_by']; label: string }[] = [
  { value: 'created_at',  label: 'Date'       },
  { value: 'confidence',  label: 'Confidence' },
  { value: 'file_name',   label: 'File name'  },
];

export function HistoryFilters({
  filter,
  onChange,
  onClear,
  total,
}: HistoryFiltersProps) {
  const hasActiveFilters =
    filter.verdict || filter.media_type || filter.from_date || filter.to_date;

  return (
    <div className={styles.wrapper}>
      <div className={styles.left}>
        {/* Search */}
        <div className={styles.searchWrap}>
          <svg
            className={styles.searchIcon}
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
          >
            <circle
              cx="6"
              cy="6"
              r="4.5"
              stroke="currentColor"
              strokeWidth="1.3"
            />
            <path
              d="M9.5 9.5l3 3"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </svg>
          <input
            type="search"
            placeholder="Search files…"
            className={styles.searchInput}
            onChange={(e) =>
              onChange({ page: 1 })
            }
            aria-label="Search history"
          />
        </div>

        {/* Verdict filter */}
        <select
          className={styles.select}
          value={filter.verdict ?? ''}
          onChange={(e) =>
            onChange({
              verdict: (e.target.value as Verdict) || undefined,
              page: 1,
            })
          }
          aria-label="Filter by verdict"
        >
          {VERDICTS.map((v) => (
            <option key={v.value} value={v.value}>
              {v.label}
            </option>
          ))}
        </select>

        {/* Media type filter */}
        <select
          className={styles.select}
          value={filter.media_type ?? ''}
          onChange={(e) =>
            onChange({
              media_type: (e.target.value as MediaType) || undefined,
              page: 1,
            })
          }
          aria-label="Filter by media type"
        >
          {MEDIA_TYPES.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>

        {/* Date range */}
        <input
          type="date"
          className={styles.datePicker}
          value={filter.from_date ?? ''}
          onChange={(e) =>
            onChange({ from_date: e.target.value || undefined, page: 1 })
          }
          aria-label="From date"
        />
        <input
          type="date"
          className={styles.datePicker}
          value={filter.to_date ?? ''}
          onChange={(e) =>
            onChange({ to_date: e.target.value || undefined, page: 1 })
          }
          aria-label="To date"
        />

        {hasActiveFilters && (
          <button className={styles.clearBtn} onClick={onClear}>
            Clear filters
          </button>
        )}
      </div>

      <div className={styles.right}>
        <span className={styles.count}>{total} result{total !== 1 ? 's' : ''}</span>

        {/* Sort */}
        <select
          className={styles.select}
          value={filter.sort_by ?? 'created_at'}
          onChange={(e) =>
            onChange({
              sort_by: e.target.value as HistoryFilter['sort_by'],
              page: 1,
            })
          }
          aria-label="Sort by"
        >
          {SORT_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>
              Sort: {s.label}
            </option>
          ))}
        </select>

        {/* Sort direction */}
        <button
          className={styles.sortDirBtn}
          onClick={() =>
            onChange({
              sort_order: filter.sort_order === 'asc' ? 'desc' : 'asc',
            })
          }
          aria-label={`Sort ${filter.sort_order === 'asc' ? 'descending' : 'ascending'}`}
          title={`Sort ${filter.sort_order === 'asc' ? 'descending' : 'ascending'}`}
        >
          {filter.sort_order === 'asc' ? (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path
                d="M7 2v10M3 8l4 4 4-4"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path
                d="M7 12V2M3 6l4-4 4 4"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}