import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const LESSON_JSON_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Tiêu đề ngắn gọn, rõ ràng của bài giảng.' },
    subject: { type: 'string', description: 'Môn học hoặc lĩnh vực của tài liệu.' },
    gradeLevel: { type: 'string', description: 'Cấp học / đối tượng người học.' },
    duration: { type: 'string', description: 'Thời lượng dự kiến, ví dụ: 45 phút.' },
    objectives: {
      type: 'array',
      items: { type: 'string' },
      description: '3 mục tiêu học tập cốt lõi sau bài học.',
    },
    warmup: {
      type: 'object',
      properties: {
        hookTitle: { type: 'string' },
        scenario: { type: 'string', description: 'Tình huống thực tế gợi mở đầu tiết học.' },
        question: { type: 'string', description: 'Câu hỏi trung tâm cho học sinh thảo luận.' },
        pollOptions: {
          type: 'array',
          items: { type: 'string' },
          description: 'Đúng 4 phương án thảo luận ngắn gọn, phương án đầu tiên là hướng tiếp cận tối ưu.',
        },
        teacherTakeaway: { type: 'string', description: 'Lời chốt dẫn dắt vào bài mới.' },
      },
      required: ['hookTitle', 'scenario', 'question', 'pollOptions', 'teacherTakeaway'],
    },
    knowledge: {
      type: 'object',
      properties: {
        overview: { type: 'string', description: 'Tóm tắt mạch kiến thức toàn bài trong 1-2 câu.' },
        slides: {
          type: 'array',
          description: 'Từ 3 đến 5 slide ngắn mạch lạc.',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              summary: { type: 'string', description: 'Ý chính ngắn gọn hiển thị trên slide.' },
              keyPoints: {
                type: 'array',
                items: { type: 'string' },
                description: '2-4 gạch đầu dòng súc tích để trình chiếu.',
              },
              example: { type: 'string', description: 'Ví dụ minh họa cụ thể.' },
              knowledgeBoxes: {
                type: 'array',
                description: '1-2 hộp kiến thức đóng/mở chứa định nghĩa, công thức hoặc lưu ý mở rộng.',
                items: {
                  type: 'object',
                  properties: {
                    label: { type: 'string', description: 'Nhãn ngắn như Khái niệm, Công thức, Lưu ý.' },
                    title: { type: 'string' },
                    content: { type: 'string' },
                  },
                  required: ['label', 'title', 'content'],
                },
              },
            },
            required: ['title', 'summary', 'keyPoints', 'example', 'knowledgeBoxes'],
          },
        },
      },
      required: ['overview', 'slides'],
    },
    practice: {
      type: 'object',
      properties: {
        instructions: { type: 'string' },
        questions: {
          type: 'array',
          description: '3 đến 5 câu hỏi trắc nghiệm khách quan bám sát tài liệu đầu vào.',
          items: {
            type: 'object',
            properties: {
              question: { type: 'string' },
              options: {
                type: 'array',
                items: { type: 'string' },
                description: 'Đúng 4 đáp án A, B, C, D.',
              },
              correctIndex: { type: 'integer', description: 'Chỉ số đáp án đúng từ 0 đến 3.' },
              hint: { type: 'string', description: 'Gợi ý tư duy không lộ ngay đáp án.' },
              explanation: { type: 'string', description: 'Giải thích chi tiết vì sao đáp án đó đúng.' },
            },
            required: ['question', 'options', 'correctIndex', 'hint', 'explanation'],
          },
        },
      },
      required: ['instructions', 'questions'],
    },
    application: {
      type: 'object',
      properties: {
        taskTitle: { type: 'string' },
        scenario: { type: 'string', description: 'Nhiệm vụ gắn với tình huống thực tiễn.' },
        deliverable: { type: 'string', description: 'Sản phẩm đầu ra học sinh cần hoàn thành.' },
        rubricChecklist: {
          type: 'array',
          items: { type: 'string' },
          description: '3-4 tiêu chí đánh giá hoặc tự kiểm tra.',
        },
        reflectionPrompt: { type: 'string', description: 'Câu hỏi mở rộng hoặc tự chiêm nghiệm cuối giờ.' },
      },
      required: ['taskTitle', 'scenario', 'deliverable', 'rubricChecklist', 'reflectionPrompt'],
    },
  },
  required: ['title', 'subject', 'gradeLevel', 'duration', 'objectives', 'warmup', 'knowledge', 'practice', 'application'],
};

const SYSTEM_INSTRUCTION = `Bạn là chuyên gia thiết kế học liệu và sư phạm (Instructional Designer).
Nhiệm vụ của bạn là chuyển đổi bất kỳ tài liệu, giáo án, bài đọc hoặc ghi chú thuộc MỌI môn học nào sang một bài giảng điện tử tương tác chuẩn 4 hoạt động sư phạm:
1. Khởi động (tạo hứng thú, tình huống thực tế, bình chọn nhanh).
2. Khám phá kiến thức (chia thành 3-5 slide ngắn gọn để trình chiếu rõ trên máy chiếu, mỗi slide kèm 1-2 Hộp kiến thức đóng/mở chứa định nghĩa chuẩn, công thức hoặc lưu ý sâu).
3. Luyện tập (3-5 câu hỏi trắc nghiệm 4 lựa chọn có gợi ý và giải thích đáp án rõ ràng, bám sát nội dung đầu vào).
4. Vận dụng (bài tập thực tế, sản phẩm đầu ra và tiêu chí đánh giá).

Quy tắc:
- Viết bằng ngôn ngữ tự nhiên khớp với tài liệu đầu vào (mặc định tiếng Việt chuẩn mực, súc tích).
- Không bịa thêm kiến thức mâu thuẫn với tài liệu gốc; hệ thống hóa lại mạch lạc, dễ dạy và dễ chiếu trên lớp.
- Trả về đúng JSON hợp lệ theo schema.`;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16mb' }));

  app.post('/api/convert-lesson', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng thiết lập GEMINI_API_KEY trong phần Secrets để sử dụng chuyển đổi AI.',
      });
      return;
    }

    const { rawText, pdfBase64, fileName, subjectHint, gradeHint } = req.body as {
      rawText?: string;
      pdfBase64?: string;
      fileName?: string;
      subjectHint?: string;
      gradeHint?: string;
    };

    const trimmedText = typeof rawText === 'string' ? rawText.trim() : '';
    const hasPdf = typeof pdfBase64 === 'string' && pdfBase64.length > 0;

    if (!trimmedText && !hasPdf) {
      res.status(400).json({
        error: 'Vui lòng dán nội dung giáo án/bài học hoặc tải lên tệp tài liệu (.txt, .md, .pdf).',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const contextHeader = [
        fileName ? `Tên tệp nguồn: ${fileName}` : '',
        subjectHint ? `Gợi ý môn học: ${subjectHint}` : '',
        gradeHint ? `Gợi ý cấp lớp/đối tượng: ${gradeHint}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const promptText = `${contextHeader ? contextHeader + '\n\n' : ''}Hãy phân tích tài liệu dưới đây và chuyển đổi thành bài giảng tương tác 4 hoạt động (Khởi động -> Khám phá kiến thức gồm các slide ngắn & hộp kiến thức đóng/mở -> Luyện tập trắc nghiệm -> Vận dụng):\n\n${trimmedText.slice(0, 45000)}`;

      const inputPayload = hasPdf
        ? [
            {
              type: 'document' as const,
              mime_type: 'application/pdf',
              data: pdfBase64!,
            },
            {
              type: 'text' as const,
              text: promptText,
            },
          ]
        : promptText;

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction: SYSTEM_INSTRUCTION,
        input: inputPayload,
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: LESSON_JSON_SCHEMA,
        },
      });

      const outputText = interaction.output_text?.trim();
      if (!outputText) {
        res.status(502).json({ error: 'Mô hình AI không trả về nội dung hợp lệ. Vui lòng thử lại.' });
        return;
      }

      const parsed = JSON.parse(outputText);
      const slides = Array.isArray(parsed.knowledge?.slides)
        ? parsed.knowledge.slides.map((s: Record<string, unknown>, sIdx: number) => ({
            id: `slide-${Date.now()}-${sIdx}`,
            title: String(s.title || `Phần ${sIdx + 1}`),
            summary: String(s.summary || ''),
            keyPoints: Array.isArray(s.keyPoints) ? s.keyPoints.map(String) : [],
            example: String(s.example || ''),
            knowledgeBoxes: Array.isArray(s.knowledgeBoxes)
              ? s.knowledgeBoxes.map((b: Record<string, unknown>, bIdx: number) => ({
                  id: `box-${Date.now()}-${sIdx}-${bIdx}`,
                  label: String(b.label || 'Kiến thức'),
                  title: String(b.title || 'Ghi nhớ'),
                  content: String(b.content || ''),
                }))
              : [],
          }))
        : [];

      const questions = Array.isArray(parsed.practice?.questions)
        ? parsed.practice.questions.map((q: Record<string, unknown>, qIdx: number) => {
            const opts = Array.isArray(q.options) ? q.options.map(String) : [];
            while (opts.length < 4) opts.push(`Phương án ${opts.length + 1}`);
            const rawIdx = typeof q.correctIndex === 'number' ? q.correctIndex : 0;
            return {
              id: `q-${Date.now()}-${qIdx}`,
              question: String(q.question || ''),
              options: [opts[0], opts[1], opts[2], opts[3]] as [string, string, string, string],
              correctIndex: Math.max(0, Math.min(3, rawIdx)),
              hint: String(q.hint || 'Đọc kỹ lại phần Khám phá kiến thức.'),
              explanation: String(q.explanation || ''),
            };
          })
        : [];

      const pollOpts = Array.isArray(parsed.warmup?.pollOptions)
        ? parsed.warmup.pollOptions.map(String).slice(0, 4)
        : [];
      while (pollOpts.length < 2) {
        pollOpts.push(`Ý kiến ${pollOpts.length + 1}`);
      }

      const lesson = {
        id: `lesson-${Date.now()}`,
        title: String(parsed.title || fileName || 'Bài giảng tương tác mới'),
        subject: String(parsed.subject || subjectHint || 'Đa môn học'),
        gradeLevel: String(parsed.gradeLevel || gradeHint || 'THPT / THCS'),
        duration: String(parsed.duration || '45 phút'),
        sourceName: fileName || 'Văn bản dán trực tiếp',
        createdAt: new Date().toLocaleString('vi-VN'),
        objectives: Array.isArray(parsed.objectives) ? parsed.objectives.map(String) : [],
        warmup: {
          hookTitle: String(parsed.warmup?.hookTitle || 'Tình huống khởi động'),
          scenario: String(parsed.warmup?.scenario || ''),
          question: String(parsed.warmup?.question || ''),
          pollOptions: pollOpts,
          teacherTakeaway: String(parsed.warmup?.teacherTakeaway || ''),
        },
        knowledge: {
          overview: String(parsed.knowledge?.overview || ''),
          slides,
        },
        practice: {
          instructions: String(parsed.practice?.instructions || 'Chọn phương án đúng nhất cho từng câu hỏi dưới đây.'),
          questions,
        },
        application: {
          taskTitle: String(parsed.application?.taskTitle || 'Nhiệm vụ vận dụng'),
          scenario: String(parsed.application?.scenario || ''),
          deliverable: String(parsed.application?.deliverable || ''),
          rubricChecklist: Array.isArray(parsed.application?.rubricChecklist)
            ? parsed.application.rubricChecklist.map(String)
            : [],
          reflectionPrompt: String(parsed.application?.reflectionPrompt || ''),
        },
      };

      res.json({ lesson });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Lỗi kết nối Gemini API.';
      console.error('[/api/convert-lesson] Error:', message);
      res.status(500).json({
        error: `Không thể chuyển đổi tài liệu qua AI: ${message}`,
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*path}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Lesson Studio server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
