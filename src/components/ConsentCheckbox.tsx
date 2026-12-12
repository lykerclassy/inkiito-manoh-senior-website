interface ConsentCheckboxProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  purposeText: string;
  error?: string;
  variant?: 'light' | 'dark';
  onOpenPrivacy: () => void;
  onOpenCookies: () => void;
}

export function ConsentCheckbox({
  id,
  checked,
  onChange,
  purposeText,
  error,
  variant = 'light',
  onOpenPrivacy,
  onOpenCookies,
}: ConsentCheckboxProps) {
  const isDark = variant === 'dark';

  return (
    <div>
      <div
        className={`rounded-md border p-3.5 transition-colors ${
          isDark
            ? error
              ? 'border-rose-300/70 bg-[#0E233F]/90'
              : 'border-white/20 bg-[#0E233F]/60'
            : error
            ? 'border-[#7D1D25] bg-[#FDF5F5]'
            : 'border-[#E4DFD5] bg-[#FAF8F5]'
        }`}
      >
        <label htmlFor={id} className="flex cursor-pointer items-start gap-3">
          <input
            id={id}
            type="checkbox"
            required
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            className={`mt-0.5 h-4 w-4 shrink-0 rounded ${
              isDark ? 'accent-[#E5C17B]' : 'accent-[#7D1D25]'
            }`}
          />
          <span
            className={`text-xs leading-relaxed ${
              isDark ? 'text-slate-200' : 'text-[#374151]'
            }`}
          >
            I have read and accept the{' '}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onOpenPrivacy();
              }}
              className={`font-semibold underline underline-offset-4 ${
                isDark
                  ? 'text-[#E5C17B] hover:text-white'
                  : 'text-[#7D1D25] hover:text-[#5F1319]'
              }`}
            >
              Privacy Policy
            </button>{' '}
            and{' '}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onOpenCookies();
              }}
              className={`font-semibold underline underline-offset-4 ${
                isDark
                  ? 'text-[#E5C17B] hover:text-white'
                  : 'text-[#7D1D25] hover:text-[#5F1319]'
              }`}
            >
              Cookie Notice
            </button>
            , and I consent to {purposeText}{' '}
            <span className={isDark ? 'text-[#E5C17B]' : 'text-[#7D1D25]'}>*</span>
          </span>
        </label>
      </div>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className={`mt-1.5 text-xs font-medium ${
            isDark ? 'text-rose-200' : 'text-[#7D1D25]'
          }`}
        >
          {error}
        </p>
      )}
    </div>
  );
}
