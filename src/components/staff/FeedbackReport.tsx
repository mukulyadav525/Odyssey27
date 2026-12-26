import { feedbackMetrics, ratingValues, type FeedbackMetric, type FeedbackReport as Report } from "@/lib/fest/submission-model";

const percentage = new Intl.NumberFormat("en-IN", { style: "percent", maximumFractionDigits: 1 });
const count = new Intl.NumberFormat("en-IN");
const metrics = Object.keys(feedbackMetrics) as FeedbackMetric[];

export function FeedbackReport({ report }: { report: Report }) {
  return <section className="odd-editor" aria-labelledby="feedback-ratings">
    <h2 id="feedback-ratings">Rating breakdown</h2>
    <div className="odd-feedback-report">
      {metrics.map((metric) => {
        const totals = report[metric];
        const responses = totals.reduce((sum, votes) => sum + votes, 0);
        return <section className="odd-preview" key={metric}>
          <h3>{feedbackMetrics[metric]}</h3>
          <p className="odd-caption">{count.format(responses)} {responses === 1 ? "response" : "responses"}</p>
          <ul>
            {ratingValues.map((score, index) => <li key={score}>
              <span>{score}<span className="sr"> out of 5</span></span>
              <meter min={0} max={responses || 1} value={totals[index]} aria-hidden="true" />
              <strong>{percentage.format(responses ? totals[index] / responses : 0)}</strong>
              <span className="odd-caption">{count.format(totals[index])}</span>
            </li>)}
          </ul>
        </section>;
      })}
    </div>
  </section>;
}
