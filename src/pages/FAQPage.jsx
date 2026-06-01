const DisclaimerPage = () => {
  const paragraphStyle = {
    color: "var(--muted-text)",
    fontSize: "1.05rem",
    lineHeight: 1.7,
    marginTop: "1rem",
  };

  const headingStyle = {
    marginTop: "2rem",
    marginBottom: "0.75rem",
    color: "var(--ta-green-dark)",
  };

  return (
    <div className="container" style={{ padding: "2rem 1rem 4rem" }}>
      <div
        className="card card-padding"
        style={{ maxWidth: "860px", margin: "0 auto" }}
      >
        <h1
          style={{
            fontSize: "2.25rem",
            marginBottom: "0.75rem",
            color: "var(--ta-green-dark)",
          }}
        >
          Disclaimer
        </h1>

        <p style={paragraphStyle}>
          This site republishes information that is already publicly available
          from the Housing and Property Chamber of the First-tier Tribunal for
          Scotland.
        </p>

        <p style={paragraphStyle}>
          The site works by automatically downloading tribunal decisions and
          converting PDF documents into searchable text. As part of that
          process, documents may be converted from PDF to plain text,
          categorised, indexed, or linked to locations and other metadata.
        </p>

        <p style={paragraphStyle}>
          These processing steps are automated and may occasionally introduce
          errors, omissions, inaccuracies, or misclassifications. Property
          addresses, landlord names, and other metadata shown on this site are
          generated automatically from tribunal decisions and may occasionally
          be incomplete, inaccurate, duplicated, or attributed incorrectly.
        </p>

        <p style={paragraphStyle}>
          The information provided on this site is intended to make tribunal
          decisions easier to search, filter, and analyse. It should not be
          relied upon as a substitute for the original tribunal decision.
        </p>

        <p style={paragraphStyle}>
          The original decision documents published by the First-tier Tribunal
          for Scotland remain the authoritative source. If any information
          displayed on this site appears unclear, incomplete, inaccurate, or
          important to a decision you are making, you should consult the
          original tribunal document. In the event of any discrepancy, the
          original tribunal document should be treated as authoritative.
        </p>

        <h2 style={headingStyle}>Important limitations</h2>

        <p style={paragraphStyle}>
          Tribunal decisions are a snapshot in time. A decision recorded on this
          site may relate to circumstances that have since changed. Ownership,
          management arrangements, property conditions, and other relevant facts
          may no longer be current.
        </p>

        <p style={paragraphStyle}>
          The existence of a tribunal decision should not be taken as evidence
          of a landlord&apos;s current conduct, nor should the absence of
          tribunal decisions be taken as evidence of compliance, good practice,
          or the absence of problems.
        </p>

        <p style={paragraphStyle}>
          This site does not provide any guarantee regarding the current status
          or outcome of any case. Decisions may be subject to appeal, review,
          correction, or other subsequent proceedings which may not be reflected
          in the information displayed here.
        </p>

        <p style={paragraphStyle}>
          While we aim to keep the database up to date, updates are carried out
          by volunteers and may not occur immediately after new decisions are
          published. We cannot guarantee that all decisions currently available
          on the First-tier Tribunal website are included in this database, nor
          that information displayed here reflects the most recent developments
          in a case.
        </p>

        <p style={paragraphStyle}>
          Users should always consult the original tribunal documents and, where
          relevant, the official tribunal website before relying on any
          information contained in this database.
        </p>

        <p style={paragraphStyle}>
          To the fullest extent permitted by law, the operators of this site
          make no representations or warranties regarding the accuracy,
          completeness, or currency of the extracted data and accept no
          liability for any loss, damage, or consequences arising from its use.
        </p>

        <p style={paragraphStyle}>
          If you believe information has been extracted incorrectly or that a
          decision has been attributed to the wrong person or property, please
          contact us and we will investigate.
        </p>
      </div>
    </div>
  );
};

export default DisclaimerPage;
