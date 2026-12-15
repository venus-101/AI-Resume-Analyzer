import React, { useState, useEffect } from "react";
import "../style/interview.scss";
import { useInterview } from "../hooks/useInterview";
import { useNavigate, useParams } from "react-router";
import { generateResumePdf } from "../../auth/services/interview.api";

// const report = {
//   matchScore: 75,

//   technicalQuestions: [
//     {
//       question:
//         "In your Wanderlust project, you used Express.js and MongoDB. Can you explain how you handled database relationships between listings and reviews using Mongoose?",
//       intention:
//         "To evaluate practical database design skills, especially referencing versus embedding documents in MongoDB and using Mongoose.",
//       answer:
//         "Listings and reviews have a one-to-many relationship. A listing stores an array of review ObjectIds referencing the Review model. Mongoose populate() can retrieve the associated reviews. Middleware can remove review references when a review is deleted."
//     },
//     {
//       question:
//         "The job description mentions experience with React.js, but your resume mainly lists EJS for frontend templating. How comfortable are you with component-based UI development and transitioning to React?",
//       intention:
//         "To assess adaptability to a modern frontend framework and understanding of component-based development.",
//       answer:
//         "Explain your experience with EJS, HTML, CSS, Bootstrap, and JavaScript. Discuss your understanding of reusable components, DOM manipulation, and state management, and describe how you are developing your React skills."
//     },
//     {
//       question:
//         "How did you implement ownership-based authorization in your Node.js application to ensure users can only edit or delete their own listings?",
//       intention:
//         "To assess backend security knowledge and practical implementation of access control.",
//       answer:
//         "Explain how authentication middleware identifies the logged-in user through Passport.js and the session. Before editing or deleting a listing, compare the user's ID with the listing's owner ID. Allow the operation only when the ownership check succeeds."
//     }
//   ],

//   behavioralQuestions: [
//     {
//       question:
//         "As an ECE student applying for a Software Development internship, how do you bridge the gap in computer science fundamentals like advanced data structures?",
//       intention:
//         "To understand your self-learning ability, motivation, and commitment to software development.",
//       answer:
//         "Discuss your ongoing DSA practice in Java, your software projects, and the way you learn unfamiliar concepts through implementation. Give specific examples of how you are improving your problem-solving skills."
//     },
//     {
//       question:
//         "Tell me about a time when you faced a significant bug while deploying your application on Render and how you resolved it.",
//       intention:
//         "To evaluate your debugging process, problem-solving approach, and persistence.",
//       answer:
//         "Describe a real deployment issue you encountered. Explain how you reproduced it, inspected logs, checked environment variables or database connectivity, tested a fix, and verified the deployment. Use an actual experience rather than inventing one."
//     }
//   ],

//   skillGaps: [
//     { skill: "React.js", severity: "high" },
//     { skill: "TypeScript", severity: "medium" },
//     {
//       skill: "Advanced Data Structures and Algorithms",
//       severity: "medium"
//     }
//   ],

//   preparationPlan: [
//     {
//       day: 1,
//       focus: "React.js Fundamentals & Component Architecture",
//       tasks: [
//         "Learn JSX, props, and state management in React",
//         "Understand component lifecycle and hooks (useState, useEffect)",
//         "Build a simple single-page application component tree"
//       ]
//     },
//     {
//       day: 2,
//       focus: "RESTful API Integration in React",
//       tasks: [
//         "Practice fetching backend data using Axios or Fetch API",
//         "Handle loading states, errors, and asynchronous responses",
//         "Connect a backend or mock API to a React frontend"
//       ]
//     },
//     {
//       day: 3,
//       focus: "Backend Security & Node.js Refresher",
//       tasks: [
//         "Review Passport.js authentication and session management",
//         "Revise MVC architecture and middleware execution order",
//         "Review data sanitization and password hashing"
//       ]
//     },
//     {
//       day: 4,
//       focus: "Data Structures & Algorithms",
//       tasks: [
//         "Solve common array, string, and hash map problems",
//         "Revise time and space complexity",
//         "Practice writing clean, modular code"
//       ]
//     },
//     {
//       day: 5,
//       focus: "Mock Interview & Resume Polish",
//       tasks: [
//         "Review project architecture and technical decisions",
//         "Practice behavioral answers using the STAR method",
//         "Prepare questions to ask the interviewer"
//       ]
//     }
//   ]
// };

const navigation = [
  {
    id: "technical",
    label: "Technical Questions",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="m8 7-5 5 5 5M16 7l5 5-5 5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: "behavioral",
    label: "Behavioral Questions",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: "roadmap",
    label: "Road Map",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

const ChevronIcon = ({ expanded }) => (
  <svg
    className={`chevron ${expanded ? "rotated" : ""}`}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="m6 9 6 6 6-6"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Interview = () => {
  const [activeSection, setActiveSection] = useState("technical");
  const [expandedQuestions, setExpandedQuestions] = useState({});
  const [checkedTasks, setCheckedTasks] = useState({});
  const [resumeLoading, setResumeLoading] = useState(false);

  const { report, getReportById, loading } = useInterview();

  const { interviewId } = useParams();

  // useEffect(() => {
  //   if (interviewId) {
  //     getReportById(interviewId);
  //   }
  // }, [interviewId]);

  if (!interviewId) {
    return null;
  }

  if (loading || !report) {
    return (
      <main className="loading-screen">
        <h1>Loading...</h1>
      </main>
    );
  }

  const questionGroups = {
    technical: {
      title: "Technical Questions",
      description: "Practice the technical questions tailored to your profile.",
      questions: report.technicalQuestions,
    },
    behavioral: {
      title: "Behavioral Questions",
      description: "Prepare clear, specific answers about your experience.",
      questions: report.behavioralQuestions,
    },
  };

  const toggleQuestion = (key) => {
    setExpandedQuestions((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  const toggleTask = (key) => {
    setCheckedTasks((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  const totalTasks = report.preparationPlan.reduce(
    (total, day) => total + day.tasks.length,
    0,
  );

  const completedTasks = Object.values(checkedTasks).filter(Boolean).length;

  const activeGroup = questionGroups[activeSection];

  //   const handleGenerateResume = async () => {
  //     const newTab = window.open("", "_blank");

  //     if (!newTab) {
  //         alert("Please allow pop-ups to open your resume.");
  //         return;
  //     }

  //     try {
  //         setResumeLoading(true);

  //         const pdfBlob = await generateResumePdf(interviewId);

  //         const pdfUrl = URL.createObjectURL(pdfBlob);

  //         newTab.location.href = pdfUrl;

  //     } catch (error) {
  //         newTab.close();
  //         console.error("Resume generation failed:", error);
  //         alert("Failed to generate your tailored resume. Please try again.");
  //     } finally {
  //         setResumeLoading(false);
  //     }
  // };

  const handleGenerateResume = async (action = "preview") => {
    let newTab;

    if (action === "preview") {
      newTab = window.open("", "_blank");

      if (!newTab) {
        alert("Please allow pop-ups to open your resume.");
        return;
      }
    }

    try {
      setResumeLoading(true);

      const pdfBlob = await generateResumePdf(interviewId);
      const pdfUrl = URL.createObjectURL(pdfBlob);

      if (action === "download") {
        const link = document.createElement("a");
        link.href = pdfUrl;
        link.download = "tailored-resume.pdf";
        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(pdfUrl), 1000);
      } else {
        newTab.location.href = pdfUrl;
      }
    } catch (error) {
      if (newTab) newTab.close();

      console.error("Resume generation failed:", error);
      alert("Failed to generate your tailored resume. Please try again.");
    } finally {
      setResumeLoading(false);
    }
  };
  return (
    <main className="interview-page">
      {/* LEFT SIDEBAR */}
      <aside className="interview-sidebar">
        <p className="sidebar-label">SECTIONS</p>

        <nav
          className="report-navigation"
          aria-label="Interview report sections"
        >
          {navigation.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${
                activeSection === item.id ? "active" : ""
              }`}
              aria-current={activeSection === item.id ? "page" : undefined}
              onClick={() => setActiveSection(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <span className="sidebar-tip-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6L12 2Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <p>Prepare with purpose.</p>
          <span>
            Focus on one question at a time and make consistent progress toward
            your interview goals.
          </span>
        </div>
      </aside>

      {/* CENTER CONTENT: this is the only column that scrolls on desktop */}
      <section className="interview-main" key={activeSection}>
        {activeGroup && (
          <>
            <header className="content-header">
              <div>
                <p className="eyebrow">YOUR INTERVIEW REPORT</p>
                <h1>{activeGroup.title}</h1>
                <p className="header-description">{activeGroup.description}</p>
              </div>

              <span className="header-count">
                {activeGroup.questions.length} questions
              </span>
            </header>

            <div className="header-divider" />

            <div className="question-list">
              {activeGroup.questions.map((item, index) => {
                const key = `${activeSection}-${index}`;
                const expanded = Boolean(expandedQuestions[key]);

                return (
                  <article
                    className={`question-card ${expanded ? "expanded" : ""}`}
                    key={key}
                  >
                    <button
                      type="button"
                      className="question-trigger"
                      aria-expanded={expanded}
                      onClick={() => toggleQuestion(key)}
                    >
                      <span className="question-number">
                        Q{String(index + 1).padStart(2, "0")}
                      </span>

                      <span className="question-text">{item.question}</span>

                      <ChevronIcon expanded={expanded} />
                    </button>

                    {expanded && (
                      <div className="question-details">
                        <div className="detail-block intention-block">
                          <h3>
                            <span className="detail-dot pink-dot" />
                            What the interviewer is assessing
                          </h3>
                          <p>{item.intention}</p>
                        </div>

                        <div className="detail-block answer-block">
                          <h3>
                            <span className="detail-dot green-dot" />
                            Suggested answer
                          </h3>
                          <p>{item.answer}</p>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </>
        )}

        {activeSection === "roadmap" && (
          <>
            <header className="content-header">
              <div>
                <p className="eyebrow">YOUR PREPARATION PLAN</p>
                <h1>Road Map</h1>
                <p className="header-description">
                  A structured, five-day plan to prepare for your interview.
                </p>
              </div>

              <span className="header-count">5 days</span>
            </header>

            <div className="header-divider" />

            <div className="roadmap-progress">
              <div className="progress-label">
                <span>Preparation progress</span>
                <strong>
                  {completedTasks}/{totalTasks} tasks
                </strong>
              </div>
              <div
                className="progress-track"
                role="progressbar"
                aria-label="Preparation progress"
                aria-valuemin={0}
                aria-valuemax={totalTasks}
                aria-valuenow={completedTasks}
              >
                <div
                  className="progress-fill"
                  style={{
                    width: `${
                      totalTasks ? (completedTasks / totalTasks) * 100 : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div className="roadmap-list">
              {report.preparationPlan.map((day) => (
                <article className="roadmap-card" key={day.day}>
                  <div className="roadmap-day">
                    <span>DAY</span>
                    <strong>{day.day}</strong>
                  </div>

                  <div className="roadmap-content">
                    <h2>{day.focus}</h2>

                    <ul>
                      {day.tasks.map((task, index) => {
                        const key = `${day.day}-${index}`;
                        const checked = Boolean(checkedTasks[key]);

                        return (
                          <li key={key}>
                            <label
                              className={`task-label ${
                                checked ? "task-completed" : ""
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleTask(key)}
                              />
                              <span className="task-checkbox">
                                {checked && (
                                  <svg
                                    viewBox="0 0 16 16"
                                    fill="none"
                                    aria-hidden="true"
                                  >
                                    <path
                                      d="m3 8 3.2 3.2L13 4.5"
                                      stroke="currentColor"
                                      strokeWidth="1.8"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                )}
                              </span>
                              <span className="task-text">{task}</span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        <footer className="main-footer">
          <span className="footer-indicator" />
          <span>YOUR PERSONALIZED INTERVIEW PREPARATION</span>
        </footer>
      </section>

      {/* RIGHT SIDEBAR */}
      <aside className="insights-sidebar">
        <section className="score-section">
          <p className="sidebar-label">MATCH SCORE</p>

          <div
            className="score-circle"
            style={{
              "--score": `${Math.max(0, Math.min(100, report.matchScore))}%`,
            }}
            role="img"
            aria-label={`Match score ${report.matchScore}%`}
          >
            <div className="score-circle-inner">
              <strong>{report.matchScore}</strong>
              <span>%</span>
            </div>
          </div>

          <p className="score-caption">
            {report.matchScore >= 80
              ? "Strong match for this role"
              : report.matchScore >= 60
                ? "Good foundation for this role"
                : "Room to strengthen your profile"}
          </p>
        </section>

        <div className="sidebar-divider" />

        <section className="skills-section">
          <div className="skills-heading">
            <p className="sidebar-label">SKILL GAPS</p>
            <span className="skill-count">{report.skillGaps.length}</span>
          </div>

          <div className="skill-list">
            {report.skillGaps.length > 0 ? (
              report.skillGaps.map((gap) => (
                <div
                  className={`skill-chip severity-${gap.severity}`}
                  key={gap.skill}
                >
                  <span className="skill-severity-dot" />
                  <span>{gap.skill}</span>
                </div>
              ))
            ) : (
              <p className="no-skills">No skill gaps identified.</p>
            )}
          </div>
        </section>

        <section className="severity-legend">
          <p className="sidebar-label">PRIORITY LEVEL</p>

          <div>
            <span className="legend-dot high-dot" />
            <span>High priority</span>
          </div>

          <div>
            <span className="legend-dot medium-dot" />
            <span>Medium priority</span>
          </div>

          <div>
            <span className="legend-dot low-dot" />
            <span>Low priority</span>
          </div>
        </section>

        <section className="skill-tip">
          <span className="skill-tip-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6L12 2Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
            </svg>
          </span>

          <h2>Close your skill gaps</h2>
          <p>
            Follow your preparation roadmap, complete each task, and track your
            progress before the interview.
          </p>

          <button type="button" onClick={() => setActiveSection("roadmap")}>
            View preparation plan
            <span aria-hidden="true">→</span>
          </button>
          {/* <button
            type="button"
            className="resume-pdf-button"
            onClick={handleGenerateResume}
            disabled={resumeLoading}
          >
            {resumeLoading
              ? "Generating Resume..."
              : "Generate Tailored Resume PDF"}
          </button> */}

          <button
    type="button"
    className="resume-pdf-button"
    onClick={() => handleGenerateResume("preview")}
    disabled={resumeLoading}
>
    {resumeLoading ? "Generating..." : "Preview Resume"}
</button>

<button
    type="button"
    className="resume-pdf-button"
    onClick={() => handleGenerateResume("download")}
    disabled={resumeLoading}
>
    {resumeLoading ? "Generating..." : "Download Resume"}
</button>
        </section>
      </aside>
    </main>
  );
};

export default Interview;
