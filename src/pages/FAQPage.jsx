const faqItems = [
  {
    question: "What does Tribunal Scraper do?",
    answer:
      "Tribunal Scraper turns published tribunal PDF decisions into searchable records so you can quickly find similar cases, check outcomes, and spot repeat patterns.",
  },
  {
    question: "How fresh is the data?",
    answer:
      "The dataset is updated in batch runs. We will add clearer update timestamps and ingest status indicators in a future pass.",
  },
  {
    question: "Can I search by landlord or address?",
    answer:
      "Yes. Use the search page to query case text and filter by location, rules, dates, and case type. Landlord and respondent names appear within records when available.",
  },
  {
    question: "What are repeat occurrences?",
    answer:
      "Repeat occurrences flag when a party appears in multiple cases in the current dataset. It is intended as a quick signal, not a legal conclusion.",
  },
  {
    question: "Who is this for?",
    answer:
      "This tool is for tenant organisers and casework teams who need fast access to precedent and case histories while preparing support and strategy.",
  },
];

const FAQPage = () => {
  return (
    <div className="container" style={{ padding: "2rem 1rem 4rem" }}>
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "2.25rem", marginBottom: "0.5rem", color: "var(--ta-green-dark)" }}>
          Frequently Asked Questions
        </h1>
        <p style={{ color: "var(--muted-text)", fontSize: "1.05rem" }}>
          Placeholder content for now. We will replace this with final copy and guidance.
        </p>
      </div>

      <div style={{ display: "grid", gap: "12px" }}>
        {faqItems.map((item) => (
          <section key={item.question} className="card card-padding">
            <h2 style={{ fontSize: "1.35rem", marginBottom: "0.55rem", color: "var(--text-ink)" }}>
              {item.question}
            </h2>
            <p style={{ color: "var(--muted-text)", lineHeight: 1.65 }}>{item.answer}</p>
          </section>
        ))}
      </div>
    </div>
  );
};

export default FAQPage;
