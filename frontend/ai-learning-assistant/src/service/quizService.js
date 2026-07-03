import axiosInstance from "../utils/axiosinstance";
import { API_PATHS } from "../utils/apiPath";

// Get all quizzes for a document
const getQuizzesForDocument = async (documentId) => {
    try {
        const response = await axiosInstance.get(
            API_PATHS.QUIZZES.GET_QUIZZES_FOR_DOC(documentId)
        );

        return response.data;
    } catch (error) {
        throw (
            error.response?.data || {
                message: "Failed to fetch quizzes",
            }
        );
    }
};

// Get single quiz
const getQuizById = async (quizId) => {
    try {
        const response = await axiosInstance.get(
            API_PATHS.QUIZZES.GET_QUIZ_BY_ID(quizId)
        );

        return response.data;
    } catch (error) {
        throw (
            error.response?.data || {
                message: "Failed to fetch quiz",
            }
        );
    }
};

// Submit quiz
const submitQuiz = async (quizId, userAnswers) => {
    try {
        const response = await axiosInstance.post(
            API_PATHS.QUIZZES.SUBMIT_QUIZ(quizId),
            {
                userAnswers,
            }
        );

        return response.data;
    } catch (error) {
        throw (
            error.response?.data || {
                message: "Failed to submit quiz",
            }
        );
    }
};

// Get quiz result
const getQuizResults = async (quizId) => {
    try {
        const response = await axiosInstance.get(
            API_PATHS.QUIZZES.GET_QUIZ_RESULTS(quizId)
        );

        return response.data;
    } catch (error) {
        throw (
            error.response?.data || {
                message: "Failed to fetch quiz results",
            }
        );
    }
};

// Delete quiz
const deleteQuiz = async (quizId) => {
    try {
        const response = await axiosInstance.delete(
            API_PATHS.QUIZZES.DELETE_QUIZ(quizId)
        );

        return response.data;
    } catch (error) {
        throw (
            error.response?.data || {
                message: "Failed to delete quiz",
            }
        );
    }
};

const quizService = {
    getQuizzesForDocument,
    getQuizById,
    submitQuiz,
    getQuizResults,
    deleteQuiz,
};

export default quizService;