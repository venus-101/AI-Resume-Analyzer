const pdfParse = require('pdf-parse')
const generateInterviewReport = require('../services/ai.service')
const interviewReportModel = require('../models/interviewReport.model')


async function generateInterviewReportController(req, res){
   // const resumeFile = req.file
   const resumeContent = await (new pdfParse.PDFParse(Uint8Array.from(req.file.buffer))).getText()
   const {selfDescription, jobDescription} = req.body

   const interviewReportByAi = await generateInterviewReport({
    resume: resumeContent.text,
    selfDescription,
    jobDescription
   })

   const interviewReport = await interviewReportModel.create({
    user : req.user.id,
    resume: resumeContent.text,
    selfDescription,
    jobDescription,
    ...interviewReportByAi

   })

   res.status(201).json({
    message : "Interview report generated successfully",
    interviewReport
   })
}

/**
 * @description Controller to get interview report by interviewId 
 */
async function getInterviewReportByIdController(req, res){
   const {interviewId}= req.params
   const interviewReport = await interviewReportModel.findOne({ _id: interviewId, user: req.user.id})

   if(!interviewReport){
      return res.status(404).json({
         message: "Interview report not found"
      })
   }

   res.status(200).json({
      message: "Interview report fetched successfully",
      interviewReport
   })
}


/**
 * @description Controller to get all interview reports of logged in user
 */
// async function getAllInterviewReportsController(req, res){
//    const interviewReports = await interviewReportModel.find({ user: req.user.id }).sort({ createdAt: -1 }).select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan")

// }


async function getAllInterviewReportsController(req, res) {
    try {
        const interviewReports = await interviewReportModel
            .find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan");

        return res.status(200).json({
            message: "Interview reports fetched successfully",
            interviewReports
        });
    } catch (error) {
        console.error("Error fetching interview reports:", error);

        return res.status(500).json({
            message: "Failed to fetch interview reports"
        });
    }
}





async function generateResumePdfController(req, res) {
    try {
        // 1. Get report ID from URL
        const { interviewReportId } = req.params;

        // 2. Retrieve the report from MongoDB
        const interviewReport = await interviewReportModel.findOne({
            _id: interviewReportId,
            user: req.user.id
        });

        // 3. Check if report exists
        if (!interviewReport) {
            return res.status(404).json({
                message: "Interview report not found"
            });
        }

        // 4. Get existing report data
        const {
            resume,
            selfDescription,
            jobDescription
        } = interviewReport;

        // 5. Generate tailored resume PDF
        const pdfBuffer = await generateInterviewReport.generateResumePdf({
            resume,
            selfDescription,
            jobDescription
        });

        // 6. Send PDF to frontend
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
            "Content-Disposition",
            'inline; filename="tailored-resume.pdf"'
        );

        return res.status(200).send(pdfBuffer);

    } catch (error) {
        console.error("Resume PDF generation error:", error);

        return res.status(500).json({
            message: "Failed to generate resume PDF."
        });
    }
}



module.exports = {generateInterviewReportController, getInterviewReportByIdController, getAllInterviewReportsController, generateResumePdfController, }