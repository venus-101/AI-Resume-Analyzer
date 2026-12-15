import React, { useRef, useState, useEffect } from "react";
import { generateResumePdf } from "../../auth/services/interview.api";
import "../style/home.scss";
import { useInterview } from "../hooks/useInterview";
import { useNavigate } from "react-router";

const Home = () => {
  const { loading, reportsLoading, reports, getReports, genrateReport } =
    useInterview();

  const [jobDescription, setJobDescription] = useState("");
  const [selfDescription, setSelfDescription] = useState("");
  const [pdfLoading, setPdfLoading] = useState(false);

  const resumeInputRef = useRef();
  const navigate = useNavigate();

  useEffect(() => {
    getReports();
  }, []);

  // const handleGenerateReport = async () => {
  //   const resumeFile = resumeInputRef.current.files[0]
  //   const data = await genrateReport({jobDescription, selfDescription, resumeFile})
  //   navigate(`/interview/${data._id}`)
  // }

  const handleGenerateReport = async () => {
    try {
      if (!jobDescription.trim()) {
        alert("Please enter a job description.");
        return;
      }

      const resumeFile = resumeInputRef.current?.files?.[0];

      if (!resumeFile && !selfDescription.trim()) {
        alert("Please upload your resume or enter a self-description.");
        return;
      }

      const data = await genrateReport({
        jobDescription,
        selfDescription,
        resumeFile,
      });

      if (data?._id) {
        navigate(`/interview/${data._id}`);
      } else {
        console.error("Report generation returned no report ID:", data);
        alert("The report could not be generated. Please check the console.");
      }
    } catch (error) {
      console.error("Failed to generate interview report:", error);
      alert(
        "Failed to generate the report. Check the browser console for details.",
      );
    }
  };


  const handleGenerateResumePdf = async () => {
    if (!jobDescription.trim()) {
        alert("Please enter a job description.");
        return;
    }

    const resumeFile = resumeInputRef.current?.files?.[0];

    if (!resumeFile && !selfDescription.trim()) {
        alert("Please upload your resume or enter a self-description.");
        return;
    }

    // Open the tab immediately to avoid browser popup blocking
    const previewWindow = window.open("about:blank", "_blank");

    if (!previewWindow) {
        alert("Please allow pop-ups to preview your resume.");
        return;
    }

    try {
        setPdfLoading(true);

        const pdfBlob = await generateResumePdf({
            jobDescription,
            selfDescription,
            resumeFile
        });

        const pdfUrl = URL.createObjectURL(pdfBlob);

        previewWindow.location.href = pdfUrl;

    } catch (error) {
        console.error("Failed to generate tailored resume:", error);

        previewWindow.close();

        alert("Failed to generate your tailored resume. Please try again.");
    } finally {
        setPdfLoading(false);
    }
};

  if (loading) {
    return (
      <main className="loading-screen">
        <h1>Loading your interview plan...</h1>
      </main>
    );
  }

  return (
    <main className="home">
      <header className="home-header">
        <h1>
          Create Your Custom <span>Interview Plan</span>
        </h1>

        <p>
          Let our AI analyze the job requirements and your unique profile to
          <br className="desktop-break" /> build a winning strategy.
        </p>
      </header>

      <section className="interview-input-group">
        {/* UI layer: Job description */}
        <div className="left">
          <div className="section-heading">
            <div className="section-title">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect
                  x="3"
                  y="7"
                  width="18"
                  height="14"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path
                  d="M8 7V4h8v3M3 12h18M10 12v2h4v-2"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <label htmlFor="jobDescription">Target Job Description</label>
            </div>

            <span className="badge required-badge">REQUIRED</span>
          </div>

          <div className="job-description-box">
            <textarea
              onChange={(e) => {
                setJobDescription(e.target.value);
              }}
              name="jobDescription"
              id="jobDescription"
              maxLength={5000}
              placeholder={
                "Paste the full job description here...\n\n" +
                "e.g. 'Senior Frontend Engineer requires proficiency " +
                "in React, TypeScript, and large-scale system design...'"
              }
            />
            <span className="character-count">Max 5000 characters</span>
          </div>
        </div>

        {/* UI layer: Resume and self-description */}
        <div className="right">
          <div className="section-heading profile-heading">
            <div className="section-title">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle
                  cx="12"
                  cy="8"
                  r="4"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path
                  d="M4 21v-2a8 8 0 0 1 16 0v2"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>

              <h2>Your Profile</h2>
            </div>
          </div>

          <div className="input-group resume-group">
            <div className="resume-label-row">
              <label htmlFor="resume">Upload Resume</label>
              <span className="badge best-results-badge">BEST RESULTS</span>
            </div>

            <label className="upload-box" htmlFor="resume">
              <svg
                className="upload-icon"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M12 16V4m0 0L7 9m5-5 5 5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M20 16.5a4.5 4.5 0 0 0-1-8.9A7 7 0 0 0 5.5 9a4 4 0 0 0 .5 8"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <span className="upload-main-text">
                Click to upload or drag &amp; drop
              </span>
              <span className="upload-sub-text">PDF files only (Max 5MB)</span>
            </label>

            <input
              ref={resumeInputRef}
              hidden
              type="file"
              name="resume"
              id="resume"
              accept=".pdf"
            />
          </div>

          <div className="or-divider">
            <span />
            <p>OR</p>
            <span />
          </div>

          <div className="input-group self-description-group">
            <label htmlFor="selfDescription">Quick Self-Description</label>

            <textarea
              onChange={(e) => {
                setSelfDescription(e.target.value);
              }}
              name="selfDescription"
              id="selfDescription"
              maxLength={2000}
              placeholder="Briefly describe your experience, key skills, and years of experience if you don't have a resume handy..."
            />
          </div>

          <div className="info-message">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="M12 11v5m0-8h.01"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>

            <p>
              Either a <strong>Resume</strong> or a{" "}
              <strong>Self Description</strong> is required to generate a
              personalized plan.
            </p>
          </div>
        </div>

        {/* UI layer only: button is not connected to report generation */}
        <footer className="form-footer">
          <p className="generation-note">
            <span className="status-dot" />
            AI-Powered Strategy Generation <span>·</span> Approx 30s
          </p>

          <button
            onClick={handleGenerateReport}
            type="button"
            className="generate-button"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z" />
            </svg>
            Generate My Interview Strategy
          </button>

          <button
    onClick={handleGenerateResumePdf}
    type="button"
    className="generate-button"
    disabled={pdfLoading}
>
    {pdfLoading
        ? "Generating Resume..."
        : "Generate Tailored Resume"}
</button>
        </footer>
      </section>



      
<section className="previous-reports">
    <h2>Previous Interview Reports</h2>

    {reportsLoading ? (
        <p>Loading previous reports...</p>
    ) : reports.length === 0 ? (
        <p>No previous reports yet. Generate your first report above.</p>
    ) : (
        <div className="reports-list">
            {reports.map((item) => (
                <div className="report-card" key={item._id}>
                    <h3>{item.title || "Interview Report"}</h3>

                    <p>
                        Match Score: {item.matchScore ?? "N/A"}
                    </p>

                    <button
                        type="button"
                        onClick={() => navigate(`/interview/${item._id}`)}
                    >
                        View Report
                    </button>
                </div>
            ))}
        </div>
    )}
</section>

    </main>
  );
};

export default Home;
