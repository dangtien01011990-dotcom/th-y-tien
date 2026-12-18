import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardCheck,
  Eye,
  HelpCircle,
  Lightbulb,
  MessageSquare,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react';
import { ActivityIndex, InteractiveLesson } from '../types';

interface ActivityStageProps {
  lesson: InteractiveLesson;
  activityIndex: ActivityIndex;
  teacherNote: string;
  onChangeTeacherNote: (note: string) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const ActivityStage: React.FC<ActivityStageProps> = ({
  lesson,
  activityIndex,
  teacherNote,
  onChangeTeacherNote,
}) => {
  // Activity 1: Warmup
  const [selectedPollIdx, setSelectedPollIdx] = useState<number | null>(null);
  const [showTakeaway, setShowTakeaway] = useState<boolean>(false);

  // Activity 2: Short slides & collapsible knowledge boxes
  const [slideIdx, setSlideIdx] = useState<number>(0);
  const [openBoxes, setOpenBoxes] = useState<Record<string, boolean>>({});

  // Activity 3: Self-grading interactive quiz
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [hintsOpen, setHintsOpen] = useState<Record<string, boolean>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);

  // Activity 4: Rubric checklist
  const [checkedRubric, setCheckedRubric] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setSelectedPollIdx(null);
    setShowTakeaway(false);
    setSlideIdx(0);
    setOpenBoxes({});
    setAnswers({});
    setHintsOpen({});
    setQuizSubmitted(false);
    setCheckedRubric({});
  }, [lesson.id]);

  // ============================================================================
  // HOẠT ĐỘNG 1: KHỞI ĐỘNG
  // ============================================================================
  if (activityIndex === 0) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-indigo-700">
            <Target className="w-4 h-4" />
            <span>Mục tiêu bài học</span>
          </div>
          <ul className="space-y-2 text-slate-700">
            {lesson.objectives.map((obj, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="font-mono text-xs font-bold text-indigo-600 mt-1 shrink-0">
                  0{idx + 1}.
                </span>
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Hoạt động 1 · Khởi động
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 text-balance">
              {lesson.warmup.hookTitle}
            </h3>
            <p className="text-slate-700 leading-relaxed">{lesson.warmup.scenario}</p>
          </div>

          <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wide text-indigo-800">
              Câu hỏi dẫn nhập cho cả lớp
            </div>
            <p className="font-semibold text-slate-900">{lesson.warmup.question}</p>
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Bình chọn nhanh dự đoán của học sinh
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {lesson.warmup.pollOptions.map((opt, idx) => {
                const picked = selectedPollIdx === idx;
                const bestReveal = showTakeaway && idx === 0;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedPollIdx(idx)}
                    className={`text-left p-3.5 rounded-xl border transition-colors flex items-start gap-2.5 cursor-pointer ${
                      bestReveal
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                        : picked
                        ? 'bg-indigo-50 border-indigo-400 text-indigo-950'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-800'
                    }`}
                  >
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-white border border-slate-200 shrink-0">
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="font-medium leading-snug">{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-1 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowTakeaway((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>{showTakeaway ? 'Ẩn chốt dẫn dắt' : 'Chốt vấn đề vào bài mới'}</span>
            </button>
          </div>

          {showTakeaway && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-1">
              <div className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                Kết luận dẫn dắt
              </div>
              <p className="leading-relaxed">{lesson.warmup.teacherTakeaway}</p>
            </div>
          )}
        </section>
      </div>
    );
  }

  // ============================================================================
  // HOẠT ĐỘNG 2: KHÁM PHÁ KIẾN THỨC (SLIDE NGẮN + HỘP KIẾN THỨC ĐÓNG/MỞ)
  // ============================================================================
  if (activityIndex === 1) {
    const slides = lesson.knowledge.slides;
    const safeSlideIdx = Math.min(slideIdx, Math.max(0, slides.length - 1));
    const currentSlide = slides[safeSlideIdx];

    const allBoxesOnSlideOpen =
      currentSlide &&
      currentSlide.knowledgeBoxes.length > 0 &&
      currentSlide.knowledgeBoxes.every((b) => Boolean(openBoxes[b.id]));

    const toggleAllBoxesOnSlide = () => {
      if (!currentSlide) return;
      const target = !allBoxesOnSlideOpen;
      setOpenBoxes((prev) => {
        const next = { ...prev };
        for (const box of currentSlide.knowledgeBoxes) {
          next[box.id] = target;
        }
        return next;
      });
    };

    return (
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Slide Overview & Controls */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Hoạt động 2 · Khám phá kiến thức
            </div>
            <p className="text-sm text-slate-700 mt-1">{lesson.knowledge.overview}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={safeSlideIdx === 0}
              onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Slide trước</span>
            </button>
            <span className="font-mono text-xs font-bold text-slate-700 px-2">
              {safeSlideIdx + 1} / {slides.length}
            </span>
            <button
              type="button"
              disabled={safeSlideIdx >= slides.length - 1}
              onClick={() => setSlideIdx((i) => Math.min(slides.length - 1, i + 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
            >
              <span>Slide sau</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Slide Index Selector */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSlideIdx(idx)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                idx === safeSlideIdx
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              Slide {idx + 1}: {s.title}
            </button>
          ))}
        </div>

        {/* Active Short Slide Card */}
        {currentSlide && (
          <article className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-6">
            <div className="space-y-2 border-b border-slate-100 pb-4">
              <div className="text-xs font-mono font-bold text-indigo-700">
                SLIDE {safeSlideIdx + 1} / {slides.length}
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 text-balance">
                {currentSlide.title}
              </h3>
              <p className="text-slate-700 leading-relaxed">{currentSlide.summary}</p>
            </div>

            {/* Key bullets */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Nội dung trình chiếu cốt lõi
              </div>
              <ul className="space-y-2.5">
                {currentSlide.keyPoints.map((pt, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-800"
                  >
                    <span className="font-mono text-xs font-bold text-indigo-600 mt-0.5 shrink-0">
                      0{idx + 1}
                    </span>
                    <span className="leading-relaxed">{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Example */}
            {currentSlide.example && (
              <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200 space-y-1">
                <div className="text-xs font-bold uppercase tracking-wide text-sky-800">
                  Ví dụ minh họa
                </div>
                <p className="text-slate-800 leading-relaxed">{currentSlide.example}</p>
              </div>
            )}

            {/* Collapsible Knowledge Boxes (Hộp kiến thức đóng/mở) */}
            {currentSlide.knowledgeBoxes.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
                    <BookOpen className="w-4 h-4 text-indigo-600" />
                    <span>Hộp kiến thức đóng/mở ({currentSlide.knowledgeBoxes.length})</span>
                  </div>
                  <button
                    type="button"
                    onClick={toggleAllBoxesOnSlide}
                    className="text-xs font-semibold text-indigo-700 hover:underline cursor-pointer"
                  >
                    {allBoxesOnSlideOpen ? 'Thu gọn tất cả' : 'Mở tất cả hộp kiến thức'}
                  </button>
                </div>

                <div className="space-y-2.5">
                  {currentSlide.knowledgeBoxes.map((box) => {
                    const isOpen = Boolean(openBoxes[box.id]);
                    return (
                      <div
                        key={box.id}
                        className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden"
                      >
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() =>
                            setOpenBoxes((prev) => ({ ...prev, [box.id]: !prev[box.id] }))
                          }
                          className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-indigo-700 mr-2">
                              {box.label} ·
                            </span>
                            <span className="font-bold text-slate-900">{box.title}</span>
                          </div>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 shrink-0">
                            <span>{isOpen ? 'Thu gọn' : 'Mở xem'}</span>
                            {isOpen ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </span>
                        </button>
                        {isOpen && (
                          <div className="px-4 pb-4 pt-2 border-t border-slate-200 bg-white text-slate-700 leading-relaxed">
                            {box.content}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </article>
        )}
      </div>
    );
  }

  // ============================================================================
  // HOẠT ĐỘNG 3: LUYỆN TẬP (TRẮC NGHIỆM TƯƠNG TÁC TỰ CHẤM & GIẢI THÍCH)
  // ============================================================================
  if (activityIndex === 2) {
    const questions = lesson.practice.questions;
    const answeredCount = Object.keys(answers).length;
    const correctCount = questions.filter((q) => answers[q.id] === q.correctIndex).length;
    const scorePercent =
      questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

    return (
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Hoạt động 3 · Luyện tập trắc nghiệm tự chấm
            </div>
            <p className="text-sm text-slate-700 mt-0.5">{lesson.practice.instructions}</p>
            <div className="text-xs font-mono text-slate-500 mt-1">
              Đã chọn: {answeredCount}/{questions.length} câu
              {quizSubmitted
                ? ` · Kết quả: ${correctCount}/${questions.length} câu đúng (${scorePercent}%)`
                : ''}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setQuizSubmitted(true)}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              Chấm điểm & Giải thích
            </button>
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setHintsOpen({});
                setQuizSubmitted(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Làm lại</span>
            </button>
          </div>
        </div>

        {questions.map((q, qIdx) => {
          const picked = answers[q.id];
          const isCorrect = picked === q.correctIndex;
          const hintVisible = Boolean(hintsOpen[q.id]);

          return (
            <article
              key={q.id}
              className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <h4 className="font-bold text-slate-900 leading-snug">
                  Câu {qIdx + 1}: {q.question}
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    setHintsOpen((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 shrink-0 cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                  <span>{hintVisible ? 'Ẩn gợi ý' : 'Gợi ý'}</span>
                </button>
              </div>

              {hintVisible && (
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-950 flex items-start gap-2">
                  <HelpCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>{q.hint}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const chosen = picked === optIdx;
                  const rightChoice = optIdx === q.correctIndex;
                  let style =
                    'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100';
                  if (quizSubmitted) {
                    if (rightChoice) {
                      style =
                        'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold';
                    } else if (chosen && !rightChoice) {
                      style = 'bg-rose-50 border-rose-400 text-rose-950';
                    }
                  } else if (chosen) {
                    style =
                      'bg-indigo-50 border-indigo-400 text-indigo-950 font-semibold';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => {
                        if (quizSubmitted) return;
                        setAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                      }}
                      className={`text-left p-3.5 rounded-xl border transition-colors flex items-start gap-2.5 cursor-pointer ${style}`}
                    >
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-white border border-slate-200 shrink-0">
                        {OPTION_LETTERS[optIdx]}
                      </span>
                      <span className="leading-snug">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {quizSubmitted && (
                <div
                  className={`p-3.5 rounded-xl border text-sm flex items-start gap-2.5 ${
                    isCorrect
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <span className="font-bold">
                      {isCorrect
                        ? 'Chính xác!'
                        : `Đáp án đúng: ${OPTION_LETTERS[q.correctIndex]}.`}
                    </span>{' '}
                    <span>{q.explanation}</span>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    );
  }

  // ============================================================================
  // HOẠT ĐỘNG 4: VẬN DỤNG
  // ============================================================================
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="text-xs font-bold uppercase tracking-wide text-indigo-700">
          Hoạt động 4 · Vận dụng thực tiễn
        </div>
        <h3 className="text-lg sm:text-xl font-bold text-slate-900">
          {lesson.application.taskTitle}
        </h3>
        <p className="text-slate-700 leading-relaxed">{lesson.application.scenario}</p>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
          <span className="font-bold text-slate-900">Sản phẩm đầu ra kỳ vọng: </span>
          <span className="text-slate-700">{lesson.application.deliverable}</span>
        </div>

        {lesson.application.reflectionPrompt && (
          <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200 flex items-start gap-2.5">
            <MessageSquare className="w-4 h-4 text-indigo-700 shrink-0 mt-1" />
            <div>
              <div className="text-xs font-bold uppercase tracking-wide text-indigo-800">
                Câu hỏi mở rộng / Tự chiêm nghiệm
              </div>
              <p className="text-slate-800 mt-0.5">{lesson.application.reflectionPrompt}</p>
            </div>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
            <ClipboardCheck className="w-4 h-4 text-teal-600" />
            <span>Tiêu chí đánh giá sản phẩm (Checklist)</span>
          </div>
          <div className="space-y-2.5">
            {lesson.application.rubricChecklist.map((item, idx) => {
              const checked = Boolean(checkedRubric[idx]);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    setCheckedRubric((prev) => ({ ...prev, [idx]: !prev[idx] }))
                  }
                  className={`w-full text-left p-3 rounded-lg border flex items-start gap-2.5 transition-colors cursor-pointer ${
                    checked
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      checked ? 'text-emerald-600' : 'text-slate-300'
                    }`}
                  />
                  <span>{item}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3">
          <label
            htmlFor="studio-teacher-note"
            className="block text-xs font-bold uppercase tracking-wide text-slate-600"
          >
            Ghi chú điều chỉnh của giáo viên (tự lưu)
          </label>
          <textarea
            id="studio-teacher-note"
            rows={6}
            value={teacherNote}
            onChange={(e) => onChangeTeacherNote(e.target.value)}
            placeholder="Ghi chú ví dụ bổ sung, dặn dò bài tập về nhà hoặc điểm học sinh thường thắc mắc..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
          />
        </section>
      </div>
    </div>
  );
};
