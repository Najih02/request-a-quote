import { CATEGORIES, type Category, type QuoteRequest } from "@quotes/shared";

const money = new Intl.NumberFormat("en-AE", { trailingZeroDisplay: "stripIfInteger", minimumFractionDigits: 2 });
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

const quotes = (n: number) => (n === 0 ? "No quotes yet" : n === 1 ? "1 quote" : `${money.format(n)} quotes`);

type Props = {
  category: Category | null;
  onCategory: (category: Category | null) => void;
  requests: QuoteRequest[] | null;
  error: string | null;
  onRetry: () => void;
  newest: number | null;
};

export function RequestList({ category, onCategory, requests, error, onRetry, newest }: Props) {
  return (
    <section aria-labelledby="list-title">
      <h2 id="list-title">Open requests</h2>

      <div className="filters" role="group" aria-label="Filter by category">
        {[null, ...CATEGORIES].map((option) => (
          <button
            key={option ?? "all"}
            type="button"
            aria-pressed={option === category}
            onClick={() => onCategory(option)}
          >
            {option ?? "All"}
          </button>
        ))}
      </div>

      {error ? (
        <div className="notice" role="alert">
          <p>{error}</p>
          <button type="button" onClick={onRetry}>
            Try again
          </button>
        </div>
      ) : requests === null ? (
        <p className="notice" role="status">
          Loading requests
        </p>
      ) : requests.length === 0 ? (
        <p className="notice" role="status">
          {category
            ? `No ${category.toLowerCase()} requests yet.`
            : "No requests yet. Add the first one with the form."}
        </p>
      ) : (
        <ul className="requests">
          {requests.map((r) => (
            <li key={r.id} className={r.id === newest ? "new" : undefined}>
              <div className="what">
                <h3>{r.title}</h3>
                <p>
                  {r.category} in {r.city}, <time dateTime={r.createdAt}>{day.format(new Date(r.createdAt))}</time>
                </p>
              </div>
              <p className="count" data-none={r.quoteCount === 0}>
                {quotes(r.quoteCount)}
              </p>
              <p className="budget">
                <span>AED</span> {money.format(r.budget)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
