import { useContext, useEffect } from "react";
// import {getAllInterviewReports, generateInterviewReport, getInterviewReportById} from "../services/interview.api.js"
import {
  getAllInterviewReports,
  generateInterviewReport,
  getInterviewReportById,
} from "../../auth/services/interview.api.js";
import { InterviewContext } from "../interview.context.jsx";
import { useParams } from "react-router";

export const useInterview = () => {
  const context = useContext(InterviewContext);
  const { interviewId } = useParams();

  if (!context) {
    throw new Error("useInterview must within and InterviewProvider");
  }

  const {
    loading,
    setLoading,
    report,
    setReport,
    reports,
    setReports,
    reportsLoading,
    setReportsLoading,
  } = context;

  const genrateReport = async ({
    jobDescription,
    selfDescription,
    resumeFile,
  }) => {
    setLoading(true);
    let response = null;
    try {
      const response = await generateInterviewReport({
        jobDescription,
        selfDescription,
        resumeFile,
      });
      setReport(response.interviewReport);
      return response.interviewReport;
    } catch (err) {
      console.log(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getReportById = async (interviewId) => {
    setLoading(true);
    let response = null;
    try {
      const response = await getInterviewReportById(interviewId);
      setReport(response.interviewReport);
      return response.interviewReport;
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  // const getReports = async () => {
  //     setLoading(true)
  //     let response = null
  //     try{
  //         const response = await getAllInterviewReports()
  //         setReport(response.interviewReports)
  //         return response.interviewReport
  //     } catch(err){
  //         console.log(err)
  //     } finally{
  //         setLoading(false)
  //     }

  // }

  // const getReports = async () => {
  //     setLoading(true)
  //     let response = null
  //     try {
  //         response = await getAllInterviewReports()
  //         setReports(response.interviewReports)
  //     } catch (error) {
  //         console.log(error)
  //     } finally {
  //         setLoading(false)
  //     }

  //     return response.interviewReports
  // }

  const getReports = async () => {
    setReportsLoading(true);

    try {
      const response = await getAllInterviewReports();
      setReports(response.interviewReports ?? []);
    } catch (error) {
      console.error("Failed to fetch previous reports:", error);
      setReports([]);
    } finally {
      setReportsLoading(false);
    }
  };

  // useEffect(() => {
  //   if(interviewId){
  //     getReportById(interviewId)
  //   } else{
  //     getReports()
  //   }
  // }, [interviewId])

  useEffect(() => {
    if (interviewId) {
      getReportById(interviewId);
    }
  }, [interviewId]);

  return {
    loading,
    report,
    reports,
    genrateReport,
    getReportById,
    getReports,
    reportsLoading,
    setReportsLoading,
  };
};
