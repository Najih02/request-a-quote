"use client";

import { useEffect, useState } from "react";
import type { Category, QuoteRequest } from "@quotes/shared";
import { listRequests } from "./api";
import { RequestForm } from "./request-form";
import { RequestList } from "./request-list";

export default function Page() {
  const [category, setCategory] = useState<Category | null>(null);
  const [requests, setRequests] = useState<QuoteRequest[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [newest, setNewest] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    listRequests(category, controller.signal).then(
      (rows) => {
        setRequests(rows);
        setError(null);
      },
      (e: Error) => {
        if (!controller.signal.aborted) setError(e.message);
      },
    );
    return () => controller.abort();
  }, [category, reload]);

  function onAdded(added: QuoteRequest) {
    setNewest(added.id);
    // Never hide the request that was just added behind a filter.
    setCategory((current) => (current === added.category ? current : null));
    setReload((n) => n + 1);
  }

  return (
    <div className="shell">
      <header className="panel">
        <div className="panel-inner">
          <h1>Request a quote</h1>
          <RequestForm onAdded={onAdded} />
        </div>
      </header>
      <main>
        <RequestList
          category={category}
          onCategory={setCategory}
          requests={requests}
          error={error}
          onRetry={() => setReload((n) => n + 1)}
          newest={newest}
        />
      </main>
    </div>
  );
}
