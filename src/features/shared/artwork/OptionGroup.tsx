/** A labelled set of mutually exclusive choice buttons. */
export function OptionGroup<V extends string>({
  legend,
  value,
  options,
  onChange,
}: {
  legend: string;
  value: V;
  options: readonly { value: V; label: string; swatch?: string }[];
  onChange: (value: V) => void;
}) {
  return (
    <fieldset className="min-w-0 max-w-full">
      <legend className="mb-2 font-sans text-sm font-semibold text-brown-900">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-md border px-3 text-sm font-semibold transition-colors ${
              value === option.value
                ? "border-burgundy-600 bg-gold-100 text-burgundy-700"
                : "border-brown-300 bg-cream-50 text-brown-900 hover:bg-cream-200"
            }`}
          >
            {option.swatch && (
              <span
                aria-hidden="true"
                className="h-4 w-4 rounded-full border border-brown-300"
                style={{ backgroundColor: option.swatch }}
              />
            )}
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
