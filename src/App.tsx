import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FolderPlus,
  Maximize2,
  Minimize2,
  Minus,
  Pencil,
  Plus,
} from 'lucide-react';
import { ActivityStage } from './components/ActivityStage';
import { InputStudioModal } from './components/InputStudioModal';
import { QuickEditStage } from './components/QuickEditStage';
import { SAMPLE_PRESETS } from './data/samples';
import { ActivityIndex, InteractiveLesson } from './types';

const STORAGE_LESSONS = 'ai_lesson_studio_lessons_v1';
const STORAGE_NOTES = 'ai_lesson_studio_notes_v1';

const ACTIVITIES: { index: ActivityIndex; label: string; shortLabel: string }[] = [
  { index: 0, label: '1. Khởi động', shortLabel: 'Khởi động' },
  { index: 1, label: '2. Khám phá kiến thức', shortLabel: 'Khám phá' },
  { index: 2, label: '3. Luyện tập', shortLabel: 'Luyện tập' },
  { index: 3, label: '4. Vận dụng', shortLabel: 'Vận dụng' },
];

function playTimerChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.55);
  } catch {
    // Ignore audio context block
  }
}

export default function App() {
  const [savedLessons, setSavedLessons] = useState<InteractiveLesson[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_LESSONS);
      if (raw) {
        const parsed = JSON.parse(raw) as InteractiveLesson[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore invalid cache
    }
    return SAMPLE_PRESETS.map((s) => s.lesson);
  });

  const [activeLessonId, setActiveLessonId] = useState<string>(() => savedLessons[0]?.id || '');
  const [activityIndex, setActivityIndex] = useState<ActivityIndex>(0);
  const [studioOpen, setStudioOpen] = useState<boolean>(false);
  const [isQuickEditing, setIsQuickEditing] = useState<boolean>(false);

  // Teacher Presentation Controls
  const [fontScalePct, setFontScalePct] = useState<number>(100);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Countdown Timer
  const [timerMinutesInput, setTimerMinutesInput] = useState<number>(3);
  const [secondsLeft, setSecondsLeft] = useState<number>(180);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [timerFinished, setTimerFinished] = useState<boolean>(false);

  // Per-lesson teacher notes
  const [teacherNotes, setTeacherNotes] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_NOTES);
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LESSONS, JSON.stringify(savedLessons));
    } catch {
      // Ignore quota
    }
  }, [savedLessons]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NOTES, JSON.stringify(teacherNotes));
    } catch {
      // Ignore quota
    }
  }, [teacherNotes]);

  const activeLesson = useMemo(
    () => savedLessons.find((l) => l.id === activeLessonId) || savedLessons[0],
    [savedLessons, activeLessonId]
  );

  const stageScrollRef = useRef<HTMLDivElement | null>(null);

  const scrollToTop = () => {
    stageScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Timer tick
  useEffect(() => {
    if (!timerRunning) return;
    if (secondsLeft <= 0) {
      setTimerRunning(false);
      setTimerFinished(true);
      playTimerChime();
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setTimerFinished(true);
          playTimerChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, secondsLeft]);

  const handleToggleTimer = () => {
    setTimerFinished(false);
    if (secondsLeft === 0) {
      const mins = Math.max(1, Math.min(99, timerMinutesInput || 1));
      setSecondsLeft(mins * 60);
      setTimerRunning(true);
      return;
    }
    setTimerRunning((r) => !r);
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setTimerFinished(false);
    const mins = Math.max(0, Math.min(99, timerMinutesInput || 0));
    setSecondsLeft(mins * 60);
  };

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore iframe fullscreen restrictions
    }
  };

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Keyboard shortcuts for activities
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (studioOpen) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        setActivityIndex((idx) => Math.min(3, idx + 1) as ActivityIndex);
      } else if (e.key === 'ArrowLeft') {
        setActivityIndex((idx) => Math.max(0, idx - 1) as ActivityIndex);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [studioOpen]);

  const formattedTimer = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60
  ).padStart(2, '0')}`;

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-slate-100 text-slate-800">
      {/* TOP NAVIGATION & PRESENTATION BAR */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-4 shrink-0 z-20">
        {/* Zone 1: Brand */}
        <div className="flex items-center gap-3">
          <span className="font-bold text-slate-900 text-base sm:text-lg tracking-tight whitespace-nowrap shrink-0">
            AI Lesson Studio
          </span>
        </div>

        {/* Zone 2: Presentation Tools */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Countdown Timer */}
          <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1">
            <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <input
              type="number"
              min={0}
              max={99}
              value={timerMinutesInput}
              onChange={(e) => {
                const v = Math.max(0, Math.min(99, Number(e.target.value) || 0));
                setTimerMinutesInput(v);
                if (!timerRunning) {
                  setSecondsLeft(v * 60);
                  setTimerFinished(false);
                }
              }}
              aria-label="Số phút đếm ngược"
              className="w-10 text-center text-xs sm:text-sm font-mono font-bold bg-white border border-slate-300 rounded px-1 py-0.5"
            />
            <span className="text-xs text-slate-500">p</span>
            <span
              className={`font-mono font-bold text-sm min-w-[46px] text-center ${
                secondsLeft === 0 ? 'text-rose-600' : 'text-indigo-700'
              }`}
            >
              {formattedTimer}
            </span>
            <button
              type="button"
              onClick={handleToggleTimer}
              className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1 rounded font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {timerRunning ? 'Tạm dừng' : 'Chạy'}
            </button>
            <button
              type="button"
              onClick={handleResetTimer}
              className="text-xs bg-slate-200 hover:bg-slate-300 text-slate-700 px-2 py-1 rounded font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Đặt lại
            </button>
          </div>

          {/* Font size increase / decrease */}
          <div className="flex items-center bg-slate-100 border border-slate-200 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setFontScalePct((p) => Math.max(90, p - 10))}
              disabled={fontScalePct <= 90}
              className="p-1.5 rounded-md hover:bg-white text-slate-700 disabled:opacity-40 cursor-pointer"
              title="Giảm cỡ chữ"
              aria-label="Giảm cỡ chữ"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-xs font-mono font-semibold text-slate-700 whitespace-nowrap">
              Cỡ chữ {fontScalePct}%
            </span>
            <button
              type="button"
              onClick={() => setFontScalePct((p) => Math.min(150, p + 10))}
              disabled={fontScalePct >= 150}
              className="p-1.5 rounded-md hover:bg-white text-slate-700 disabled:opacity-40 cursor-pointer"
              title="Tăng cỡ chữ"
              aria-label="Tăng cỡ chữ"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span>{isFullscreen ? 'Thu gọn' : 'Trình chiếu'}</span>
          </button>

          {/* Zone 3: Primary CTA to create/import any lesson */}
          <button
            type="button"
            onClick={() => setStudioOpen(true)}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FolderPlus className="w-4 h-4" />
            <span>Nhập tài liệu / Đổi bài</span>
          </button>
        </div>
      </header>

      {/* Timer expired notice */}
      {timerFinished && (
        <div
          role="status"
          className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 py-2 flex items-center justify-between gap-3 text-xs sm:text-sm text-amber-950 shrink-0"
        >
          <div className="flex items-center gap-2 font-semibold">
            <Bell className="w-4 h-4 text-amber-700 shrink-0" />
            <span>Đã hết thời gian đếm ngược ({timerMinutesInput} phút).</span>
          </div>
          <button
            type="button"
            onClick={() => setTimerFinished(false)}
            className="text-xs font-bold text-amber-900 hover:underline cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}

      {/* LESSON HEADER & 4 PEDAGOGICAL ACTIVITY TABS */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 pt-4 pb-3 shrink-0">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            {/* Clean unboxed metadata */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
              <span className="font-semibold text-indigo-700">{activeLesson.subject}</span>
              <span aria-hidden="true">·</span>
              <span>{activeLesson.gradeLevel}</span>
              <span aria-hidden="true">·</span>
              <span>{activeLesson.duration}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate max-w-[320px]">{activeLesson.sourceName}</span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 hidden sm:inline">
                Thư viện: {savedLessons.length} bài
              </span>
              <button
                type="button"
                onClick={() => setIsQuickEditing((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isQuickEditing
                    ? 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700'
                    : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                }`}
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>{isQuickEditing ? 'Xong · Xem trình chiếu' : 'Chỉnh sửa nhanh'}</span>
              </button>
            </div>
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mb-3 text-balance">
            {activeLesson.title}
          </h1>

          {/* 4 STANDARDIZED ACTIVITIES */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {ACTIVITIES.map((act) => {
              const active = activityIndex === act.index;
              return (
                <button
                  key={act.index}
                  type="button"
                  onClick={() => {
                    setActivityIndex(act.index);
                    scrollToTop();
                  }}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                >
                  {act.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Human Verification Notice for newly AI-converted lessons */}
      {activeLesson.isAiGenerated && !activeLesson.verified && !isQuickEditing && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 py-2.5 shrink-0">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-amber-950">
            <span>
              Nội dung bài giảng vừa được AI chuyển đổi — thầy/cô nên rà soát hoặc bấm{' '}
              <strong>Chỉnh sửa nhanh</strong> trước khi trình chiếu cho lớp.
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsQuickEditing(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Chỉnh sửa nhanh ngay</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setSavedLessons((prev) =>
                    prev.map((l) =>
                      l.id === activeLesson.id ? { ...l, verified: true } : l
                    )
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-300 bg-white hover:bg-amber-100 text-amber-950 text-xs font-semibold cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                <span>Đã kiểm chứng</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DYNAMIC PRESENTATION STAGE */}
      <main
        ref={stageScrollRef}
        className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-50 lesson-stage-scale"
        style={
          {
            '--stage-font-size': `${fontScalePct / 100}rem`,
          } as React.CSSProperties
        }
      >
        {isQuickEditing ? (
          <QuickEditStage
            lesson={activeLesson}
            activityIndex={activityIndex}
            onChangeLesson={(updated) =>
              setSavedLessons((prev) =>
                prev.map((l) =>
                  l.id === updated.id ? { ...updated, verified: true } : l
                )
              )
            }
            onFinishEditing={() => {
              setSavedLessons((prev) =>
                prev.map((l) =>
                  l.id === activeLesson.id ? { ...l, verified: true } : l
                )
              );
              setIsQuickEditing(false);
              scrollToTop();
            }}
          />
        ) : (
          <ActivityStage
            lesson={activeLesson}
            activityIndex={activityIndex}
            teacherNote={teacherNotes[activeLesson.id] || ''}
            onChangeTeacherNote={(note) =>
              setTeacherNotes((prev) => ({ ...prev, [activeLesson.id]: note }))
            }
          />
        )}
      </main>

      {/* BOTTOM NAVIGATION */}
      <footer className="bg-white border-t border-slate-200 px-4 sm:px-6 py-3 shrink-0">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={activityIndex === 0}
            onClick={() => {
              setActivityIndex((i) => Math.max(0, i - 1) as ActivityIndex);
              scrollToTop();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Hoạt động trước</span>
          </button>

          <div className="flex items-center gap-2" aria-label="Tiến trình 4 hoạt động">
            {ACTIVITIES.map((act) => (
              <button
                key={act.index}
                type="button"
                onClick={() => {
                  setActivityIndex(act.index);
                  scrollToTop();
                }}
                title={act.label}
                aria-label={act.label}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  activityIndex === act.index
                    ? 'w-8 bg-indigo-600'
                    : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            disabled={activityIndex === 3}
            onClick={() => {
              setActivityIndex((i) => Math.min(3, i + 1) as ActivityIndex);
              scrollToTop();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Hoạt động tiếp theo</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </footer>

      {/* INPUT & LESSON LIBRARY STUDIO MODAL */}
      <InputStudioModal
        isOpen={studioOpen}
        onClose={() => setStudioOpen(false)}
        savedLessons={savedLessons}
        activeLessonId={activeLesson.id}
        onLessonCreated={(newLesson) => {
          setSavedLessons((prev) => [newLesson, ...prev]);
          setActiveLessonId(newLesson.id);
          setActivityIndex(0);
          setIsQuickEditing(true);
          scrollToTop();
        }}
        onSelectSavedLesson={(lesson) => {
          setSavedLessons((prev) =>
            prev.some((l) => l.id === lesson.id) ? prev : [lesson, ...prev]
          );
          setActiveLessonId(lesson.id);
          setActivityIndex(0);
          setIsQuickEditing(false);
          scrollToTop();
        }}
        onDeleteSavedLesson={(id) => {
          setSavedLessons((prev) => {
            const next = prev.filter((l) => l.id !== id);
            if (activeLessonId === id && next[0]) {
              setActiveLessonId(next[0].id);
              setActivityIndex(0);
            }
            return next;
          });
        }}
      />
    </div>
  );
}
