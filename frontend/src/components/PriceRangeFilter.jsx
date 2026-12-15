import { useState } from "react";
import { validatePriceRange } from "../utils/catalogFilters.js";
import Button from "./ui/Button.jsx";
import Input from "./ui/Input.jsx";

export default function PriceRangeFilter({ min, max, onApply }) {
  const [draft, setDraft] = useState(null);
  if (draft && (draft.appliedMin !== min || draft.appliedMax !== max)) {
    setDraft(null);
  }
  const values = draft ?? { min, max };
  const { minPrice, maxPrice, minError, maxError, valid } = validatePriceRange(
    values.min,
    values.max,
  );

  function changePrice(name, value) {
    setDraft({ ...values, [name]: value, appliedMin: min, appliedMax: max });
  }

  return (
    <form
      aria-label="Lọc theo khoảng giá"
      className="grid min-w-0 grid-cols-2 items-start gap-3 sm:col-span-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:col-span-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!valid) {
          event.currentTarget.elements
            .namedItem(minError ? "min_price" : "max_price")
            ?.focus();
          return;
        }

        const nextMin = minPrice === undefined ? "" : String(minPrice);
        const nextMax = maxPrice === undefined ? "" : String(maxPrice);
        if (nextMin !== min || nextMax !== max) onApply(nextMin, nextMax);
      }}
    >
      <Input
        label="Giá từ (₫)"
        name="min_price"
        inputMode="decimal"
        placeholder="Không giới hạn"
        value={values.min}
        error={minError}
        onChange={(event) => changePrice("min", event.target.value)}
      />
      <Input
        label="Giá đến (₫)"
        name="max_price"
        inputMode="decimal"
        placeholder="Không giới hạn"
        value={values.max}
        error={maxError}
        onChange={(event) => changePrice("max", event.target.value)}
      />
      <Button type="submit" className="col-span-2 sm:col-span-1 sm:mt-7">
        Áp dụng giá
      </Button>
    </form>
  );
}
