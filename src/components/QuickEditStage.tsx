import React from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { ActivityIndex, InteractiveLesson, KnowledgeSlide, PracticeQuestion } from '../types';

interface QuickEditStageProps {
  lesson: InteractiveLesson;
  activityIndex: ActivityIndex;
  onChangeLesson: (updated: InteractiveLesson) => void;
  onFinishEditing: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const QuickEditStage: React.FC<QuickEditStageProps> = ({
  lesson,
  activityIndex,
  onChangeLesson,
  onFinishEditing,
}) => {
  const updateField = <K extends keyof InteractiveLesson>(key: K, value: InteractiveLesson[K]) => {
    onChangeLesson({ ...lesson, [key]: value });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Quick Edit Top Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-wide text-amber-900">
            Chế độ Chỉnh sửa nhanh · Kiểm chứng nội dung
          </div>
          <p className="text-xs sm:text-sm text-amber-900/90 mt-0.5">
            Mọi thay đổi được lưu tự động. Thầy/cô chỉnh sửa thông tin bài học hoặc nội dung bước hiện tại rồi bấm hoàn tất để trình chiếu.
          </p>
        </div>
        <button
          type="button"
          onClick={onFinishEditing}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Check className="w-4 h-4" />
          <span>Xong · Trình chiếu ngay</span>
        </button>
      </div>

      {/* General Metadata Quick Edit */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
          Thông tin chung của bài giảng
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <label className="md:col-span-6 space-y-1">
            <span className="text-xs font-semibold text-slate-600">Tiêu đề bài giảng</span>
            <input
              type="text"
              value={lesson.title}
              onChange={(e) => updateField('title', e.target.value)}
              className="w-full px-3 py-2 text-sm font-semibold bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white"
            />
          </label>
          <label className="md:col-span-2 space-y-1">
            <span className="text-xs font-semibold text-slate-600">Môn học</span>
            <input
              type="text"
              value={lesson.subject}
              onChange={(e) => updateField('subject', e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white"
            />
          </label>
          <label className="md:col-span-2 space-y-1">
            <span className="text-xs font-semibold text-slate-600">Cấp lớp</span>
            <input
              type="text"
              value={lesson.gradeLevel}
              onChange={(e) => updateField('gradeLevel', e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white"
            />
          </label>
          <label className="md:col-span-2 space-y-1">
            <span className="text-xs font-semibold text-slate-600">Thời lượng</span>
            <input
              type="text"
              value={lesson.duration}
              onChange={(e) => updateField('duration', e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white"
            />
          </label>
        </div>
      </section>

      {/* ACTIVITY 1 EDIT */}
      {activityIndex === 0 && (
        <div className="space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Mục tiêu bài học ({lesson.objectives.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  updateField('objectives', [...lesson.objectives, 'Mục tiêu mới...'])
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Thêm mục tiêu
              </button>
            </div>
            <div className="space-y-2">
              {lesson.objectives.map((obj, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-400 w-6">
                    0{idx + 1}.
                  </span>
                  <input
                    type="text"
                    value={obj}
                    onChange={(e) => {
                      const next = [...lesson.objectives];
                      next[idx] = e.target.value;
                      updateField('objectives', next);
                    }}
                    className="flex-1 px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                  {lesson.objectives.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          'objectives',
                          lesson.objectives.filter((_, i) => i !== idx)
                        )
                      }
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      aria-label="Xóa mục tiêu"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="text-xs font-bold uppercase tracking-wide text-indigo-700">
              Hoạt động 1 · Chỉnh sửa Khởi động
            </div>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-600">Tiêu đề tình huống</span>
              <input
                type="text"
                value={lesson.warmup.hookTitle}
                onChange={(e) =>
                  updateField('warmup', { ...lesson.warmup, hookTitle: e.target.value })
                }
                className="w-full px-3 py-2 text-sm font-semibold bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-600">Mô tả tình huống mở đầu</span>
              <textarea
                rows={3}
                value={lesson.warmup.scenario}
                onChange={(e) =>
                  updateField('warmup', { ...lesson.warmup, scenario: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-600">Câu hỏi dẫn nhập</span>
              <input
                type="text"
                value={lesson.warmup.question}
                onChange={(e) =>
                  updateField('warmup', { ...lesson.warmup, question: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white"
              />
            </label>
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-600">
                Các phương án bình chọn nhanh (phương án A là gợi ý chuẩn)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {lesson.warmup.pollOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-1 rounded bg-slate-100 border border-slate-200">
                      {OPTION_LETTERS[idx]}
                    </span>
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const next = [...lesson.warmup.pollOptions];
                        next[idx] = e.target.value;
                        updateField('warmup', { ...lesson.warmup, pollOptions: next });
                      }}
                      className="flex-1 px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>
                ))}
              </div>
            </div>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-600">Kết luận chốt vấn đề</span>
              <textarea
                rows={2}
                value={lesson.warmup.teacherTakeaway}
                onChange={(e) =>
                  updateField('warmup', { ...lesson.warmup, teacherTakeaway: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white"
              />
            </label>
          </section>
        </div>
      )}

      {/* ACTIVITY 2 EDIT: SLIDES & KNOWLEDGE BOXES */}
      {activityIndex === 1 && (
        <div className="space-y-5">
          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wide text-indigo-700">
                Hoạt động 2 · Chỉnh sửa Slide & Hộp kiến thức
              </span>
              <button
                type="button"
                onClick={() => {
                  const newSlide: KnowledgeSlide = {
                    id: `slide-${Date.now()}`,
                    title: `Slide mới ${lesson.knowledge.slides.length + 1}`,
                    summary: 'Tóm tắt ngắn gọn nội dung slide...',
                    keyPoints: ['Ý chính 1', 'Ý chính 2'],
                    example: 'Ví dụ minh họa...',
                    knowledgeBoxes: [
                      {
                        id: `box-${Date.now()}`,
                        label: 'Ghi nhớ',
                        title: 'Khái niệm trọng tâm',
                        content: 'Nội dung giải thích chi tiết trong hộp kiến thức đóng/mở.',
                      },
                    ],
                  };
                  updateField('knowledge', {
                    ...lesson.knowledge,
                    slides: [...lesson.knowledge.slides, newSlide],
                  });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Thêm Slide mới
              </button>
            </div>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-600">Tổng quan mạch kiến thức</span>
              <input
                type="text"
                value={lesson.knowledge.overview}
                onChange={(e) =>
                  updateField('knowledge', { ...lesson.knowledge, overview: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white"
              />
            </label>
          </section>

          {lesson.knowledge.slides.map((slide, sIdx) => (
            <section
              key={slide.id}
              className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <span className="font-mono text-xs font-bold text-indigo-700">
                  SLIDE {sIdx + 1}
                </span>
                {lesson.knowledge.slides.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateField('knowledge', {
                        ...lesson.knowledge,
                        slides: lesson.knowledge.slides.filter((s) => s.id !== slide.id),
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Xóa Slide này
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-600">Tiêu đề Slide</span>
                  <input
                    type="text"
                    value={slide.title}
                    onChange={(e) => {
                      const nextSlides = lesson.knowledge.slides.map((s) =>
                        s.id === slide.id ? { ...s, title: e.target.value } : s
                      );
                      updateField('knowledge', { ...lesson.knowledge, slides: nextSlides });
                    }}
                    className="w-full px-3 py-2 text-sm font-bold bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-600">Tóm tắt ngắn</span>
                  <input
                    type="text"
                    value={slide.summary}
                    onChange={(e) => {
                      const nextSlides = lesson.knowledge.slides.map((s) =>
                        s.id === slide.id ? { ...s, summary: e.target.value } : s
                      );
                      updateField('knowledge', { ...lesson.knowledge, slides: nextSlides });
                    }}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-600">
                    Các gạch đầu dòng trên Slide (mỗi dòng 1 ý)
                  </span>
                  <textarea
                    rows={3}
                    value={slide.keyPoints.join('\n')}
                    onChange={(e) => {
                      const pts = e.target.value.split('\n');
                      const nextSlides = lesson.knowledge.slides.map((s) =>
                        s.id === slide.id ? { ...s, keyPoints: pts } : s
                      );
                      updateField('knowledge', { ...lesson.knowledge, slides: nextSlides });
                    }}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-600">Ví dụ minh họa</span>
                  <input
                    type="text"
                    value={slide.example}
                    onChange={(e) => {
                      const nextSlides = lesson.knowledge.slides.map((s) =>
                        s.id === slide.id ? { ...s, example: e.target.value } : s
                      );
                      updateField('knowledge', { ...lesson.knowledge, slides: nextSlides });
                    }}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </label>
              </div>

              {/* Knowledge Boxes inside Slide */}
              <div className="pt-3 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-600">
                    Hộp kiến thức đóng/mở ({slide.knowledgeBoxes.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const nextSlides = lesson.knowledge.slides.map((s) =>
                        s.id === slide.id
                          ? {
                              ...s,
                              knowledgeBoxes: [
                                ...s.knowledgeBoxes,
                                {
                                  id: `box-${Date.now()}`,
                                  label: 'Mở rộng',
                                  title: 'Tiêu đề hộp kiến thức',
                                  content: 'Nội dung chi tiết...',
                                },
                              ],
                            }
                          : s
                      );
                      updateField('knowledge', { ...lesson.knowledge, slides: nextSlides });
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Thêm Hộp kiến thức
                  </button>
                </div>

                {slide.knowledgeBoxes.map((box) => (
                  <div
                    key={box.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={box.label}
                        onChange={(e) => {
                          const nextSlides = lesson.knowledge.slides.map((s) =>
                            s.id === slide.id
                              ? {
                                  ...s,
                                  knowledgeBoxes: s.knowledgeBoxes.map((b) =>
                                    b.id === box.id ? { ...b, label: e.target.value } : b
                                  ),
                                }
                              : s
                          );
                          updateField('knowledge', { ...lesson.knowledge, slides: nextSlides });
                        }}
                        placeholder="Nhãn (vd: Công thức)"
                        className="w-32 px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-lg"
                      />
                      <input
                        type="text"
                        value={box.title}
                        onChange={(e) => {
                          const nextSlides = lesson.knowledge.slides.map((s) =>
                            s.id === slide.id
                              ? {
                                  ...s,
                                  knowledgeBoxes: s.knowledgeBoxes.map((b) =>
                                    b.id === box.id ? { ...b, title: e.target.value } : b
                                  ),
                                }
                              : s
                          );
                          updateField('knowledge', { ...lesson.knowledge, slides: nextSlides });
                        }}
                        placeholder="Tiêu đề hộp"
                        className="flex-1 min-w-[180px] px-2.5 py-1.5 text-xs font-bold bg-white border border-slate-300 rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const nextSlides = lesson.knowledge.slides.map((s) =>
                            s.id === slide.id
                              ? {
                                  ...s,
                                  knowledgeBoxes: s.knowledgeBoxes.filter((b) => b.id !== box.id),
                                }
                              : s
                          );
                          updateField('knowledge', { ...lesson.knowledge, slides: nextSlides });
                        }}
                        className="p-1.5 rounded text-slate-400 hover:text-rose-600 cursor-pointer"
                        aria-label="Xóa hộp kiến thức"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={box.content}
                      onChange={(e) => {
                        const nextSlides = lesson.knowledge.slides.map((s) =>
                          s.id === slide.id
                            ? {
                                ...s,
                                knowledgeBoxes: s.knowledgeBoxes.map((b) =>
                                  b.id === box.id ? { ...b, content: e.target.value } : b
                                ),
                              }
                            : s
                        );
                        updateField('knowledge', { ...lesson.knowledge, slides: nextSlides });
                      }}
                      className="w-full px-2.5 py-1.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* ACTIVITY 3 EDIT: PRACTICE QUIZ */}
      {activityIndex === 2 && (
        <div className="space-y-5">
          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wide text-indigo-700">
                Hoạt động 3 · Chỉnh sửa Trắc nghiệm ({lesson.practice.questions.length} câu)
              </span>
              <button
                type="button"
                onClick={() => {
                  const newQ: PracticeQuestion = {
                    id: `q-${Date.now()}`,
                    question: 'Nội dung câu hỏi mới...',
                    options: ['Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D'],
                    correctIndex: 0,
                    hint: 'Gợi ý suy luận...',
                    explanation: 'Giải thích vì sao đáp án đúng...',
                  };
                  updateField('practice', {
                    ...lesson.practice,
                    questions: [...lesson.practice.questions, newQ],
                  });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Thêm câu hỏi
              </button>
            </div>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-600">Hướng dẫn làm bài</span>
              <input
                type="text"
                value={lesson.practice.instructions}
                onChange={(e) =>
                  updateField('practice', { ...lesson.practice, instructions: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
              />
            </label>
          </section>

          {lesson.practice.questions.map((q, qIdx) => (
            <section
              key={q.id}
              className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-indigo-700">
                  CÂU {qIdx + 1}
                </span>
                {lesson.practice.questions.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateField('practice', {
                        ...lesson.practice,
                        questions: lesson.practice.questions.filter((item) => item.id !== q.id),
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Xóa câu hỏi
                  </button>
                )}
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-600">Nội dung câu hỏi</span>
                <textarea
                  rows={2}
                  value={q.question}
                  onChange={(e) => {
                    const nextQs = lesson.practice.questions.map((item) =>
                      item.id === q.id ? { ...item, question: e.target.value } : item
                    );
                    updateField('practice', { ...lesson.practice, questions: nextQs });
                  }}
                  className="w-full px-3 py-2 text-sm font-semibold bg-slate-50 border border-slate-300 rounded-lg"
                />
              </label>

              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-600">
                  4 lựa chọn & Đánh dấu đáp án đúng
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIdx) => {
                    const isRight = q.correctIndex === optIdx;
                    return (
                      <div
                        key={optIdx}
                        className={`flex items-center gap-2 p-2 rounded-lg border ${
                          isRight
                            ? 'bg-emerald-50 border-emerald-300'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            const nextQs = lesson.practice.questions.map((item) =>
                              item.id === q.id ? { ...item, correctIndex: optIdx } : item
                            );
                            updateField('practice', { ...lesson.practice, questions: nextQs });
                          }}
                          className={`font-mono text-xs font-bold px-2.5 py-1 rounded cursor-pointer ${
                            isRight
                              ? 'bg-emerald-600 text-white'
                              : 'bg-white border border-slate-300 text-slate-700'
                          }`}
                          title="Chọn làm đáp án đúng"
                        >
                          {OPTION_LETTERS[optIdx]}
                        </button>
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => {
                            const nextOpts = [...q.options] as [string, string, string, string];
                            nextOpts[optIdx] = e.target.value;
                            const nextQs = lesson.practice.questions.map((item) =>
                              item.id === q.id ? { ...item, options: nextOpts } : item
                            );
                            updateField('practice', { ...lesson.practice, questions: nextQs });
                          }}
                          className="flex-1 px-2.5 py-1.5 text-sm bg-white border border-slate-200 rounded"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-600">Gợi ý tư duy</span>
                  <input
                    type="text"
                    value={q.hint}
                    onChange={(e) => {
                      const nextQs = lesson.practice.questions.map((item) =>
                        item.id === q.id ? { ...item, hint: e.target.value } : item
                      );
                      updateField('practice', { ...lesson.practice, questions: nextQs });
                    }}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-600">Giải thích đáp án</span>
                  <input
                    type="text"
                    value={q.explanation}
                    onChange={(e) => {
                      const nextQs = lesson.practice.questions.map((item) =>
                        item.id === q.id ? { ...item, explanation: e.target.value } : item
                      );
                      updateField('practice', { ...lesson.practice, questions: nextQs });
                    }}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </label>
              </div>
            </section>
          ))}
        </div>
      )}

      {/* ACTIVITY 4 EDIT: APPLICATION */}
      {activityIndex === 3 && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="text-xs font-bold uppercase tracking-wide text-indigo-700">
            Hoạt động 4 · Chỉnh sửa Vận dụng
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-600">Tên nhiệm vụ thực tiễn</span>
            <input
              type="text"
              value={lesson.application.taskTitle}
              onChange={(e) =>
                updateField('application', { ...lesson.application, taskTitle: e.target.value })
              }
              className="w-full px-3 py-2 text-sm font-bold bg-slate-50 border border-slate-300 rounded-lg"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-600">Bối cảnh / Yêu cầu nhiệm vụ</span>
            <textarea
              rows={3}
              value={lesson.application.scenario}
              onChange={(e) =>
                updateField('application', { ...lesson.application, scenario: e.target.value })
              }
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-600">Sản phẩm đầu ra kỳ vọng</span>
            <input
              type="text"
              value={lesson.application.deliverable}
              onChange={(e) =>
                updateField('application', { ...lesson.application, deliverable: e.target.value })
              }
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-600">
              Tiêu chí đánh giá (mỗi dòng 1 tiêu chí)
            </span>
            <textarea
              rows={4}
              value={lesson.application.rubricChecklist.join('\n')}
              onChange={(e) =>
                updateField('application', {
                  ...lesson.application,
                  rubricChecklist: e.target.value.split('\n'),
                })
              }
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-600">Câu hỏi mở rộng cuối bài</span>
            <input
              type="text"
              value={lesson.application.reflectionPrompt}
              onChange={(e) =>
                updateField('application', {
                  ...lesson.application,
                  reflectionPrompt: e.target.value,
                })
              }
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
            />
          </label>
        </section>
      )}
    </div>
  );
};
