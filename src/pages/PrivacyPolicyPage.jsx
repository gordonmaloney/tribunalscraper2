const PrivacyPolicyPage = () => {
  return (
    <div className="container" style={{ padding: "2rem 1rem 4rem" }}>
      <div className="card card-padding" style={{ maxWidth: "860px", margin: "0 auto" }}>
        <h1
          style={{
            fontSize: "2.25rem",
            marginBottom: "0.75rem",
            color: "var(--ta-green-dark)",
          }}
        >
          Privacy Policy
        </h1>

        <p style={{ color: "var(--muted-text)", fontSize: "1.05rem", lineHeight: 1.7 }}>
          This site is designed to help users search and review publicly available Housing Tribunal
          decisions. We aim to minimise data collection and only process what is necessary to run
          the service.
        </p>

        <p style={{ color: "var(--muted-text)", fontSize: "1.05rem", lineHeight: 1.7, marginTop: "1rem" }}>
          If you create an account, your login details and saved items are stored so those features
          can work. We do not sell personal data. Contact the project team if you need your account
          data reviewed or removed.
        </p>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;
