export default function SwipeHistory({ history }) {
  return (
    <section className="history-panel" aria-labelledby="history-heading">
      <h2 id="history-heading">Swipe History</h2>
      <p className="muted">Latest actions appear first.</p>

      {history.length === 0 ? (
        <p className="empty-history">No swipe actions yet.</p>
      ) : (
        <ol className="history-list">
          {[...history].reverse().map((action) => (
            <li key={action.profile.id}>
              <div>
                <strong>{action.profile.name}</strong>
                <small>{action.type.replace("_", " ")}</small>
              </div>
              <span className={action.type === "LIKE" ? "positive" : "negative"}>
                {action.type === "LIKE" ? "+10" : "-5"}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}