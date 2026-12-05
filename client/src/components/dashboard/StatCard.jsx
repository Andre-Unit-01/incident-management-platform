function StatCard({ title, value, description }) {
  return (
    <article className="stat-card">
      {/*Display the name of the statistic*/}
      <h3>{title}</h3>

      {/*Display the actual number*/}
      <p className="stat-value">{value}</p>

      {/* Explain what the description represent*/}
      <p className="stat-description">{description}</p>
    </article>
  );
}

export default StatCard;
