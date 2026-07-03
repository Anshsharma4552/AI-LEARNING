import React, { useEffect, useState } from "react";
import { Brain, FileText, Star, Clock, Search } from "lucide-react";
import moment from "moment";
import toast from "react-hot-toast";

import flashcardService from "../../service/flashcardService";
import Spinner from "../../components/common/spinner";

const FlashcardListPage = () => {
  const [sets, setSets] = useState([]);
  const [filteredSets, setFilteredSets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchFlashcards = async () => {
    try {
      setLoading(true);
      const response = await flashcardService.getAllFlashcardSets();
      setSets(response?.data || []);
      setFilteredSets(response?.data || []);
    } catch (error) {
      toast.error("Failed to fetch flashcards.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlashcards();
  }, []);

  useEffect(() => {
    const query = search.toLowerCase();

    const filtered = sets.filter((set) =>
      `${set.title || ""} ${set.documentId?.title || ""}`
        .toLowerCase()
        .includes(query)
    );

    setFilteredSets(filtered);
  }, [search, sets]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white/80 backdrop-blur-xl border border-slate-200/60 rounded-3xl shadow-xl shadow-slate-200/50 p-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-8">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center">
                <Brain className="w-7 h-7 text-emerald-600" />
              </div>

              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  Flashcards
                </h1>
                <p className="text-sm text-slate-500">
                  Review all your AI-generated flashcard sets.
                </p>
              </div>
            </div>

            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search flashcards..."
                className="w-full rounded-xl border border-slate-300 pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {filteredSets.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-slate-300 rounded-2xl">
              <Brain className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="font-semibold text-slate-800">
                No flashcard sets found
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Generate flashcards from any document to see them here.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredSets.map((set) => {
                const totalCards = set.cards?.length || 0;
                const starredCards =
                  set.cards?.filter((card) => card.isStarred)?.length || 0;

                return (
                  <div
                    key={set._id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 hover:shadow-lg transition"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="w-11 h-11 rounded-xl bg-emerald-100 flex items-center justify-center">
                        <Brain className="w-5 h-5 text-emerald-600" />
                      </div>

                      <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700">
                        {totalCards} cards
                      </span>
                    </div>

                    <h3 className="mt-5 text-lg font-semibold text-slate-900 line-clamp-2">
                      {set.title || "Untitled Flashcard Set"}
                    </h3>

                    <div className="mt-4 space-y-2 text-sm text-slate-500">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-slate-400" />
                        <span>
                          {set.documentId?.title || "Unknown document"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <span>{starredCards} important cards</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-400" />
                        <span>
                          {set.createdAt
                            ? moment(set.createdAt).fromNow()
                            : "Recently created"}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FlashcardListPage;