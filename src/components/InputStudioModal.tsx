import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  FileText,
  FolderOpen,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import JSZip from 'jszip';
import { SAMPLE_PRESETS } from '../data/samples';
import { InteractiveLesson } from '../types';

interface InputStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedLessons: InteractiveLesson[];
  activeLessonId: string;
  onLessonCreated: (lesson: InteractiveLesson) => void;
  onSelectSavedLesson: (lesson: InteractiveLesson) => void;
  onDeleteSavedLesson: (lessonId: string) => void;
}

async function extractDocxText(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(buf);
  const docXml = await zip.file('word/document.xml')?.async('text');
  if (!docXml) {
    throw new Error('Không tìm thấy nội dung văn bản trong tệp .docx.');
  }
  const parser = new DOMParser();
  const xml = parser.parseFromString(docXml, 'application/xml');
  const paragraphs = Array.from(xml.getElementsByTagName('w:p'));
  const lines = paragraphs
    .map((p) =>
      Array.from(p.getElementsByTagName('w:t'))
        .map((t) => t.textContent || '')
        .join('')
        .trim()
    )
    .filter(Boolean);
  return lines.join('\n');
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export const InputStudioModal: React.FC<InputStudioModalProps> = ({
  isOpen,
  onClose,
  savedLessons,
  activeLessonId,
  onLessonCreated,
  onSelectSavedLesson,
  onDeleteSavedLesson,
}) => {
  const [studioTab, setStudioTab] = useState<'create' | 'library'>('create');
  const [rawText, setRawText] = useState('');
  const [subjectHint, setSubjectHint] = useState('');
  const [gradeHint, setGradeHint] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [pdfBase64, setPdfBase64] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const processFile = async (file: File) => {
    setErrorMessage(null);
    const ext = file.name.split('.').pop()?.toLowerCase() || '';

    if (file.size === 0) {
      setErrorMessage(`Tệp "${file.name}" đang bị rỗng.`);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage('Tệp vượt quá giới hạn 10 MB. Vui lòng chọn tệp gọn hơn.');
      return;
    }

    try {
      if (ext === 'txt' || ext === 'md' || file.type.startsWith('text/')) {
        const text = (await file.text()).trim();
        if (!text) {
          setErrorMessage(`Tệp "${file.name}" không có ký tự văn bản.`);
          return;
        }
        setPdfBase64(null);
        setUploadedFileName(file.name);
        setRawText(text);
        return;
      }

      if (ext === 'pdf' || file.type === 'application/pdf') {
        const buf = await file.arrayBuffer();
        const b64 = arrayBufferToBase64(buf);
        setPdfBase64(b64);
        setUploadedFileName(file.name);
        if (!rawText.trim()) {
          setRawText(
            `[Đã đính kèm tài liệu PDF: ${file.name} (${Math.round(
              file.size / 1024
            )} KB) — nhấn Chuyển đổi để AI phân tích trực tiếp nội dung PDF.]`
          );
        }
        return;
      }

      if (ext === 'docx') {
        const extracted = (await extractDocxText(file)).trim();
        if (!extracted) {
          setErrorMessage(`Không trích xuất được chữ từ "${file.name}".`);
          return;
        }
        setPdfBase64(null);
        setUploadedFileName(file.name);
        setRawText(extracted);
        return;
      }

      setErrorMessage(
        `Định dạng ".${ext}" chưa hỗ trợ. Vui lòng tải tệp .txt, .md, .pdf hoặc .docx.`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Có lỗi khi đọc tệp tài liệu.'
      );
    }
  };

  const handleConvertWithAI = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const textToSubmit = pdfBase64
      ? rawText.startsWith('[Đã đính kèm tài liệu PDF:')
        ? ''
        : rawText.trim()
      : rawText.trim();

    if (!textToSubmit && !pdfBase64) {
      setErrorMessage(
        'Vui lòng dán nội dung giáo án/bài học hoặc tải lên tệp tài liệu trước khi chuyển đổi.'
      );
      return;
    }

    setIsConverting(true);
    try {
      const response = await fetch('/api/convert-lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawText: textToSubmit,
          pdfBase64: pdfBase64 || undefined,
          fileName: uploadedFileName || undefined,
          subjectHint: subjectHint.trim() || undefined,
          gradeHint: gradeHint.trim() || undefined,
        }),
      });

      const data = (await response.json()) as {
        lesson?: InteractiveLesson;
        error?: string;
      };

      if (!response.ok || !data.lesson) {
        throw new Error(data.error || 'Chuyển đổi bài giảng thất bại.');
      }

      onLessonCreated({
        ...data.lesson,
        isAiGenerated: true,
        verified: false,
      });
      onClose();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Không thể kết nối máy chủ chuyển đổi.'
      );
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 id="studio-modal-title" className="text-lg font-bold text-slate-900">
              AI Lesson Studio · Nguồn bài giảng
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Chuyển đổi mọi giáo án hoặc tài liệu (.txt, .md, .pdf, .docx) thành bài giảng 4 hoạt động
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
            aria-label="Đóng hộp thoại"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Switch Tabs */}
        <div className="px-5 sm:px-6 pt-3 border-b border-slate-100 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setStudioTab('create')}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              studioTab === 'create'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Tạo bài giảng từ tài liệu / văn bản
          </button>
          <button
            type="button"
            onClick={() => setStudioTab('library')}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              studioTab === 'library'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Thư viện bài giảng ({savedLessons.length})
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {studioTab === 'create' ? (
            <form onSubmit={handleConvertWithAI} className="space-y-5">
              {/* Quick samples */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                  Hoặc nạp nhanh văn bản mẫu đa môn học để thử nghiệm
                </div>
                <div className="flex flex-wrap gap-2">
                  {SAMPLE_PRESETS.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => {
                        setPdfBase64(null);
                        setUploadedFileName(null);
                        setSubjectHint(sample.subject);
                        setGradeHint(sample.gradeLevel);
                        setRawText(sample.rawText);
                        setErrorMessage(null);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                      <span>
                        {sample.subject}: {sample.title}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* File dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const f = e.dataTransfer.files?.[0];
                  if (f) void processFile(f);
                }}
                className={`rounded-xl border border-dashed p-4 transition-colors flex flex-col sm:flex-row items-center justify-between gap-3 ${
                  isDragging
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-slate-300 bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                    <Upload className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-800 truncate">
                      {uploadedFileName
                        ? `Đã nạp tệp: ${uploadedFileName}`
                        : 'Kéo thả hoặc chọn tệp bài giảng (.txt, .md, .pdf, .docx)'}
                    </div>
                    <div className="text-xs text-slate-500">
                      Hỗ trợ tài liệu mọi môn học, tự động trích xuất hoặc đọc trực tiếp file PDF
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {uploadedFileName && (
                    <button
                      type="button"
                      onClick={() => {
                        setUploadedFileName(null);
                        setPdfBase64(null);
                        setRawText('');
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-600 cursor-pointer"
                    >
                      Bỏ tệp
                    </button>
                  )}
                  <label className="px-3.5 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer whitespace-nowrap">
                    Chọn tệp
                    <input
                      type="file"
                      accept=".txt,.md,.pdf,.docx,text/plain,text/markdown,application/pdf"
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void processFile(f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Optional subject & grade */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-600">
                    Môn học / Lĩnh vực (tùy chọn)
                  </span>
                  <input
                    type="text"
                    value={subjectHint}
                    onChange={(e) => setSubjectHint(e.target.value)}
                    placeholder="Ví dụ: Ngữ văn, Lịch sử, Hóa học, Kỹ năng mềm..."
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-600">
                    Cấp lớp / Đối tượng (tùy chọn)
                  </span>
                  <input
                    type="text"
                    value={gradeHint}
                    onChange={(e) => setGradeHint(e.target.value)}
                    placeholder="Ví dụ: Lớp 10, THCS, Sinh viên..."
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </label>
              </div>

              {/* Pasted text */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="lesson-raw-text" className="font-semibold text-slate-700">
                    Nội dung giáo án, đề cương hoặc tài liệu nguồn
                  </label>
                  <span className="font-mono text-slate-400">
                    {rawText.length.toLocaleString('vi-VN')} ký tự
                  </span>
                </div>
                <textarea
                  id="lesson-raw-text"
                  rows={8}
                  value={rawText}
                  onChange={(e) => {
                    setRawText(e.target.value);
                    if (pdfBase64 && !e.target.value.startsWith('[Đã đính kèm tài liệu PDF:')) {
                      setPdfBase64(null);
                    }
                  }}
                  placeholder="Dán nội dung bài học, đề mục kiến thức, công thức hoặc văn bản đọc hiểu bất kỳ vào đây..."
                  className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm text-slate-800 leading-relaxed focus:outline-none focus:border-indigo-500"
                />
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-sm flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isConverting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
                >
                  {isConverting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang cấu trúc hóa bài giảng 4 hoạt động...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Chuyển đổi thành Bài giảng Tương tác</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3">
              {savedLessons.map((item) => {
                const isActive = item.id === activeLessonId;
                return (
                  <div
                    key={item.id}
                    className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isActive
                        ? 'bg-indigo-50/60 border-indigo-300'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                        <span className="font-semibold text-indigo-700">{item.subject}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.gradeLevel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.sourceName}</span>
                      </div>
                      <h3 className="font-bold text-slate-900 mt-1 truncate">{item.title}</h3>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSavedLesson(item);
                          onClose();
                        }}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                          isActive
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-100'
                        }`}
                      >
                        <FolderOpen className="w-3.5 h-3.5" />
                        <span>{isActive ? 'Đang trình chiếu' : 'Mở bài giảng'}</span>
                      </button>

                      {savedLessons.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteSavedLesson(item.id)}
                          className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-700 text-slate-500 cursor-pointer"
                          title="Xóa bài giảng này"
                          aria-label={`Xóa ${item.title}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              <div className="pt-3 border-t border-slate-100">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
                  Các bài mẫu đa môn học có sẵn
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {SAMPLE_PRESETS.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => {
                        onSelectSavedLesson(sample.lesson);
                        onClose();
                      }}
                      className="text-left p-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
                    >
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700">
                        <FileText className="w-3.5 h-3.5" />
                        <span>{sample.subject} · {sample.gradeLevel}</span>
                      </div>
                      <div className="text-xs font-bold text-slate-900 mt-1 line-clamp-2">
                        {sample.title}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
