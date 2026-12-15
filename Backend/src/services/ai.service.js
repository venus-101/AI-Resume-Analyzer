const { GoogleGenAI } = require("@google/genai");
const puppeteer = require("puppeteer");

const { z } = require("zod");

const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_GENAI_API_KEY,
});

const interviewReportJsonSchema = {
  type: "object",

  properties: {
    matchScore: {
      type: "integer",
      description:
        "A score between 0 to 100 indicating how well the candidate's profile matches the job description",
    },

    technicalQuestions: {
      type: "array",
      description:
        "Technical interview questions generated based on the job description and candidate profile.",
      items: {
        type: "object",
        properties: {
          question: {
            type: "string",
            description:
              "The technical question that can be asked in the interview",
          },

          intention: {
            type: "string",
            description:
              "What the interviewer is trying to evaluate with this question.",
          },

          answer: {
            type: "string",
            description:
              "How to answer this question, what points to cover, what approach to take etc.",
          },
        },
        required: ["question", "intention", "answer"],
      },
    },

    behavioralQuestions: {
      type: "array",
      description:
        "Behavioral interview questions generated based on the candidate and job.",
      items: {
        type: "object",
        properties: {
          question: {
            type: "string",
            description:
              "Behavioral interview questions generated based on the job description and candidate profile.",
          },

          intention: {
            type: "string",
            description:
              "What the interviewer is trying to evaluate with this question.",
          },

          answer: {
            type: "string",
            description:
              "How to answer this question, what points to cover, what approach to take etc.",
          },
        },
        required: ["question", "intention", "answer"],
      },
    },

    skillGaps: {
      type: "array",
      description:
        "Skills required or preferred for the job that the candidate appears to be missing or needs to improve.",
      items: {
        type: "object",
        properties: {
          skill: {
            type: "string",
            description: "The missing or weak skill.",
          },

          severity: {
            type: "string",
            enum: ["low", "medium", "high"],
            description:
              "List of skill gaps in the candidate's profile along with their severity.",
          },
        },
        required: ["skill", "severity"],
      },
    },

    preparationPlan: {
      type: "array",
      description:
        "A practical interview preparation plan based on the candidate's skill gaps and the job requirements.",
      items: {
        type: "object",
        properties: {
          day: {
            type: "integer",
            description: "The preparation day number.",
          },

          focus: {
            type: "string",
            description: "The main topic or area to focus on that day.",
          },

          tasks: {
            type: "array",
            items: {
              type: "string",
            },
            description: "Specific tasks to complete that day.",
          },
        },
        required: ["day", "focus", "tasks"],
      },
    },
    title: {
      type: "string",
      description:
        "The job title for which the interview report is generated, based on the provided job description.",
    },
  },

  required: [
    "matchScore",
    "technicalQuestions",
    "behavioralQuestions",
    "skillGaps",
    "preparationPlan",
    "title",
  ],
};
const interviewReportSchema = z.fromJSONSchema(interviewReportJsonSchema);

async function generateInterviewReport({
  resume,
  selfDescription,
  jobDescription,
}) {
  const prompt = `
You are an expert technical interviewer and career coach.

Analyze the candidate based on the following information.

CANDIDATE RESUME:
${resume}

CANDIDATE SELF DESCRIPTION:
${selfDescription}

JOB DESCRIPTION:
${jobDescription}

Generate an interview preparation report for this candidate.

The report should:
- Calculate a match score from 0 to 100.
- Generate relevant technical interview questions.
- Generate relevant behavioral interview questions.
- Identify important skill gaps.
- Assign each skill gap a severity of low, medium, or high.
- Create a practical preparation plan.

For every technical and behavioral question:
- Provide the question.
- Explain the interviewer's intention.
- Provide a strong sample answer.

Make the questions specific to the candidate's resume,
self-description, and the job description.

Return the result according to the provided JSON schema.
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",

    contents: prompt,

    config: {
      responseMimeType: "application/json",
      responseSchema: interviewReportJsonSchema,
    },
  });

  const report = interviewReportSchema.parse(JSON.parse(response.text));

  return report;
}

async function generateResumePdf({ resume, selfDescription, jobDescription }) {
  const resumePdfSchema = {
    type: "object",
    properties: {
      html: {
        type: "string",
        description:
          "Complete, professional HTML document for an ATS-friendly resume.",
      },
    },
    required: ["html"],
  };

  const prompt = `
You are an expert resume writer.

Generate a professional, ATS-friendly resume using the candidate's information.

RESUME:
${resume || "Not provided"}

SELF DESCRIPTION:
${selfDescription || "Not provided"}

JOB DESCRIPTION:
${jobDescription}

Requirements:
- Tailor the resume to the job description.
- Use only information supported by the candidate's provided details.
- Never invent qualifications, experience, dates, achievements, contact details, or skills.
- Keep the design simple, professional, and ATS-friendly.
- Aim for 1-2 A4 pages.
- Use clear, standard resume headings.
- Use a single-column layout with no tables, graphics, icons, or multiple columns.
- Use semantic HTML section elements for each resume section.
- Every resume section must use the class "resume-section".
- The Education section must use the class "resume-section education-section".
- Keep the entire Education section together on the same page.
- Never allow a section heading to appear alone at the bottom of a page.
- Avoid splitting individual education entries between pages.
- Use compact, consistent spacing to make efficient use of A4 page space.
- Use readable font sizes (approximately 9-10pt for body text).
- Keep contact information near the top below the candidate's name.
- Include relevant skills and projects supported by the candidate's information.
- Do not add a separate page just for one or two lines of content.
- Return a complete HTML document with embedded CSS.
- Include appropriate print CSS for A4 paper.
- Do not include JavaScript, external scripts, or remote resources.
- Return only the JSON object matching the provided schema, with the HTML in "html".

HYPERLINK REQUIREMENTS:

CONTACT INFORMATION:
- Display the actual email address as visible text inside a clickable mailto link.
- Display the actual GitHub URL as visible text inside a clickable anchor tag.
- Display the actual LinkedIn URL as visible text inside a clickable anchor tag.
- Display the actual phone number as provided.
- Do not repeat labels.

Example format:
Email: <a href="mailto:example@gmail.com">example@gmail.com</a>
Phone: +91 XXXXXXXXXX
GitHub: <a href="https://github.com/username">github.com/username</a>
LinkedIn: <a href="https://linkedin.com/in/username">linkedin.com/in/username</a>

PROJECT LINKS:
- Use descriptive clickable labels such as "Live Demo" and "GitHub Repository".
- Preserve the original URLs in the href attributes.
- Do not invent or modify URLs.
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: resumePdfSchema,
    },
  });

  const result = JSON.parse(response.text);

  if (!result.html || typeof result.html !== "string") {
    throw new Error("Gemini did not return valid resume HTML.");
  }

  // Launch Puppeteer and convert the generated HTML to PDF.
  const browser = await puppeteer.launch({ headless: true });

  try {
    const page = await browser.newPage();

    await page.setContent(result.html, {
      waitUntil: "load",
    });

    await page.addStyleTag({
      content: `
        a {
            color: #2563eb !important;
            text-decoration: underline !important;
        }

        @media print {
            .resume-section,
            .education-section {
                break-inside: avoid !important;
                page-break-inside: avoid !important;
            }

            .resume-section h2,
            .resume-section h3 {
                break-after: avoid !important;
                page-break-after: avoid !important;
            }

            p, li {
                orphans: 2;
                widows: 2;
            }

            .resume-section {
                margin-bottom: 10px;
            }

            body {
                line-height: 1.3;
            }

            a {
                color: #2563eb !important;
                text-decoration: underline !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
        }
    `,
    });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      margin: {
        top: "12mm",
        right: "12mm",
        bottom: "12mm",
        left: "12mm",
      },
    });

    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
}

module.exports = generateInterviewReport;
module.exports.generateResumePdf = generateResumePdf;
