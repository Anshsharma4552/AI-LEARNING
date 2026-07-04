import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle, XCircle, Trophy } from "lucide-react";
import toast from "react-hot-toast";

import quizService from "../../service/quizService";
import Spinner from "../../components/common/Spinner";

const QuizResultPage = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchResult = async () => {
    try {
      setLoading(true);
      const response = await quizService.getQuizResults(quizId);
      const quizData = response?.data?.data || response?.data || response;
      setQuiz(quizData);
    } catch (error) {
      toast.error(error.message || error.error || "Failed to fetch quiz results.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (quizId) fetchResult();
  }, [quizId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="p-8">
        <p className="text-slate-600">Result not found.</p>
      </div>
    );
  }

  const questions = quiz.questions || [];
  const userAnswers = quiz.userAnswers || [];
  const score = quiz.score || 0;
  const total = quiz.totalQuestions || questions.length || 0;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-5xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8">
          <div className="text-center mb-10">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center mx-auto mb-4">
              <Trophy className="w-8 h-8 text-emerald-600" />
            </div>

            <h1 className="text-2xl font-bold text-slate-900">
              {quiz.title || "Quiz Result"}
            </h1>

            <p className="text-2xl font-bold text-emerald-600 mt-3">
              {score} / {total} correct
            </p>

            <p className="text-slate-500">{percentage}% score</p>
          </div>

          <div className="space-y-6">
            {questions.map((question, index) => {
              const answerObj = userAnswers.find(
                (ans) => ans.questionIndex === index
              );

              const selectedAnswer = answerObj?.selectedAnswer;
              const isCorrect = answerObj?.isCorrect === true;

              return (
                <div
                  key={question._id || index}
                  className={`p-6 rounded-2xl border ${
                    isCorrect
                      ? "border-emerald-200 bg-emerald-50"
                      : "border-red-200 bg-red-50"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    {isCorrect ? (
                      <CheckCircle className="w-6 h-6 text-emerald-600 mt-1" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-600 mt-1" />
                    )}

                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-slate-900">
                        {index + 1}. {question.question}
                      </h3>

                      <p className="mt-4 text-sm">
                        <span className="font-semibold text-slate-700">
                          Your answer:{" "}
                        </span>
                        <span
                          className={
                            isCorrect ? "text-emerald-700" : "text-red-700"
                          }
                        >
                          {selectedAnswer || "Not answered"}
                        </span>
                      </p>

                      {!isCorrect && (
                        <>
                          <p className="mt-2 text-sm">
                            <span className="font-semibold text-slate-700">
                              Correct answer:{" "}
                            </span>
                            <span className="text-emerald-700">
                              {question.correctAnswer}
                            </span>
                          </p>

                          {question.explanation && (
                            <p className="mt-3 text-sm text-slate-700 leading-relaxed">
                              <span className="font-semibold">
                                Explanation:{" "}
                              </span>
                              {question.explanation}
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end mt-8">
            <button
              onClick={() => navigate("/documents")}
              className="px-5 py-3 rounded-xl bg-emerald-600 text-white font-semibold"
            >
              Back to Documents
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizResultPage;