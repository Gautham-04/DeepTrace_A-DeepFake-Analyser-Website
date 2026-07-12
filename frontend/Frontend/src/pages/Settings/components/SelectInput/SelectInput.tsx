import styles from './SelectInput.module.css';

interface Option {
  value: string;
  label: string;
}

interface SelectInputProps {
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  id?: string;
  disabled?: boolean;
}

export function SelectInput({ value, options, onChange, id, disabled }: SelectInputProps) {
  return (
    <div className={styles.wrapper}>
      <select
        id={id}
        value={value}
        disabled={disabled}
        className={`${styles.select} ${disabled ? styles.disabled : ''}`}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <span className={styles.chevron} aria-hidden="true">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path
            d="M2 4l4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </div>
  );
}