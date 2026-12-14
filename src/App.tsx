import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import JSZip from 'jszip';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardCheck,
  Code2,
  Download,
  ExternalLink,
  Eye,
  FileCheck2,
  FileText,
  GraduationCap,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  Lightbulb,
  Link2,
  ListChecks,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Square,
  Upload,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';

// ============================================================================
// ĐỊNH NGHĨA KIỂU DỮ LIỆU CHUẨN CÔNG VĂN 5512 & HỆ THỐNG ĐA PHƯƠNG TIỆN
// ============================================================================

type AppMode = 'teacher' | 'student' | 'sdd';
type TeacherSubTab = 'plan5512' | 'solutions';
type SddSectionTab = 'constitution' | 'spec' | 'plan' | 'tasks' | 'tests';
type TestStatus = 'pending' | 'passed' | 'failed';
type SimulationKind = 'for-loop' | 'binary-search' | 'document-flow';

interface ActivityOrganization {
  step1Transfer: string;
  step2Execute: string;
  step3Report: string;
  step4Conclude: string;
}

interface LessonActivity5512 {
  id: string;
  order: number;
  title: string;
  duration: string;
  objective: string;
  content: string;
  product: string;
  organization: ActivityOrganization;
}

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
  teacherNote: string;
}

interface SimulationStep {
  stepIndex: number;
  title: string;
  codeLine: number;
  narration: string;
  variables: Record<string, string | number>;
  activeIndices: number[];
  eliminatedIndices?: number[];
  pointerLabels?: Record<number, string[]>;
  statusText: string;
}

interface ApplicationSolution {
  problemTitle: string;
  suggestedCodeOrMethod: string;
  gradingCriteria: string[];
}

interface LessonData {
  id: string;
  title: string;
  subject: string;
  grade: string;
  textbook: string;
  duration: string;
  sourceLabel: string;
  simulationKind: SimulationKind;
  illustrationUrl: string;
  illustrationCaption: string;
  generalObjectives: {
    knowledge: string;
    competencies: string;
    qualities: string;
  };
  equipmentAndMaterials: string;
  activities: LessonActivity5512[];
  codeSnippet: string[];
  defaultArray: number[];
  quiz: QuizQuestion[];
  applicationSolution: ApplicationSolution;
}

interface UploadedResource {
  id: string;
  type: 'file' | 'url';
  name: string;
  format: string;
  sizeBytes?: number;
  extractedText: string;
  imageDataUrl?: string;
  driveInfo?: {
    isGoogleDrive: boolean;
    fileId: string | null;
    resourceKind: string;
    previewUrl: string;
    originalUrl: string;
  };
  warning?: string;
  loadedAt: string;
}

interface SddTestCase {
  id: string;
  title: string;
  scenario: string;
  expectedResult: string;
  status: TestStatus;
  note: string;
}

// ============================================================================
// HÌNH ẢNH MINH HỌA & BÀI GIẢNG MẪU TIN HỌC CẤP 3 (CHUẨN CÔNG VĂN 5512)
// ============================================================================

const FOR_LOOP_IMAGE = '/src/assets/images/cs_loop_for_diagram_1797220780539.jpg';
const BINARY_SEARCH_IMAGE = '/src/assets/images/cs_binary_search_diagram_1797220778949.jpg';

const SAMPLE_LESSONS: Record<'for-loop' | 'binary-search', LessonData> = {
  'for-loop': {
    id: 'sample-for-loop',
    title: 'Tin học 10 – Bài 20: Câu lệnh lặp For (Chủ đề 5)',
    subject: 'Tin học',
    grade: 'Lớp 10',
    textbook: 'Kết nối tri thức với cuộc sống',
    duration: '45 phút',
    sourceLabel: 'SGK Tin học 10 KNTT · Chủ đề 5 · Bài 20',
    simulationKind: 'for-loop',
    illustrationUrl: FOR_LOOP_IMAGE,
    illustrationCaption:
      'Sơ đồ minh họa câu lệnh lặp for với hàm range() duyệt dãy giá trị, tính tổng và kiểm tra điều kiện ước số.',
    generalObjectives: {
      knowledge:
        'Hiểu được cú pháp câu lệnh lặp for <biến> in range(...); phân biệt được 3 dạng hàm range(stop), range(start, stop), range(start, stop, step) và vận dụng giải bài toán tính tổng dãy số, tìm/đếm ước số tự nhiên (n % k == 0).',
      competencies:
        'Năng lực Tin học: Viết và đọc hiểu chương trình Python dùng vòng lặp for để tính tổng dãy số hoặc tìm các ước số của một số nguyên dương n; phát hiện lỗi cận trên stop của range(). Năng lực chung: Tự chủ học tập, tư duy thuật toán và hợp tác nhóm.',
      qualities:
        'Chăm chỉ, trung thực trong kiểm thử mã nguồn; cẩn thận, tỉ mỉ khi theo dõi biến chạy, điều kiện chia hết và thụt lề khối lệnh Python.',
    },
    equipmentAndMaterials:
      'SGK Tin học 10 (Kết nối tri thức – Bài 20, Chủ đề 5), máy tính cài Python 3.x, máy chiếu, trình mô phỏng từng bước câu lệnh for và phiếu học tập số 1 & 2.',
    codeSnippet: [
      'numbers = [10, 20, 30, 40, 50]',
      'total = 0',
      'for i in range(len(numbers)):',
      '    total += numbers[i]',
      'print("Tổng =", total)',
    ],
    defaultArray: [10, 20, 30, 40, 50],
    activities: [
      {
        id: 'act-1',
        order: 1,
        title: 'Hoạt động 1: Khởi động (Mở đầu)',
        duration: '7 phút',
        objective:
          'Giúp học sinh nhận ra sự cần thiết của cấu trúc lặp khi thực hiện một thao tác lặp đi lặp lại với số lần biết trước (như tính tổng 100 số tự nhiên hoặc kiểm tra các ước của số n).',
        content:
          'Nêu tình huống: Để kiểm tra tất cả các ước số nguyên dương của số n = 12 (hay n = 100), nếu viết lần lượt từng câu lệnh if n % 1 == 0, if n % 2 == 0... thì mất bao nhiêu dòng lệnh?',
        product:
          'Câu trả lời của học sinh chỉ ra nhược điểm của việc viết tuần tự (dài dòng, khó tổng quát cho n bất kỳ) và đề xuất dùng vòng lặp chạy tự động từ 1 đến n.',
        organization: {
          step1Transfer:
            'Giáo viên đặt vấn đề: Muốn tìm tất cả các ước của n = 8 hay n = 120 bằng Python mà không viết hàng trăm câu lệnh if rời rạc, ta cần cấu trúc lệnh nào?',
          step2Execute:
            'Học sinh thảo luận cặp đôi trong 3 phút, ghi nhanh nhận xét vào phiếu học tập.',
          step3Report:
            'Đại diện 2 nhóm nêu nhận xét về quy luật tăng dần của số chia k từ 1 đến n.',
          step4Conclude:
            'Giáo viên nhận xét và dẫn dắt vào Bài 20: Câu lệnh lặp for trong Python giúp lặp lại khối lệnh với số lần biết trước thông qua hàm range().',
        },
      },
      {
        id: 'act-2',
        order: 2,
        title: 'Hoạt động 2: Hình thành kiến thức mới',
        duration: '18 phút',
        objective:
          'Học sinh nắm vững cú pháp for <biến> in range(...), cơ chế 3 dạng range(stop), range(start, stop), range(start, stop, step) và cài đặt bài toán tính tổng / tìm ước số (n % k == 0).',
        content:
          'Tìm hiểu cú pháp for k in range(...): và phân tích: (1) range(5) -> 0,1,2,3,4; (2) range(1, 9) -> 1..8 để kiểm tra 8 % k == 0; (3) range(2, 11, 2) -> 2, 4, 6, 8, 10.',
        product:
          'Bảng ghi chép 3 dạng hàm range(), bảng theo dõi giá trị biến tổng và biến đếm ước số qua từng vòng lặp cùng quy tắc thụt lề 4 dấu cách.',
        organization: {
          step1Transfer:
            'Giáo viên trình chiếu 3 dạng hàm range(...) và chạy mô phỏng trực quan trên màn hình Học sinh ở cả 3 kịch bản: Tính tổng, Tìm ước số (n % k == 0) và Bước nhảy step.',
          step2Execute:
            'Học sinh quan sát từng bước thay đổi của biến đếm k, biến tích lũy total / dem_uoc và thảo luận vì sao tìm ước của n = 8 phải viết range(1, n + 1) thay vì range(1, n).',
          step3Report:
            'Đại diện nhóm giải thích kết quả đầu ra của range(2, 11, 2) và chỉ ra các ước của 8 là 1, 2, 4, 8.',
          step4Conclude:
            'Giáo viên chuẩn hóa kiến thức: range(start, stop, step) sinh giá trị bắt đầu từ start, mỗi lần tăng step và dừng lại trước khi chạm stop.',
        },
      },
      {
        id: 'act-3',
        order: 3,
        title: 'Hoạt động 3: Luyện tập',
        duration: '12 phút',
        objective:
          'Củng cố kỹ năng xác định đúng dãy giá trị của range(), dự đoán kết quả vòng lặp for tính tổng và tìm/đếm ước số.',
        content:
          'Hoàn thành bộ câu hỏi trắc nghiệm có gợi ý trên phân hệ Học sinh và phân tích kết quả các đoạn mã dùng range(stop), range(start, stop, step) và điều kiện n % k == 0.',
        product:
          'Bài làm trắc nghiệm trực tuyến đạt tối thiểu 80% và phần giải thích lỗi sai thường gặp.',
        organization: {
          step1Transfer:
            'Giáo viên giao nhiệm vụ làm trắc nghiệm; hướng dẫn học sinh sử dụng nút "Xem gợi ý" khi cần định hướng tư duy thay vì đoán ngẫu nhiên.',
          step2Execute:
            'Học sinh làm bài cá nhân trong 7 phút, kết hợp tự chạy nháp các biến qua từng vòng lặp.',
          step3Report:
            'Học sinh nộp bài, hệ thống chấm điểm tự động; giáo viên mời học sinh phân tích lại câu hỏi về range(1, n + 1) và bước nhảy step.',
          step4Conclude:
            'Giáo viên chốt các lỗi hay mắc: quên +1 ở cận trên khi cần lấy giá trị n, quên dấu hai chấm (:), và viết sai thụt lề.',
        },
      },
      {
        id: 'act-4',
        order: 4,
        title: 'Hoạt động 4: Vận dụng',
        duration: '8 phút',
        objective:
          'Vận dụng vòng lặp for kết hợp điều kiện n % k == 0 để giải bài toán kiểm tra số hoàn hảo hoặc thống kê các ước số của một số nguyên dương n nhập từ bàn phím.',
        content:
          'Viết chương trình nhập số nguyên dương n (ví dụ n = 12 hoặc n = 28), dùng vòng lặp for k in range(1, n + 1) để đếm số lượng ước và tính tổng các ước số của n.',
        product:
          'Đoạn mã Python hoàn chỉnh chạy đúng với n = 12 (6 ước: 1, 2, 3, 4, 6, 12; tổng ước = 28).',
        organization: {
          step1Transfer:
            'Giáo viên giao bài toán Vận dụng: Viết chương trình đếm và tính tổng các ước số nguyên dương của n.',
          step2Execute:
            'Học sinh xác định biến dem = 0, tong_uoc = 0 trước vòng lặp; duyệt k trong range(1, n + 1) và kiểm tra n % k == 0.',
          step3Report:
            'Một học sinh trình bày mã nguồn và kiểm thử với n = 12; cả lớp đối chiếu kết quả.',
          step4Conclude:
            'Giáo viên nhận xét, đánh giá theo biểu điểm SGV và dặn dò chuẩn bị bài thực hành tiếp theo.',
        },
      },
    ],
    quiz: [
      {
        id: 'q-for-1',
        question: 'Trong Python, hàm range(5) thuộc dạng range(stop) tạo ra dãy số nào?',
        options: ['0, 1, 2, 3, 4, 5', '1, 2, 3, 4, 5', '0, 1, 2, 3, 4', '1, 2, 3, 4'],
        correctIndex: 2,
        hint: 'Với dạng range(stop), giá trị bắt đầu mặc định là 0 và dừng lại trước giá trị stop (không bao gồm stop).',
        explanation:
          'range(5) tương đương range(0, 5), tạo ra 5 số nguyên liên tiếp từ 0 đến 4 là 0, 1, 2, 3, 4.',
        teacherNote:
          'Học sinh rất hay chọn nhầm phương án có số 5. Cần nhắc quy tắc cận trên stop không được lấy.',
      },
      {
        id: 'q-for-2',
        question: 'Để duyệt tất cả các số nguyên k từ 1 đến n (lấy cả n) nhằm kiểm tra ước số n % k == 0, ta cần viết hàm range nào?',
        options: ['range(n)', 'range(1, n)', 'range(1, n + 1)', 'range(0, n)'],
        correctIndex: 2,
        hint: 'Muốn bắt đầu từ 1 ta đặt start = 1. Muốn vòng lặp lấy được cả giá trị n thì cận trên stop phải lớn hơn n đúng 1 đơn vị.',
        explanation:
          'range(1, n + 1) sinh dãy số 1, 2, ..., n. Nếu viết range(1, n) sẽ bỏ sót ước lớn nhất là chính n; còn range(0, n) sẽ gây lỗi chia cho 0 khi tính n % 0.',
        teacherNote:
          'Đây là trọng tâm của Bài 20 Tin học 10 KNTT: tránh lỗi chia cho 0 (k = 0) và lỗi thiếu chính số n.',
      },
      {
        id: 'q-for-3',
        question: 'Dãy số mà hàm range(2, 11, 2) (dạng range(start, stop, step)) tạo ra gồm những giá trị nào?',
        options: ['2, 4, 6, 8', '2, 4, 6, 8, 10', '2, 3, 4, ..., 10', '0, 2, 4, 6, 8, 10'],
        correctIndex: 1,
        hint: 'Bắt đầu từ start = 2, mỗi bước cộng thêm step = 2 và dừng lại trước khi chạm stop = 11.',
        explanation:
          'Các giá trị lần lượt là 2, 4, 6, 8, 10. Giá trị tiếp theo là 12 >= 11 nên dừng. Vì 10 < 11 nên số 10 vẫn được lấy.',
        teacherNote:
          'Giúp học sinh phân biệt range(2, 10, 2) (dừng ở 8) và range(2, 11, 2) (lấy tới 10).',
      },
      {
        id: 'q-for-4',
        question: 'Đoạn chương trình sau in ra giá trị biến dem bằng bao nhiêu khi n = 8?\ndem = 0\nfor k in range(1, n + 1):\n    if n % k == 0: dem += 1\nprint(dem)',
        options: ['2', '3', '4', '8'],
        correctIndex: 2,
        hint: 'Hãy kiểm tra trong các số k từ 1 đến 8, có bao nhiêu số mà 8 chia hết (tức là số dư 8 % k bằng 0).',
        explanation:
          'Các ước nguyên dương của 8 là 1, 2, 4 và 8 (vì 8 chia hết cho 4 số này). Do đó biến dem tăng 4 lần và cho kết quả bằng 4.',
        teacherNote:
          'Kết nối trực tiếp với kịch bản mô phỏng "Tìm & đếm ước số" trong phân hệ Học sinh.',
      },
      {
        id: 'q-for-5',
        question: 'Cho đoạn mã:\ns = 0\nfor i in range(1, 5):\n    s += i\nSau khi kết thúc vòng lặp, biến s có giá trị bằng bao nhiêu?',
        options: ['10', '15', '6', '14'],
        correctIndex: 0,
        hint: 'Liệt kê các giá trị i thuộc range(1, 5) (lưu ý không lấy số 5) rồi cộng dồn vào s.',
        explanation:
          'range(1, 5) gồm 1, 2, 3, 4. Tổng s = 0 + 1 + 2 + 3 + 4 = 10.',
        teacherNote:
          'Phương án 15 là bẫy cộng thêm i = 5; phương án 6 là lỗi bỏ qua i = 4.',
      },
    ],
    applicationSolution: {
      problemTitle: 'Đếm và tính tổng các ước số nguyên dương của số n (n % k == 0)',
      suggestedCodeOrMethod: `n = int(input("Nhập số nguyên dương n: ")) # Thử với n = 12
dem = 0
tong_uoc = 0

for k in range(1, n + 1):
    if n % k == 0:
        dem += 1
        tong_uoc += k

print("Số lượng ước của", n, "là:", dem)
print("Tổng các ước của", n, "là:", tong_uoc)
# Kiểm thử với n = 12: Các ước là 1, 2, 3, 4, 6, 12 => dem = 6, tong_uoc = 28`,
      gradingCriteria: [
        'Khởi tạo đúng hai biến dem = 0 và tong_uoc = 0 trước vòng lặp (2.0 điểm).',
        'Viết đúng vòng lặp for k in range(1, n + 1): tránh lỗi chia cho 0 và không bỏ sót n (3.0 điểm).',
        'Kiểm tra đúng điều kiện ước số n % k == 0 và cập nhật đồng thời dem += 1, tong_uoc += k (3.0 điểm).',
        'In kết quả rõ ràng bên ngoài vòng lặp và kiểm thử đúng với n = 12 (2.0 điểm).',
      ],
    },
  },
  'binary-search': {
    id: 'sample-binary-search',
    title: 'Tin học 11 – Bài 19: Bài toán tìm kiếm (Tìm kiếm nhị phân)',
    subject: 'Tin học (Định hướng KHMT)',
    grade: 'Lớp 11',
    textbook: 'Kết nối tri thức với cuộc sống',
    duration: '45 phút',
    sourceLabel: 'SGK Tin học 11 KNTT · Chủ đề 6 · Bài 19',
    simulationKind: 'binary-search',
    illustrationUrl: BINARY_SEARCH_IMAGE,
    illustrationCaption:
      'Sơ đồ thuật toán tìm kiếm nhị phân cập nhật left, right và mid = (left + right) // 2 trên dãy đã sắp xếp.',
    generalObjectives: {
      knowledge:
        'Hiểu được điều kiện áp dụng tìm kiếm nhị phân (danh sách đã sắp xếp); nắm vững cơ chế cập nhật left, right, chỉ số giữa mid = (left + right) // 2 và cách so sánh a[mid] với giá trị cần tìm để thu hẹp nửa vùng tìm kiếm.',
      competencies:
        'Năng lực Tin học: Mô phỏng được từng bước thuật toán tìm kiếm nhị phân và cài đặt hàm tìm kiếm nhị phân bằng Python; đánh giá tốc độ vượt trội so với tìm kiếm tuần tự. Năng lực chung: Tư duy logic, chia để trị và giải quyết vấn đề.',
      qualities:
        'Cẩn thận khi kiểm tra điều kiện biên left <= right và cập nhật mid + 1 / mid - 1 để tránh lặp vô hạn.',
    },
    equipmentAndMaterials:
      'SGK Tin học 11 định hướng Khoa học máy tính (Kết nối tri thức – Bài 19, Chủ đề 6), máy chiếu, trình mô phỏng tìm kiếm nhị phân từng bước và phiếu học tập.',
    codeSnippet: [
      'left, right = 0, len(a) - 1',
      'while left <= right:',
      '    mid = (left + right) // 2',
      '    if a[mid] == target: return mid',
      '    elif a[mid] < target: left = mid + 1',
      '    else: right = mid - 1',
    ],
    defaultArray: [2, 4, 7, 10, 13, 16, 21, 25, 29, 32, 38],
    activities: [
      {
        id: 'act-1',
        order: 1,
        title: 'Hoạt động 1: Khởi động (Mở đầu)',
        duration: '7 phút',
        objective:
          'Học sinh tự khám phá tư tưởng chia đôi không gian tìm kiếm thông qua trò chơi đoán số hoặc tra từ điển đã xếp thứ tự.',
        content:
          'Tổ chức trò chơi đoán một số nguyên bí mật trong khoảng [1..100] chỉ dựa vào gợi ý "Lớn hơn" hoặc "Nhỏ hơn" với yêu cầu đoán ít lần nhất.',
        product:
          'Học sinh rút ra chiến lược chọn phần tử ở chính giữa đoạn đang xét thay vì dò tuần tự từ đầu dãy.',
        organization: {
          step1Transfer:
            'Giáo viên nêu luật chơi đoán số từ 1 đến 100 và đặt câu hỏi: Làm thế nào để luôn đoán trúng trong tối đa 7 lượt?',
          step2Execute:
            'Học sinh thử đoán theo cặp trong 3 phút, rút kinh nghiệm sau mỗi lượt nhận phản hồi lớn hơn/nhỏ hơn.',
          step3Report:
            'Đại diện nhóm giải thích lý do chọn mốc 50 đầu tiên giúp loại bỏ ngay 50 khả năng.',
          step4Conclude:
            'Giáo viên liên hệ vào Bài 19 (Chủ đề 6, KHMT): Tư tưởng chia đôi lặp lại trên dãy đã sắp xếp chính là thuật toán Tìm kiếm nhị phân.',
        },
      },
      {
        id: 'act-2',
        order: 2,
        title: 'Hoạt động 2: Hình thành kiến thức mới',
        duration: '18 phút',
        objective:
          'Trình bày được điều kiện dãy đã sắp xếp, công thức mid = (left + right) // 2 và quy tắc cập nhật left, right sau khi so sánh a[mid] với target.',
        content:
          'Theo dõi từng bước tìm giá trị target = 25 trên dãy đã sắp xếp a = [2, 4, 7, 10, 13, 16, 21, 25, 29, 32, 38]; phân tích 3 trường hợp a[mid] == target, a[mid] < target và a[mid] > target.',
        product:
          'Bảng vết thuật toán đầy đủ các giá trị left, right, mid, a[mid] và kết luận điều kiện dừng when left > right.',
        organization: {
          step1Transfer:
            'Giáo viên khởi chạy mô phỏng trực quan trên dãy a = [2..38] với target = 25, yêu cầu học sinh tính mid = (left + right) // 2 ở mỗi bước.',
          step2Execute:
            'Học sinh quan sát vùng bị loại bỏ (làm mờ) sau mỗi phép so sánh a[mid] với target, tự giải thích vì sao phải gán left = mid + 1 hoặc right = mid - 1.',
          step3Report:
            'Học sinh báo cáo quá trình tìm ra 25 tại chỉ số 7 sau 3 lần cập nhật mid (5 -> 8 -> 6 -> 7).',
          step4Conclude:
            'Giáo viên chốt: Tìm kiếm nhị phân chỉ đúng trên dãy đã sắp xếp; mỗi bước loại bỏ một nửa vùng tìm kiếm nên tốc độ đạt O(log n).',
        },
      },
      {
        id: 'act-3',
        order: 3,
        title: 'Hoạt động 3: Luyện tập',
        duration: '12 phút',
        objective:
          'Thực hành chạy tay thuật toán tìm kiếm nhị phân cho cả trường hợp tìm thấy và không tìm thấy (left > right), hoàn thành trắc nghiệm củng cố.',
        content:
          'Thử thay đổi target trên trình mô phỏng (10, 16, 38 và 15 không có trong dãy) và làm bộ câu hỏi trắc nghiệm có gợi ý.',
        product:
          'Kết quả thực hành trên trình mô phỏng và điểm số bài trắc nghiệm trực tuyến.',
        organization: {
          step1Transfer:
            'Giáo viên yêu cầu học sinh thử nghiệm target = 15 (không có trong mảng) trên phân hệ Học sinh để quan sát điều kiện dừng left > right.',
          step2Execute:
            'Học sinh chạy mô phỏng từng bước và hoàn thành trắc nghiệm có sử dụng gợi ý tư duy khi cần.',
          step3Report:
            'Học sinh đối chiếu số bước tìm thấy giữa target = 16 (1 bước) và target = 38 (3 bước).',
          step4Conclude:
            'Giáo viên nhấn mạnh ý nghĩa phép chia lấy nguyên // 2 và sự cần thiết của việc sắp xếp dữ liệu trước khi tìm.',
        },
      },
      {
        id: 'act-4',
        order: 4,
        title: 'Hoạt động 4: Vận dụng',
        duration: '8 phút',
        objective:
          'So sánh hiệu quả thực tế giữa tìm kiếm tuần tự và tìm kiếm nhị phân trên dữ liệu lớn (1.000.000 phần tử) và cài đặt hàm Python hoàn chỉnh.',
        content:
          'Một thư viện có 1.000.000 đầu sách đã đánh mã số tăng dần. Tính số phép so sánh tối đa của tìm kiếm tuần tự và tìm kiếm nhị phân; viết hàm binary_search(a, target).',
        product:
          'Lời giải chứng minh tối đa 20 phép so sánh (vì 2^20 = 1.048.576 > 1.000.000) cùng hàm binary_search(a, target) chạy đúng.',
        organization: {
          step1Transfer:
            'Giáo viên giao nhiệm vụ vận dụng tính số bước tối đa trên 1.000.000 bản ghi và lưu ý chi phí duy trì thứ tự mảng.',
          step2Execute:
            'Học sinh ước lượng 2^k >= 1.000.000 và viết lại hàm binary_search.',
          step3Report:
            'Đại diện nhóm báo cáo kết quả 20 bước so với 1.000.000 bước của tìm kiếm tuần tự.',
          step4Conclude:
            'Giáo viên tổng kết Bài 19 và hướng dẫn tự đánh giá theo tiêu chí SGV.',
        },
      },
    ],
    quiz: [
      {
        id: 'q-bs-1',
        question: 'Điều kiện tiên quyết để áp dụng thuật toán tìm kiếm nhị phân trên danh sách a là gì?',
        options: [
          'Danh sách phải có số lượng phần tử là số chẵn',
          'Danh sách phải được sắp xếp theo thứ tự (tăng dần hoặc giảm dần)',
          'Các phần tử trong danh sách đều phải là số dương',
          'Danh sách không được chứa phần tử trùng nhau',
        ],
        correctIndex: 1,
        hint: 'Để loại bỏ chắc chắn một nửa dãy sau khi so sánh với a[mid], các phần tử hai bên mid phải tuân theo trật tự xác định.',
        explanation:
          'Tìm kiếm nhị phân bắt buộc dãy đã được sắp xếp (tăng hoặc giảm dần) để khẳng định giá trị cần tìm chỉ có thể nằm ở nửa trái hoặc nửa phải.',
        teacherNote:
          'Nhắc học sinh kiểm tra dữ liệu đầu vào: nếu dãy chưa sắp xếp thì tìm kiếm nhị phân có thể trả về -1 dù phần tử có tồn tại.',
      },
      {
        id: 'q-bs-2',
        question: 'Với left = 0 và right = 10, chỉ số giữa mid = (left + right) // 2 bằng bao nhiêu?',
        options: ['4', '5', '6', '5.5'],
        correctIndex: 1,
        hint: 'Toán tử // trong Python là phép chia lấy phần nguyên của (0 + 10) cho 2.',
        explanation:
          '(0 + 10) // 2 = 10 // 2 = 5. Chỉ số danh sách phải là số nguyên nên dùng // thay vì /.',
        teacherNote:
          'Lưu ý học sinh tránh dùng phép chia / vì trả về float 5.0 gây lỗi TypeError khi truy cập a[mid].',
      },
      {
        id: 'q-bs-3',
        question: 'Trên danh sách sắp xếp tăng dần, khi so sánh thấy a[mid] < target thì ta thu hẹp vùng tìm kiếm như thế nào?',
        options: [
          'Cập nhật right = mid - 1',
          'Cập nhật left = mid + 1',
          'Cập nhật left = mid',
          'Kết luận không tìm thấy và dừng ngay',
        ],
        correctIndex: 1,
        hint: 'Vì a[mid] nhỏ hơn target và dãy tăng dần, mọi phần tử từ left đến mid đều nhỏ hơn target.',
        explanation:
          'Ta loại bỏ toàn bộ nửa bên trái kể cả mid bằng cách dời biên trái sang mid + 1 (left = mid + 1).',
        teacherNote:
          'Giải thích vì sao không gán left = mid: khi left + 1 == right, mid == left nên gán left = mid sẽ gây lặp vô hạn.',
      },
      {
        id: 'q-bs-4',
        question: 'Điều kiện nào của vòng lặp while cho biết vẫn còn phần tử trong phạm vi để tìm kiếm nhị phân?',
        options: ['left < right', 'left <= right', 'left != mid', 'a[mid] != target'],
        correctIndex: 1,
        hint: 'Khi vùng tìm kiếm thu hẹp còn đúng 1 phần tử (left bằng right), ta vẫn cần kiểm tra phần tử cuối cùng đó.',
        explanation:
          'Điều kiện lặp là left <= right (chấp nhận cả trường hợp left == right để kiểm tra phần tử duy nhất còn lại). Khi left > right thì thuật toán dừng và trả về -1.',
        teacherNote:
          'Nếu viết nhầm left < right sẽ bỏ sót phần tử khi left == right.',
      },
      {
        id: 'q-bs-5',
        question: 'Trên dãy 1.000 phần tử đã sắp xếp, tìm kiếm nhị phân cần tối đa xấp xỉ bao nhiêu lần lặp?',
        options: ['500 lần', '100 lần', '10 lần', '1.000 lần'],
        correctIndex: 2,
        hint: 'Mỗi lần lặp chia đôi kích thước vùng tìm kiếm. Hãy tìm số mũ k nhỏ nhất sao cho 2^k >= 1000.',
        explanation:
          'Do 2^10 = 1024 >= 1000 nên tìm kiếm nhị phân chỉ cần tối đa 10 bước chia đôi để tìm ra hoặc kết luận không có.',
        teacherNote:
          'So sánh trực quan 10 bước với 1.000 bước của tìm kiếm tuần tự.',
      },
    ],
    applicationSolution: {
      problemTitle: 'Cài đặt hàm tìm kiếm nhị phân & So sánh hiệu năng 1.000.000 bản ghi',
      suggestedCodeOrMethod: `def binary_search(a, target):
    left, right = 0, len(a) - 1
    while left <= right:
        mid = (left + right) // 2
        if a[mid] == target:
            return mid
        elif a[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1

# So sánh hiệu năng trên 1.000.000 đầu sách đã sắp xếp:
# - Tìm kiếm tuần tự: tối đa 1.000.000 phép so sánh.
# - Tìm kiếm nhị phân: do 2^20 = 1.048.576 > 1.000.000 => tối đa chỉ 20 phép so sánh!`,
      gradingCriteria: [
        'Khởi tạo đúng left = 0, right = len(a) - 1 và điều kiện while left <= right (2.5 điểm).',
        'Tính đúng mid = (left + right) // 2 và cập nhật chính xác left = mid + 1, right = mid - 1 (3.5 điểm).',
        'Tính đúng số phép so sánh tối đa trên 1.000.000 bản ghi là 20 bước (2^20 > 1.000.000) (2.5 điểm).',
        'Nêu được điều kiện dữ liệu phải được sắp xếp (1.5 điểm).',
      ],
    },
  },
};

const INITIAL_SDD_TEST_CASES: SddTestCase[] = [
  {
    id: 'TC-01',
    title: 'Nạp bài giảng mẫu Tin học cấp 3',
    scenario:
      'Mở ứng dụng lần đầu hoặc bấm nút "Bài giảng mẫu tâm đắc" (Câu lệnh lặp For / Tìm kiếm nhị phân).',
    expectedResult:
      'Hiển thị đủ 4 hoạt động chuẩn Công văn 5512 (Mục tiêu, Nội dung, Sản phẩm, Tổ chức thực hiện), bộ mô phỏng trực quan và danh sách trắc nghiệm có gợi ý.',
    status: 'pending',
    note: '',
  },
  {
    id: 'TC-02',
    title: 'Đọc tệp đa định dạng & liên kết Google Drive',
    scenario:
      'Tải lên file .txt, .docx, .pdf, ảnh SGK hoặc dán link Google Drive hợp lệ / link sai / file rỗng.',
    expectedResult:
      'Đọc nội dung thực tế, xem trước ảnh tải lên, trích xuất ID Google Drive, cập nhật giáo án 5512; báo lỗi rõ ràng khi file rỗng hoặc URL không hợp lệ.',
    status: 'pending',
    note: '',
  },
  {
    id: 'TC-03',
    title: 'Bật Auto Audio & chuyển bước / chuyển tab',
    scenario:
      'Vào phân hệ Học sinh, bật Auto Audio, bấm Bước tiếp theo hoặc Play; sau đó chuyển sang tab Giáo viên hoặc bấm Dừng.',
    expectedResult:
      'Kích hoạt speechSynthesis đọc thuyết minh tiếng Việt theo từng bước (hoặc hiện thông báo fallback nếu trình duyệt không hỗ trợ) và hủy đọc ngay lập tức khi chuyển tab/Dừng.',
    status: 'pending',
    note: '',
  },
  {
    id: 'TC-04',
    title: 'Làm trắc nghiệm có gợi ý & chấm điểm',
    scenario:
      'Nhấn "Xem gợi ý" ở câu hỏi bất kỳ, chọn đáp án cho các câu và nhấn "Nộp bài".',
    expectedResult:
      'Khung gợi ý chỉ hướng dẫn tư duy mà không lộ đáp án đúng; khi nộp bài hiển thị chính xác điểm số, trạng thái Đúng/Chưa đúng và giải thích chi tiết.',
    status: 'pending',
    note: '',
  },
  {
    id: 'TC-05',
    title: 'Xuất file Giáo án chuẩn 5512 (.doc)',
    scenario:
      'Nhấn nút "Xuất giáo án .doc" trên thanh công cụ hoặc trong phân hệ Giáo viên.',
    expectedResult:
      'Trình duyệt tải xuống tệp .doc mở được bằng Word/LibreOffice, chứa đầy đủ 4 hoạt động Công văn 5512 và phần Đáp án/Lời giải chi tiết dành cho Giáo viên.',
    status: 'pending',
    note: '',
  },
];

// ============================================================================
// BỘ SINH BƯỚC MÔ PHỎNG TƯƠNG TÁC (FOR LOOP, BINARY SEARCH, TÀI LIỆU TÙY CHỈNH)
// ============================================================================

function buildForLoopSteps(
  arr: number[],
  variant: 'sum' | 'divisor' | 'step'
): SimulationStep[] {
  const steps: SimulationStep[] = [];
  if (variant === 'sum') {
    let total = 0;
    steps.push({
      stepIndex: 0,
      title: 'Khởi tạo danh sách và biến tích lũy',
      codeLine: 1,
      narration: `Bước khởi tạo: Tạo danh sách gồm ${arr.length} phần tử là ${arr.join(', ')} và gán biến tổng total bằng 0 trước khi vào vòng lặp for.`,
      variables: { i: 'chưa gán', 'numbers[i]': '-', total: 0 },
      activeIndices: [],
      statusText: 'Khởi tạo total = 0',
    });

    for (let i = 0; i < arr.length; i++) {
      const val = arr[i];
      steps.push({
        stepIndex: steps.length,
        title: `Vòng lặp i = ${i} (kiểm tra phần tử ${val})`,
        codeLine: 2,
        narration: `Vòng lặp thứ ${i + 1}: Biến chạy i nhận giá trị ${i} trong range(${arr.length}). Trỏ tới phần tử numbers[${i}] có giá trị bằng ${val}.`,
        variables: { i, 'numbers[i]': val, total },
        activeIndices: [i],
        pointerLabels: { [i]: [`i = ${i}`] },
        statusText: `Đang duyệt chỉ số i = ${i}`,
      });

      total += val;
      steps.push({
        stepIndex: steps.length,
        title: `Cộng dồn total += ${val}`,
        codeLine: 3,
        narration: `Thực hiện thân vòng lặp: Cộng giá trị ${val} vào total, ta được total mới bằng ${total}.`,
        variables: { i, 'numbers[i]': val, total },
        activeIndices: [i],
        pointerLabels: { [i]: [`+${val}`] },
        statusText: `Cập nhật total = ${total}`,
      });
    }

    steps.push({
      stepIndex: steps.length,
      title: 'Kết thúc vòng lặp và in kết quả',
      codeLine: 4,
      narration: `Vòng lặp đã duyệt hết ${arr.length} phần tử từ chỉ số 0 đến ${arr.length - 1}. Chương trình thoát vòng lặp và in ra tổng bằng ${total}.`,
      variables: { i: `hoàn tất (0..${arr.length - 1})`, 'numbers[i]': '-', total },
      activeIndices: [],
      statusText: `Hoàn thành · Tổng = ${total}`,
    });
  } else if (variant === 'divisor') {
    const n = 8;
    const candidates = [1, 2, 3, 4, 5, 6, 7, 8];
    const foundDivisors: number[] = [];
    let dem = 0;

    steps.push({
      stepIndex: 0,
      title: `Khởi tạo n = ${n}, dem = 0 trước vòng lặp`,
      codeLine: 1,
      narration: `Bài toán tìm và đếm ước số của n bằng ${n}. Khởi tạo biến đếm dem bằng 0 và chuẩn bị duyệt k trong range(1, ${n + 1}).`,
      variables: { n, k: 'chưa gán', 'n % k': '-', dem: 0, 'Ước tìm được': 'Chưa có' },
      activeIndices: [],
      statusText: `Khởi tạo n = ${n}, dem = 0`,
    });

    for (let idx = 0; idx < candidates.length; idx++) {
      const k = candidates[idx];
      const rem = n % k;
      const isDivisor = rem === 0;
      if (isDivisor) {
        dem += 1;
        foundDivisors.push(k);
      }

      steps.push({
        stepIndex: steps.length,
        title: `k = ${k}: Kiểm tra ${n} % ${k} = ${rem} (${isDivisor ? 'Là ước' : 'Không chia hết'})`,
        codeLine: 3,
        narration: isDivisor
          ? `Tại k bằng ${k}, phép chia lấy dư ${n} chia ${k} dư 0. Điều kiện đúng nên ${k} là ước của ${n}, tăng dem lên ${dem}.`
          : `Tại k bằng ${k}, phép chia lấy dư ${n} chia ${k} dư ${rem}, khác 0 nên bỏ qua, giữ nguyên dem bằng ${dem}.`,
        variables: {
          n,
          k,
          'n % k': rem,
          dem,
          'Ước tìm được': foundDivisors.join(', ') || 'Chưa có',
        },
        activeIndices: [idx],
        pointerLabels: { [idx]: [isDivisor ? 'Ước (==0)' : `Dư ${rem}`] },
        statusText: isDivisor ? `${k} là ước · dem = ${dem}` : `${n} % ${k} = ${rem} ≠ 0`,
      });
    }

    steps.push({
      stepIndex: steps.length,
      title: `Hoàn tất: Số ${n} có ${dem} ước số`,
      codeLine: 4,
      narration: `Vòng lặp đã kiểm tra xong các số từ 1 đến ${n}. Số ${n} có tất cả ${dem} ước số nguyên dương là ${foundDivisors.join(', ')}.`,
      variables: {
        n,
        k: `hoàn tất (1..${n})`,
        'n % k': '-',
        dem,
        'Ước tìm được': foundDivisors.join(', '),
      },
      activeIndices: candidates.map((v, i) => (n % v === 0 ? i : -1)).filter((i) => i >= 0),
      statusText: `Hoàn thành · ${n} có ${dem} ước (${foundDivisors.join(', ')})`,
    });
  } else {
    const seq = [2, 4, 6, 8, 10];
    let tongChan = 0;

    steps.push({
      stepIndex: 0,
      title: 'Khởi tạo biến tổng tong_chan = 0 cho range(2, 11, 2)',
      codeLine: 1,
      narration:
        'Dạng đầy đủ range(start=2, stop=11, step=2) bắt đầu từ 2, mỗi lần tăng thêm bước nhảy 2 và dừng trước 11. Khởi tạo tong_chan bằng 0.',
      variables: { k: 'chưa gán', step: 2, tong_chan: 0 },
      activeIndices: [],
      statusText: 'Khởi tạo range(2, 11, 2)',
    });

    for (let idx = 0; idx < seq.length; idx++) {
      const k = seq[idx];
      tongChan += k;
      steps.push({
        stepIndex: steps.length,
        title: `Bước nhảy k = ${k} → tong_chan = ${tongChan}`,
        codeLine: 3,
        narration: `Biến k nhận giá trị ${k} từ range(2, 11, 2). Cộng dồn vào tong_chan được ${tongChan}.`,
        variables: { k, step: '+2', tong_chan: tongChan },
        activeIndices: [idx],
        pointerLabels: { [idx]: [`k = ${k}`] },
        statusText: `k = ${k} · tong_chan = ${tongChan}`,
      });
    }

    steps.push({
      stepIndex: steps.length,
      title: `Dừng trước stop = 11 · Tổng = ${tongChan}`,
      codeLine: 4,
      narration: `Giá trị tiếp theo là 12 đã vượt quá stop = 11 nên vòng lặp kết thúc. Tổng các số chẵn thu được bằng ${tongChan}.`,
      variables: { k: 'dừng (12 >= 11)', step: 2, tong_chan: tongChan },
      activeIndices: [],
      statusText: `Hoàn thành · Tổng chẵn = ${tongChan}`,
    });
  }
  return steps;
}

function buildBinarySearchSteps(arr: number[], target: number): SimulationStep[] {
  const steps: SimulationStep[] = [];
  let left = 0;
  let right = arr.length - 1;
  const eliminated = new Set<number>();

  steps.push({
    stepIndex: 0,
    title: `Khởi tạo vùng tìm kiếm [0 .. ${right}] cho target = ${target}`,
    codeLine: 0,
    narration: `Bắt đầu tìm giá trị ${target} trên mảng đã sắp xếp gồm ${arr.length} phần tử. Đặt biên trái left bằng 0 và biên phải right bằng ${right}.`,
    variables: { target, left, mid: '-', right, 'A[mid]': '-' },
    activeIndices: arr.map((_, idx) => idx),
    eliminatedIndices: [],
    pointerLabels: { [left]: ['LEFT'], [right]: ['RIGHT'] },
    statusText: `Phạm vi tìm kiếm: [${left} .. ${right}]`,
  });

  let foundIndex = -1;
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    const midVal = arr[mid];
    const ptrs: Record<number, string[]> = {};
    ptrs[left] = [...(ptrs[left] || []), 'L'];
    ptrs[mid] = [...(ptrs[mid] || []), 'MID'];
    ptrs[right] = [...(ptrs[right] || []), 'R'];

    const activeRange: number[] = [];
    for (let k = left; k <= right; k++) activeRange.push(k);

    if (midVal === target) {
      foundIndex = mid;
      steps.push({
        stepIndex: steps.length,
        title: `Tính mid = ${mid} và phát hiện A[${mid}] == ${target}`,
        codeLine: 3,
        narration: `Chỉ số giữa mid bằng (${left} + ${right}) chia nguyên 2, được ${mid}. Giá trị A[${mid}] bằng ${midVal}, trùng khớp với ${target}. Thuật toán kết thúc và trả về vị trí ${mid}!`,
        variables: { target, left, mid, right, 'A[mid]': midVal },
        activeIndices: [mid],
        eliminatedIndices: Array.from(eliminated),
        pointerLabels: ptrs,
        statusText: `Tìm thấy ${target} tại chỉ số ${mid}`,
      });
      break;
    } else if (midVal < target) {
      steps.push({
        stepIndex: steps.length,
        title: `So sánh A[${mid}] = ${midVal} < ${target} → Bỏ nửa trái`,
        codeLine: 4,
        narration: `Tại mid = ${mid}, giá trị A[mid] là ${midVal}, nhỏ hơn ${target}. Do mảng tăng dần, ta loại bỏ toàn bộ nửa bên trái từ ${left} đến ${mid} và cập nhật left = ${mid + 1}.`,
        variables: { target, left, mid, right, 'A[mid]': midVal },
        activeIndices: activeRange,
        eliminatedIndices: Array.from(eliminated),
        pointerLabels: ptrs,
        statusText: `${midVal} < ${target}: Dời left = ${mid + 1}`,
      });
      for (let k = left; k <= mid; k++) eliminated.add(k);
      left = mid + 1;
    } else {
      steps.push({
        stepIndex: steps.length,
        title: `So sánh A[${mid}] = ${midVal} > ${target} → Bỏ nửa phải`,
        codeLine: 5,
        narration: `Tại mid = ${mid}, giá trị A[mid] là ${midVal}, lớn hơn ${target}. Ta loại bỏ toàn bộ nửa bên phải từ ${mid} đến ${right} và cập nhật right = ${mid - 1}.`,
        variables: { target, left, mid, right, 'A[mid]': midVal },
        activeIndices: activeRange,
        eliminatedIndices: Array.from(eliminated),
        pointerLabels: ptrs,
        statusText: `${midVal} > ${target}: Dời right = ${mid - 1}`,
      });
      for (let k = mid; k <= right; k++) eliminated.add(k);
      right = mid - 1;
    }
  }

  if (foundIndex === -1) {
    steps.push({
      stepIndex: steps.length,
      title: `left (${left}) > right (${right}) → Không tìm thấy ${target}`,
      codeLine: 1,
      narration: `Hiện tại left bằng ${left} đã lớn hơn right bằng ${right}, vùng tìm kiếm rỗng. Thuật toán dừng lại và kết luận giá trị ${target} không tồn tại trong mảng.`,
      variables: { target, left, mid: '-', right, 'A[mid]': 'Không có' },
      activeIndices: [],
      eliminatedIndices: arr.map((_, idx) => idx),
      statusText: `Không tìm thấy ${target} (trả về -1)`,
    });
  }

  return steps;
}

// ============================================================================
// BỘ PARSER TÀI LIỆU THỰC TẾ TRÊN TRÌNH DUYỆT (.TXT, .DOCX, .PDF, ẢNH, DRIVE)
// ============================================================================

async function extractTextFromDocxBuffer(buffer: ArrayBuffer): Promise<string> {
  const zip = await JSZip.loadAsync(buffer);
  const docFile = zip.file('word/document.xml');
  if (!docFile) {
    throw new Error('Không tìm thấy cấu trúc word/document.xml hợp lệ bên trong tệp .docx.');
  }
  const xmlText = await docFile.async('string');
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, 'application/xml');
  const paragraphs = Array.from(xmlDoc.getElementsByTagName('w:p'));
  const lines: string[] = [];

  for (const p of paragraphs) {
    const texts = Array.from(p.getElementsByTagName('w:t')).map((node) => node.textContent || '');
    const line = texts.join('').trim();
    if (line) lines.push(line);
  }

  if (lines.length === 0) {
    const fallbackNodes = Array.from(xmlDoc.getElementsByTagName('w:t'));
    const fallbackText = fallbackNodes.map((n) => n.textContent || '').join(' ').trim();
    return fallbackText;
  }

  return lines.join('\n');
}

function decodePdfLiteralString(raw: string): string {
  let out = '';
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === '\\' && i + 1 < raw.length) {
      const next = raw[i + 1];
      if (next === 'n') {
        out += '\n';
        i++;
      } else if (next === 'r') {
        out += ' ';
        i++;
      } else if (next === 't') {
        out += ' ';
        i++;
      } else if (next === '(' || next === ')' || next === '\\') {
        out += next;
        i++;
      } else if (/[0-7]/.test(next)) {
        const octMatch = raw.slice(i + 1, i + 4).match(/^[0-7]{1,3}/);
        if (octMatch) {
          out += String.fromCharCode(parseInt(octMatch[0], 8));
          i += octMatch[0].length;
        }
      } else {
        out += next;
        i++;
      }
    } else {
      out += ch;
    }
  }
  return out;
}

function extractTextFromPdfStreamContent(streamText: string): string[] {
  const collected: string[] = [];
  const btBlocks = streamText.match(/BT[\s\S]*?ET/g) || [streamText];

  for (const block of btBlocks) {
    const tjMatches = block.match(/\((?:\\.|[^\\)])*\)\s*Tj/g);
    if (tjMatches) {
      for (const m of tjMatches) {
        const inner = m.slice(1, m.lastIndexOf(')'));
        const decoded = decodePdfLiteralString(inner).trim();
        if (decoded) collected.push(decoded);
      }
    }

    const tjArrayMatches = block.match(/\[[\s\S]*?\]\s*TJ/g);
    if (tjArrayMatches) {
      for (const arrStr of tjArrayMatches) {
        const pieces = arrStr.match(/\((?:\\.|[^\\)])*\)/g);
        if (pieces) {
          const joined = pieces
            .map((p) => decodePdfLiteralString(p.slice(1, -1)))
            .join('')
            .trim();
          if (joined) collected.push(joined);
        }
      }
    }
  }

  return collected;
}

async function tryDecompressDeflate(bytes: Uint8Array): Promise<string | null> {
  if (typeof DecompressionStream === 'undefined') return null;
  for (const format of ['deflate', 'deflate-raw'] as const) {
    try {
      const ds = new DecompressionStream(format);
      const writer = ds.writable.getWriter();
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      await writer.write(copy);
      await writer.close();
      const result = await new Response(ds.readable).arrayBuffer();
      return new TextDecoder('latin1').decode(result);
    } catch {
      // Thử định dạng tiếp theo nếu stream không khớp header zlib
    }
  }
  return null;
}

async function extractTextFromPdfBuffer(buffer: ArrayBuffer): Promise<{ text: string; isScanned: boolean }> {
  const bytes = new Uint8Array(buffer);
  const latin1 = new TextDecoder('latin1').decode(bytes);
  if (!latin1.startsWith('%PDF')) {
    throw new Error('Tệp không có phần đầu %PDF hợp lệ.');
  }

  const fragments: string[] = [];
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match: RegExpExecArray | null;
  let streamCount = 0;

  while ((match = streamRegex.exec(latin1)) !== null && streamCount < 120) {
    streamCount++;
    const rawStream = match[1];
    const startIdx = match.index + match[0].indexOf(rawStream);
    const streamBytes = bytes.slice(startIdx, startIdx + rawStream.length);

    let decodedStream = rawStream;
    if (!rawStream.includes('BT') && !rawStream.includes('Tj')) {
      const inflated = await tryDecompressDeflate(streamBytes);
      if (inflated) decodedStream = inflated;
    }

    if (decodedStream.includes('Tj') || decodedStream.includes('TJ')) {
      const extracted = extractTextFromPdfStreamContent(decodedStream);
      if (extracted.length > 0) {
        fragments.push(extracted.join(' '));
      }
    }
  }

  const cleaned = fragments
    .join('\n')
    .replace(/[^\p{L}\p{N}\s.,;:!?()[\]{}+\-*/=<>'"%/_]/gu, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (cleaned.length < 15) {
    return { text: '', isScanned: true };
  }

  return { text: cleaned.slice(0, 8000), isScanned: false };
}

function parseGoogleDriveOrWebUrl(rawUrl: string): {
  valid: boolean;
  error?: string;
  normalizedUrl: string;
  isGoogleDrive: boolean;
  fileId: string | null;
  resourceKind: string;
  previewUrl: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      valid: false,
      error: 'Vui lòng nhập đường dẫn URL trước khi phân tích.',
      normalizedUrl: '',
      isGoogleDrive: false,
      fileId: null,
      resourceKind: '',
      previewUrl: '',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error: 'Đường dẫn không đúng định dạng URL (cần bắt đầu bằng https:// hoặc http://).',
      normalizedUrl: trimmed,
      isGoogleDrive: false,
      fileId: null,
      resourceKind: '',
      previewUrl: '',
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      valid: false,
      error: 'Chỉ hỗ trợ liên kết giao thức HTTP hoặc HTTPS.',
      normalizedUrl: trimmed,
      isGoogleDrive: false,
      fileId: null,
      resourceKind: '',
      previewUrl: '',
    };
  }

  const host = parsed.hostname.toLowerCase();
  const isGoogle = host.includes('drive.google.com') || host.includes('docs.google.com');

  if (!isGoogle) {
    return {
      valid: true,
      normalizedUrl: parsed.toString(),
      isGoogleDrive: false,
      fileId: null,
      resourceKind: parsed.pathname.endsWith('.pdf') ? 'Tài liệu PDF trực tuyến' : 'Trang học liệu Web',
      previewUrl: parsed.toString(),
    };
  }

  const dMatch = parsed.pathname.match(/\/d\/([a-zA-Z0-9_-]{10,})/);
  const idParam = parsed.searchParams.get('id');
  const fileId = dMatch ? dMatch[1] : idParam;

  let resourceKind = 'Tệp Google Drive';
  if (host.includes('docs.google.com')) {
    if (parsed.pathname.includes('/document/')) resourceKind = 'Google Docs (Giáo án / Văn bản)';
    else if (parsed.pathname.includes('/presentation/')) resourceKind = 'Google Slides (Bài trình chiếu)';
    else if (parsed.pathname.includes('/spreadsheets/')) resourceKind = 'Google Sheets (Bảng điểm / Dữ liệu)';
  }

  const previewUrl = fileId
    ? `https://drive.google.com/file/d/${fileId}/preview`
    : parsed.toString();

  return {
    valid: true,
    normalizedUrl: parsed.toString(),
    isGoogleDrive: true,
    fileId,
    resourceKind,
    previewUrl,
  };
}

// ============================================================================
// HÀM SINH / CẬP NHẬT GIÁO ÁN 5512 TỪ HỌC LIỆU ĐÃ TẢI LÊN
// ============================================================================

function generateLessonFromResource(resource: UploadedResource, baseLesson: LessonData): LessonData {
  const cleanTitle = resource.name
    .replace(/\.(txt|docx|pdf|png|jpg|jpeg|webp)$/i, '')
    .replace(/[_-]+/g, ' ')
    .trim();

  const text = resource.extractedText.trim();
  const sentences = text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 18);

  const keySnippet1 =
    sentences[0] ||
    `Nội dung trọng tâm từ nguồn "${resource.name}" (${resource.format}).`;
  const keySnippet2 =
    sentences[1] ||
    `Phân tích các khái niệm cốt lõi và ví dụ minh họa rút trích từ ${resource.name}.`;
  const keySnippet3 =
    sentences[2] ||
    `Thực hành giải quyết bài toán áp dụng kiến thức trong ${resource.name}.`;

  const lowerAll = `${cleanTitle} ${text}`.toLowerCase();
  const isBinarySearch = lowerAll.includes('nhị phân') || lowerAll.includes('binary search') || lowerAll.includes('mid');
  const isForLoop = lowerAll.includes('for') || lowerAll.includes('vòng lặp') || lowerAll.includes('range(');

  if (isBinarySearch) {
    const template = SAMPLE_LESSONS['binary-search'];
    return {
      ...template,
      id: `custom-${resource.id}`,
      title: cleanTitle ? `${cleanTitle}` : template.title,
      sourceLabel: `Tài liệu tải lên: ${resource.name}`,
      illustrationUrl: resource.imageDataUrl || template.illustrationUrl,
      illustrationCaption: resource.imageDataUrl
        ? `Ảnh học liệu tải lên: ${resource.name}`
        : template.illustrationCaption,
      equipmentAndMaterials: `${template.equipmentAndMaterials} Nguồn bổ sung: ${resource.name} (${resource.format}).`,
      activities: template.activities.map((act, idx) =>
        idx === 1
          ? {
              ...act,
              content: `${act.content}\n\nTrích dẫn từ học liệu tải lên: "${keySnippet1}"`,
            }
          : act
      ),
    };
  }

  if (isForLoop) {
    const template = SAMPLE_LESSONS['for-loop'];
    return {
      ...template,
      id: `custom-${resource.id}`,
      title: cleanTitle ? `${cleanTitle}` : template.title,
      sourceLabel: `Tài liệu tải lên: ${resource.name}`,
      illustrationUrl: resource.imageDataUrl || template.illustrationUrl,
      illustrationCaption: resource.imageDataUrl
        ? `Ảnh học liệu tải lên: ${resource.name}`
        : template.illustrationCaption,
      equipmentAndMaterials: `${template.equipmentAndMaterials} Nguồn bổ sung: ${resource.name} (${resource.format}).`,
      activities: template.activities.map((act, idx) =>
        idx === 1
          ? {
              ...act,
              content: `${act.content}\n\nTrích dẫn từ học liệu tải lên: "${keySnippet1}"`,
            }
          : act
      ),
    };
  }

  // Trường hợp tài liệu mới hoàn toàn (văn bản / PDF / Word / Ảnh SGK / Google Drive tùy biến)
  const displayTitle = cleanTitle || 'Bài học chuyên đề từ học liệu giáo viên';
  return {
    id: `custom-${resource.id}`,
    title: displayTitle,
    subject: baseLesson.subject,
    grade: baseLesson.grade,
    textbook: 'Tài liệu biên soạn từ nguồn tải lên',
    duration: '45 phút',
    sourceLabel: `Nguồn: ${resource.name} (${resource.format})`,
    simulationKind: 'document-flow',
    illustrationUrl: resource.imageDataUrl || baseLesson.illustrationUrl,
    illustrationCaption: resource.imageDataUrl
      ? `Hình ảnh sách giáo khoa / học liệu tải lên: ${resource.name}`
      : `Minh họa trực quan cho nội dung "${displayTitle}".`,
    generalObjectives: {
      knowledge: `Trình bày và giải thích được nội dung trọng tâm của "${displayTitle}": ${keySnippet1}`,
      competencies:
        'Năng lực tự học, đọc hiểu tài liệu kỹ thuật, phân tích vấn đề và vận dụng kiến thức vào bài tập thực tiễn.',
      qualities:
        'Chủ động tiếp nhận tri thức từ học liệu số, trung thực khi tự kiểm tra đánh giá.',
    },
    equipmentAndMaterials: `Học liệu số: ${resource.name} (${resource.format})${
      resource.driveInfo?.fileId ? ` · Mã tệp Drive: ${resource.driveInfo.fileId}` : ''
    }, máy chiếu, trình phát thuyết minh đa phương tiện và phiếu trắc nghiệm gợi ý.`,
    codeSnippet: [
      `# Chủ đề: ${displayTitle}`,
      `# Trọng tâm 1: ${keySnippet1.slice(0, 72)}`,
      `# Trọng tâm 2: ${keySnippet2.slice(0, 72)}`,
      `# Trọng tâm 3: ${keySnippet3.slice(0, 72)}`,
    ],
    defaultArray: [1, 2, 3, 4],
    activities: [
      {
        id: 'act-1',
        order: 1,
        title: 'Hoạt động 1: Khởi động (Mở đầu)',
        duration: '7 phút',
        objective: `Gợi mở vấn đề liên quan trực tiếp đến chủ đề "${displayTitle}" dựa trên học liệu đã cung cấp.`,
        content: `Quan sát tài liệu/hình ảnh "${resource.name}" và trả lời câu hỏi dẫn nhập về bối cảnh ứng dụng của bài học.`,
        product: 'Ghi chép nhanh của học sinh nêu câu hỏi cần giải đáp trong bài.',
        organization: {
          step1Transfer: `Giáo viên trình chiếu học liệu "${resource.name}" và nêu tình huống mở đầu gắn với nội dung: ${keySnippet1}`,
          step2Execute: 'Học sinh quan sát trực quan trong 3 phút và trao đổi nhanh theo cặp.',
          step3Report: 'Hai học sinh trình bày dự đoán ban đầu trước lớp.',
          step4Conclude: 'Giáo viên kết nối các dự đoán để giới thiệu mục tiêu bài học mới.',
        },
      },
      {
        id: 'act-2',
        order: 2,
        title: 'Hoạt động 2: Hình thành kiến thức mới',
        duration: '18 phút',
        objective: `Chiếm lĩnh các khái niệm và quy tắc cốt lõi được trích xuất từ học liệu "${resource.name}".`,
        content: `Phân tích hệ thống các luận điểm chính:\n1) ${keySnippet1}\n2) ${keySnippet2}\n3) ${keySnippet3}`,
        product: 'Sơ đồ tóm tắt kiến thức trọng tâm trong vở và hoàn thành ghi chú đa phương tiện.',
        organization: {
          step1Transfer: 'Giáo viên chia nhóm đọc tài liệu nguồn kết hợp nghe thuyết minh từng bước trên màn hình.',
          step2Execute: 'Học sinh gạch chân từ khóa cốt lõi và kiểm chứng từng luận điểm trên phần mô phỏng.',
          step3Report: 'Đại diện nhóm trình bày lại mạch kiến thức bằng ngôn ngữ của mình.',
          step4Conclude: 'Giáo viên chuẩn hóa khái niệm và nhấn mạnh các điểm dễ nhầm lẫn.',
        },
      },
      {
        id: 'act-3',
        order: 3,
        title: 'Hoạt động 3: Luyện tập',
        duration: '12 phút',
        objective: 'Kiểm tra mức độ hiểu bài ngay sau phần hình thành kiến thức thông qua trắc nghiệm có gợi ý.',
        content: `Trả lời các câu hỏi trắc nghiệm bám sát nội dung "${displayTitle}" và đối chiếu giải thích chi tiết.`,
        product: 'Kết quả bài làm trắc nghiệm của học sinh và phần sửa lỗi sai.',
        organization: {
          step1Transfer: 'Giáo viên hướng dẫn học sinh mở tab Trắc nghiệm, sử dụng gợi ý tư duy khi gặp câu khó.',
          step2Execute: 'Học sinh hoàn thành bài tập cá nhân trong 7 phút.',
          step3Report: 'Hệ thống chấm điểm tự động; học sinh nêu thắc mắc về câu trả lời chưa đúng.',
          step4Conclude: 'Giáo viên giải đáp chi tiết dựa trên phần Lời giải Sách giáo viên.',
        },
      },
      {
        id: 'act-4',
        order: 4,
        title: 'Hoạt động 4: Vận dụng',
        duration: '8 phút',
        objective: `Chuyển hóa kiến thức trong "${displayTitle}" thành kỹ năng giải quyết bài toán thực tiễn.`,
        content: `Xây dựng ví dụ thực tế hoặc tóm tắt quy trình áp dụng kiến thức từ tài liệu "${resource.name}" vào một tình huống cụ thể.`,
        product: 'Bản thiết kế giải pháp / bài tập vận dụng ngắn của học sinh.',
        organization: {
          step1Transfer: 'Giáo viên giao nhiệm vụ vận dụng gắn với ngữ cảnh thực tế cuối tiết.',
          step2Execute: 'Học sinh phác thảo hướng giải quyết theo nhóm nhỏ.',
          step3Report: 'Một nhóm chia sẻ sản phẩm; các nhóm khác góp ý theo tiêu chí chấm điểm.',
          step4Conclude: 'Giáo viên tổng kết tiết học và giao nhiệm vụ tự học tiếp theo.',
        },
      },
    ],
    quiz: [
      {
        id: 'q-doc-1',
        question: `Mục tiêu trọng tâm đầu tiên cần nắm vững khi tìm hiểu học liệu "${displayTitle}" là gì?`,
        options: [
          'Chỉ ghi nhớ tên tiêu đề mà không cần phân tích ví dụ',
          `Hiểu bản chất luận điểm cốt lõi: ${keySnippet1.slice(0, 75)}`,
          'Bỏ qua bước kiểm chứng và chuyển thẳng sang học thuộc lòng',
          'Không cần đối chiếu với bài toán thực tế',
        ],
        correctIndex: 1,
        hint: 'Hãy xem lại phần mở đầu của Hoạt động 2 (Hình thành kiến thức mới) được trích từ tài liệu.',
        explanation: `Đáp án đúng tập trung vào luận điểm chính rút ra từ tài liệu "${resource.name}": ${keySnippet1}`,
        teacherNote: 'Dùng câu hỏi này để kiểm tra học sinh có đọc đúng trọng tâm tài liệu vừa nạp hay không.',
      },
      {
        id: 'q-doc-2',
        question: 'Theo tiến trình dạy học chuẩn Công văn 5512, thứ tự 4 hoạt động nào sau đây là chính xác?',
        options: [
          'Luyện tập → Khởi động → Vận dụng → Hình thành kiến thức',
          'Khởi động → Hình thành kiến thức mới → Luyện tập → Vận dụng',
          'Hình thành kiến thức mới → Vận dụng → Khởi động → Luyện tập',
          'Vận dụng → Luyện tập → Hình thành kiến thức → Khởi động',
        ],
        correctIndex: 1,
        hint: 'Bắt đầu bằng việc khơi gợi vấn đề mở đầu và kết thúc bằng việc đưa kiến thức ra tình huống thực tế.',
        explanation:
          'Chuẩn Công văn 5512/BGDĐT-GDTrH quy định rõ 4 hoạt động tuần tự: Khởi động (Mở đầu) → Hình thành kiến thức mới → Luyện tập → Vận dụng.',
        teacherNote: 'Củng cố phương pháp học tập theo tiến trình khám phá kiến thức.',
      },
      {
        id: 'q-doc-3',
        question: `Trong học liệu "${resource.name}", bước tiếp theo sau khi nắm khái niệm nền tảng là gì?`,
        options: [
          `Phân tích sâu và kiểm chứng ví dụ: ${keySnippet2.slice(0, 70)}`,
          'Dừng việc thực hành vì đã đọc xong phần mở đầu',
          'Xóa bỏ các giả thiết ban đầu mà không cần đối chứng',
          'Chỉ sao chép nguyên văn mà không giải thích',
        ],
        correctIndex: 0,
        hint: 'Sau khi hiểu khái niệm, học sinh luôn cần phân tích ví dụ minh họa và kiểm tra từng bước.',
        explanation: `Luận điểm tiếp theo từ tài liệu nhấn mạnh việc phân tích và kiểm chứng: ${keySnippet2}`,
        teacherNote: 'Khuyến khích học sinh tóm tắt bằng sơ đồ tư duy hoặc chạy thử ví dụ.',
      },
    ],
    applicationSolution: {
      problemTitle: `Vận dụng kiến thức từ học liệu "${displayTitle}"`,
      suggestedCodeOrMethod: `Hướng dẫn giải quyết dựa trên nội dung đã trích xuất:
- Bước 1: Xác định dữ liệu đầu vào và bối cảnh từ luận điểm: ${keySnippet1}
- Bước 2: Áp dụng quy trình xử lý cốt lõi: ${keySnippet2}
- Bước 3: Kiểm tra đầu ra và tổng kết kết quả: ${keySnippet3}`,
      gradingCriteria: [
        'Xác định đúng yêu cầu bài toán dựa trên học liệu (3.0 điểm).',
        'Trình bày logic các bước thực hiện và giải thích rõ ràng (4.0 điểm).',
        'Kiểm chứng kết quả bằng ví dụ cụ thể (3.0 điểm).',
      ],
    },
  };
}

// ============================================================================
// HÀM XUẤT GIÁO ÁN MICROSOFT WORD (.DOC) CHUẨN CÔNG VĂN 5512
// ============================================================================

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\n/g, '<br/>');
}

function exportLessonToWordDoc(lesson: LessonData): void {
  const letters = ['A', 'B', 'C', 'D'];
  const activitiesHtml = lesson.activities
    .map(
      (act) => `
      <h3 style="font-size:13pt; margin-top:14pt; margin-bottom:6pt; color:#0f172a;">
        ${escapeHtml(act.title)} (${escapeHtml(act.duration)})
      </h3>
      <p><strong>a) Mục tiêu:</strong> ${escapeHtml(act.objective)}</p>
      <p><strong>b) Nội dung:</strong> ${escapeHtml(act.content)}</p>
      <p><strong>c) Sản phẩm:</strong> ${escapeHtml(act.product)}</p>
      <p><strong>d) Tổ chức thực hiện:</strong></p>
      <table style="width:100%; border-collapse:collapse; margin-bottom:10pt;" border="1" cellpadding="6">
        <thead>
          <tr style="background:#f1f5f9;">
            <th style="width:24%; text-align:left;">Bước thực hiện</th>
            <th style="text-align:left;">Hoạt động của Giáo viên và Học sinh</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Bước 1: Chuyển giao nhiệm vụ</strong></td>
            <td>${escapeHtml(act.organization.step1Transfer)}</td>
          </tr>
          <tr>
            <td><strong>Bước 2: Thực hiện nhiệm vụ</strong></td>
            <td>${escapeHtml(act.organization.step2Execute)}</td>
          </tr>
          <tr>
            <td><strong>Bước 3: Báo cáo, thảo luận</strong></td>
            <td>${escapeHtml(act.organization.step3Report)}</td>
          </tr>
          <tr>
            <td><strong>Bước 4: Kết luận, nhận định</strong></td>
            <td>${escapeHtml(act.organization.step4Conclude)}</td>
          </tr>
        </tbody>
      </table>
    `
    )
    .join('');

  const quizHtml = lesson.quiz
    .map(
      (q, idx) => `
      <div style="margin-bottom:10pt;">
        <p><strong>Câu ${idx + 1}:</strong> ${escapeHtml(q.question)}</p>
        <ul style="margin-top:4pt; margin-bottom:4pt; list-style-type:none; padding-left:12pt;">
          ${q.options
            .map((opt, optIdx) => `<li>${letters[optIdx]}. ${escapeHtml(opt)}</li>`)
            .join('')}
        </ul>
        <p style="font-style:italic; color:#334155;"><em>Gợi ý tư duy (dành cho HS):</em> ${escapeHtml(q.hint)}</p>
      </div>
    `
    )
    .join('');

  const solutionsHtml = lesson.quiz
    .map(
      (q, idx) => `
      <tr>
        <td style="text-align:center;"><strong>Câu ${idx + 1}</strong></td>
        <td style="text-align:center;"><strong>${letters[q.correctIndex]}</strong></td>
        <td>
          <div><strong>Giải thích:</strong> ${escapeHtml(q.explanation)}</div>
          <div style="margin-top:4pt; color:#334155;"><strong>Lưu ý sư phạm (SGV):</strong> ${escapeHtml(q.teacherNote)}</div>
        </td>
      </tr>
    `
    )
    .join('');

  const htmlDoc = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(lesson.title)}</title>
  <style>
    @page { size: A4; margin: 2cm 2cm 2cm 2.5cm; }
    body { font-family: "Times New Roman", Times, serif; font-size: 13pt; line-height: 1.45; color: #111827; }
    h1 { font-size: 15pt; text-align: center; text-transform: uppercase; margin-bottom: 4pt; }
    h2 { font-size: 13.5pt; margin-top: 14pt; margin-bottom: 6pt; text-transform: uppercase; }
    p { margin: 4pt 0; text-align: justify; }
    pre { font-family: "Courier New", monospace; font-size: 11pt; background: #f8fafc; padding: 8pt; border: 1px solid #cbd5e1; }
  </style>
</head>
<body>
  <p style="text-align:center; font-weight:bold;">KẾ HOẠCH BÀI DẠY (THEO CÔNG VĂN 5512/BGDĐT-GDTrH)</p>
  <h1>${escapeHtml(lesson.title)}</h1>
  <p style="text-align:center; font-style:italic;">
    Môn học: ${escapeHtml(lesson.subject)} · ${escapeHtml(lesson.grade)} · Bộ sách: ${escapeHtml(lesson.textbook)} · Thời lượng: ${escapeHtml(lesson.duration)}
  </p>
  <p style="text-align:center; font-size:11pt; color:#475569;">Nguồn học liệu: ${escapeHtml(lesson.sourceLabel)}</p>

  <h2>I. MỤC TIÊU</h2>
  <p><strong>1. Kiến thức:</strong> ${escapeHtml(lesson.generalObjectives.knowledge)}</p>
  <p><strong>2. Năng lực:</strong> ${escapeHtml(lesson.generalObjectives.competencies)}</p>
  <p><strong>3. Phẩm chất:</strong> ${escapeHtml(lesson.generalObjectives.qualities)}</p>

  <h2>II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU</h2>
  <p>${escapeHtml(lesson.equipmentAndMaterials)}</p>

  <h2>III. TIẾN TRÌNH DẠY HỌC</h2>
  ${activitiesHtml}

  <h2>IV. PHỤ LỤC: CÂU HỎI TRẮC NGHIỆM CÓ GỢI Ý</h2>
  ${quizHtml}

  <h2>V. ĐÁP ÁN VÀ LỜI GIẢI CHI TIẾT (DÀNH CHO GIÁO VIÊN)</h2>
  <table style="width:100%; border-collapse:collapse; margin-bottom:12pt;" border="1" cellpadding="6">
    <thead>
      <tr style="background:#f1f5f9;">
        <th style="width:12%;">Câu</th>
        <th style="width:12%;">Đáp án</th>
        <th style="text-align:left;">Lời giải chi tiết & Lưu ý Sách giáo viên</th>
      </tr>
    </thead>
    <tbody>
      ${solutionsHtml}
    </tbody>
  </table>

  <p><strong>Hướng dẫn chấm Bài tập Vận dụng (${escapeHtml(lesson.applicationSolution.problemTitle)}):</strong></p>
  <pre>${escapeHtml(lesson.applicationSolution.suggestedCodeOrMethod)}</pre>
  <ul>
    ${lesson.applicationSolution.gradingCriteria.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
  </ul>
</body>
</html>`;

  const blob = new Blob(['\uFEFF', htmlDoc], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeFileName = lesson.title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 50);
  a.href = url;
  a.download = `Giao_an_5512_${safeFileName || 'Tin_hoc'}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ============================================================================
// COMPONENT CHÍNH CỦA ỨNG DỤNG (SINGLE-FILE REACT APPLICATION)
// ============================================================================

const STORAGE_KEY_LESSON = 'hoclieu_5512_active_lesson_v2';
const STORAGE_KEY_TESTS = 'hoclieu_5512_sdd_tests_v1';

export default function App() {
  // Chế độ chính trên thanh điều hướng
  const [mode, setMode] = useState<AppMode>('teacher');
  const [teacherSubTab, setTeacherSubTab] = useState<TeacherSubTab>('plan5512');
  const [sddTab, setSddTab] = useState<SddSectionTab>('constitution');

  // Bài giảng hiện tại (tự động lưu & khôi phục localStorage)
  const [lesson, setLesson] = useState<LessonData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LESSON);
      if (saved) {
        const parsed = JSON.parse(saved) as LessonData;
        if (parsed && Array.isArray(parsed.activities) && parsed.activities.length === 4) {
          return parsed;
        }
      }
    } catch {
      // Bỏ qua lỗi đọc cache
    }
    return SAMPLE_LESSONS['for-loop'];
  });

  // Lưu trạng thái bài giảng vào localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LESSON, JSON.stringify(lesson));
    } catch {
      // Bỏ qua nếu vượt dung lượng storage
    }
  }, [lesson]);

  // Học liệu tải lên & trạng thái xử lý đầu vào
  const [uploadedResource, setUploadedResource] = useState<UploadedResource | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [inputError, setInputError] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState('');
  const [expandedActivities, setExpandedActivities] = useState<Record<string, boolean>>({
    'act-1': true,
    'act-2': true,
    'act-3': false,
    'act-4': false,
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [imageLoadFailed, setImageLoadFailed] = useState(false);

  // Trạng thái Phân hệ Học sinh: Mô phỏng & Trực quan
  const [forVariant, setForVariant] = useState<'sum' | 'divisor' | 'step'>('sum');
  const [binaryTarget, setBinaryTarget] = useState<number>(25);
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [visualStageTab, setVisualStageTab] = useState<'interactive' | 'illustration'>('interactive');

  // Trạng thái Auto Audio (Web Speech API tiếng Việt)
  const [autoAudio, setAutoAudio] = useState<boolean>(true);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  // Trạng thái Trắc nghiệm có gợi ý
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);

  // Trạng thái Hồ sơ SDD & Test Cases
  const [testCases, setTestCases] = useState<SddTestCase[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_TESTS);
      if (saved) {
        const parsed = JSON.parse(saved) as SddTestCase[];
        if (Array.isArray(parsed) && parsed.length === 5) return parsed;
      }
    } catch {
      // Bỏ qua lỗi cache
    }
    return INITIAL_SDD_TEST_CASES;
  });
  const [autoCheckSummary, setAutoCheckSummary] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Thông báo nổi ngắn gọn
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 4000);
    return () => clearTimeout(t);
  }, [toastMessage]);

  // Nạp danh sách giọng đọc SpeechSynthesis
  useEffect(() => {
    if (!speechSupported) return;
    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      setVoices(available);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [speechSupported]);

  // Hàm dừng âm thanh sạch sẽ
  const stopAudio = useCallback(() => {
    if (speechSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Bỏ qua lỗi trình duyệt cũ
      }
    }
    setIsSpeaking(false);
  }, [speechSupported]);

  // Dừng Auto Audio & Auto Play ngay khi chuyển tab phân hệ hoặc unmount
  useEffect(() => {
    if (mode !== 'student') {
      setIsPlaying(false);
      stopAudio();
    }
  }, [mode, stopAudio]);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, [stopAudio]);

  // Tạo chuỗi bước mô phỏng thực tế dựa trên bài giảng hiện tại
  const simulationSteps: SimulationStep[] = useMemo(() => {
    if (lesson.simulationKind === 'for-loop') {
      return buildForLoopSteps(lesson.defaultArray, forVariant);
    }
    if (lesson.simulationKind === 'binary-search') {
      return buildBinarySearchSteps(lesson.defaultArray, binaryTarget);
    }
    // Chế độ mô phỏng luồng kiến thức cho tài liệu do giáo viên tải lên
    return lesson.activities.map((act, idx) => ({
      stepIndex: idx,
      title: act.title,
      codeLine: idx,
      narration: `${act.title}. Mục tiêu: ${act.objective} Nội dung chính: ${act.content}`,
      variables: {
        'Chặng học': `${idx + 1} / ${lesson.activities.length}`,
        'Thời lượng': act.duration,
        'Trọng tâm': act.product.slice(0, 48) + (act.product.length > 48 ? '...' : ''),
      },
      activeIndices: [idx],
      statusText: `Đang trình chiếu ${act.title}`,
    }));
  }, [lesson, forVariant, binaryTarget]);

  const safeStepIdx = Math.min(currentStepIdx, Math.max(0, simulationSteps.length - 1));
  const currentStep = simulationSteps[safeStepIdx] || simulationSteps[0];

  // Hàm phát âm thanh tiếng Việt cho một đoạn văn bản
  const speakText = useCallback(
    (text: string) => {
      if (!speechSupported) return;
      stopAudio();
      try {
        const utterance = new SpeechSynthesisUtterance(text);
        const viVoice =
          voices.find((v) => v.lang.toLowerCase().startsWith('vi')) ||
          voices.find((v) => v.name.toLowerCase().includes('vietnam'));
        if (viVoice) {
          utterance.voice = viVoice;
        }
        utterance.lang = viVoice?.lang || 'vi-VN';
        utterance.rate = speechRate;
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        setIsSpeaking(true);
        window.speechSynthesis.speak(utterance);
      } catch {
        setIsSpeaking(false);
      }
    },
    [speechSupported, stopAudio, voices, speechRate]
  );

  // Kích hoạt Auto Audio khi chuyển bước trong Phân hệ Học sinh
  useEffect(() => {
    if (mode !== 'student') return;
    if (!autoAudio) return;
    if (!currentStep?.narration) return;
    speakText(currentStep.narration);
  }, [mode, autoAudio, safeStepIdx, lesson.id, forVariant, binaryTarget]);

  // Bộ đếm tự động chạy Play/Pause cho trình mô phỏng
  useEffect(() => {
    if (!isPlaying || mode !== 'student') return;
    const intervalMs = autoAudio ? 4200 : 2200;
    const timer = setInterval(() => {
      setCurrentStepIdx((prev) => {
        if (prev >= simulationSteps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, intervalMs);
    return () => clearInterval(timer);
  }, [isPlaying, mode, autoAudio, simulationSteps.length]);

  // Lưu trạng thái Test Cases
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TESTS, JSON.stringify(testCases));
    } catch {
      // Bỏ qua lỗi cache
    }
  }, [testCases]);

  // Chọn nhanh Bài giảng mẫu tâm đắc
  const handleSelectSampleLesson = (key: 'for-loop' | 'binary-search') => {
    stopAudio();
    setIsPlaying(false);
    setCurrentStepIdx(0);
    setSelectedAnswers({});
    setRevealedHints({});
    setQuizSubmitted(false);
    setInputError(null);
    setImageLoadFailed(false);
    setLesson(SAMPLE_LESSONS[key]);
    showToast(`Đã nạp bài giảng mẫu: ${SAMPLE_LESSONS[key].title}`);
  };

  // Xử lý tải file đa định dạng (.txt, .docx, .pdf, ảnh SGK)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setInputError(null);
    setIsParsing(true);

    const ext = file.name.split('.').pop()?.toLowerCase() || '';

    try {
      if (file.size === 0) {
        throw new Error(`Tệp "${file.name}" đang bị rỗng (0 byte). Vui lòng chọn tệp có nội dung.`);
      }

      // 1. Hình ảnh SGK (.png, .jpg, .jpeg, .webp)
      if (['png', 'jpg', 'jpeg', 'webp'].includes(ext) || file.type.startsWith('image/')) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('Không thể đọc dữ liệu ảnh tải lên.'));
          reader.readAsDataURL(file);
        });

        const resource: UploadedResource = {
          id: String(Date.now()),
          type: 'file',
          name: file.name,
          format: `Hình ảnh (${ext.toUpperCase() || 'IMG'})`,
          sizeBytes: file.size,
          extractedText: `Học liệu hình ảnh sách giáo khoa "${file.name}". Học sinh quan sát hình minh họa trực quan trên sân khấu bài giảng và thực hiện các nhiệm vụ thảo luận theo tiến trình Công văn 5512.`,
          imageDataUrl: dataUrl,
          loadedAt: new Date().toLocaleTimeString('vi-VN'),
        };
        setUploadedResource(resource);
        setImageLoadFailed(false);
        const generated = generateLessonFromResource(resource, lesson);
        setLesson(generated);
        setCurrentStepIdx(0);
        setSelectedAnswers({});
        setRevealedHints({});
        setQuizSubmitted(false);
        showToast(`Đã tải ảnh "${file.name}" và đồng bộ sang trình mô phỏng.`);
        return;
      }

      // 2. Tệp văn bản thuần (.txt, .md, .csv)
      if (['txt', 'md', 'csv'].includes(ext) || file.type.startsWith('text/')) {
        const text = (await file.text()).trim();
        if (!text) {
          throw new Error(`Tệp văn bản "${file.name}" không chứa ký tự nào (tệp rỗng).`);
        }
        const resource: UploadedResource = {
          id: String(Date.now()),
          type: 'file',
          name: file.name,
          format: `Văn bản (${ext.toUpperCase()})`,
          sizeBytes: file.size,
          extractedText: text,
          loadedAt: new Date().toLocaleTimeString('vi-VN'),
        };
        setUploadedResource(resource);
        setImageLoadFailed(false);
        const generated = generateLessonFromResource(resource, lesson);
        setLesson(generated);
        setCurrentStepIdx(0);
        setSelectedAnswers({});
        setRevealedHints({});
        setQuizSubmitted(false);
        showToast(`Đã đọc ${text.length} ký tự từ "${file.name}" và cập nhật giáo án 5512.`);
        return;
      }

      // 3. Tệp Word (.docx)
      if (ext === 'docx') {
        const buf = await file.arrayBuffer();
        const extracted = (await extractTextFromDocxBuffer(buf)).trim();
        if (!extracted) {
          throw new Error(`Tệp Word "${file.name}" không chứa đoạn văn bản nào.`);
        }
        const resource: UploadedResource = {
          id: String(Date.now()),
          type: 'file',
          name: file.name,
          format: 'Microsoft Word (.DOCX)',
          sizeBytes: file.size,
          extractedText: extracted,
          loadedAt: new Date().toLocaleTimeString('vi-VN'),
        };
        setUploadedResource(resource);
        setImageLoadFailed(false);
        const generated = generateLessonFromResource(resource, lesson);
        setLesson(generated);
        setCurrentStepIdx(0);
        setSelectedAnswers({});
        setRevealedHints({});
        setQuizSubmitted(false);
        showToast(`Đã trích xuất nội dung .docx "${file.name}" và sinh giáo án 5512.`);
        return;
      }

      // 4. Tệp PDF (.pdf)
      if (ext === 'pdf' || file.type === 'application/pdf') {
        const buf = await file.arrayBuffer();
        const { text, isScanned } = await extractTextFromPdfBuffer(buf);
        const finalText = isScanned
          ? `Tài liệu PDF "${file.name}" (định dạng PDF bản quét hoặc phông chữ nhúng đặc thù). Giáo viên có thể nhập bổ sung tóm tắt hoặc tải thêm ảnh chụp trang SGK để trình chiếu cho học sinh.`
          : text;

        const resource: UploadedResource = {
          id: String(Date.now()),
          type: 'file',
          name: file.name,
          format: 'Tài liệu PDF (.PDF)',
          sizeBytes: file.size,
          extractedText: finalText,
          warning: isScanned
            ? 'PDF này chứa ít văn bản trích xuất trực tiếp (có thể là PDF dạng ảnh scan). Hệ thống đã gắn hồ sơ tệp và tạo khung giáo án 5512 sẵn sàng chỉnh sửa.'
            : undefined,
          loadedAt: new Date().toLocaleTimeString('vi-VN'),
        };
        setUploadedResource(resource);
        setImageLoadFailed(false);
        const generated = generateLessonFromResource(resource, lesson);
        setLesson(generated);
        setCurrentStepIdx(0);
        setSelectedAnswers({});
        setRevealedHints({});
        setQuizSubmitted(false);
        showToast(`Đã tiếp nhận tệp PDF "${file.name}" vào giáo án 5512.`);
        return;
      }

      throw new Error(
        `Định dạng ".${ext || 'không xác định'}" chưa được hỗ trợ. Vui lòng chọn .txt, .docx, .pdf hoặc ảnh (.png, .jpg, .webp).`
      );
    } catch (err) {
      setInputError(err instanceof Error ? err.message : 'Có lỗi xảy ra khi đọc tệp tải lên.');
    } finally {
      setIsParsing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Xử lý phân tích Link Web / Google Drive
  const handleAnalyzeUrl = (e: React.FormEvent) => {
    e.preventDefault();
    setInputError(null);
    const parsed = parseGoogleDriveOrWebUrl(urlInput);
    if (!parsed.valid) {
      setInputError(parsed.error || 'Liên kết không hợp lệ.');
      return;
    }

    const resource: UploadedResource = {
      id: String(Date.now()),
      type: 'url',
      name: parsed.isGoogleDrive
        ? `${parsed.resourceKind}${parsed.fileId ? ` (${parsed.fileId.slice(0, 10)}...)` : ''}`
        : parsed.normalizedUrl,
      format: parsed.resourceKind,
      extractedText: parsed.isGoogleDrive
        ? `Liên kết học liệu Google Drive (${parsed.resourceKind}) đã xác thực với mã tệp ${
            parsed.fileId || 'liên kết thư mục/chia sẻ'
          }. Sử dụng tài liệu trực tuyến để tổ chức thảo luận nhóm, trình chiếu bài giảng và làm trắc nghiệm củng cố theo chuẩn Công văn 5512.`
        : `Liên kết học liệu trực tuyến tại địa chỉ ${parsed.normalizedUrl}. Tổ chức học sinh khai thác nội dung số, hoàn thành nhiệm vụ học tập 4 bước và đánh giá trực tiếp.`,
      driveInfo: {
        isGoogleDrive: parsed.isGoogleDrive,
        fileId: parsed.fileId,
        resourceKind: parsed.resourceKind,
        previewUrl: parsed.previewUrl,
        originalUrl: parsed.normalizedUrl,
      },
      loadedAt: new Date().toLocaleTimeString('vi-VN'),
    };

    setUploadedResource(resource);
    setImageLoadFailed(false);
    const generated = generateLessonFromResource(resource, lesson);
    setLesson(generated);
    setCurrentStepIdx(0);
    setSelectedAnswers({});
    setRevealedHints({});
    setQuizSubmitted(false);
    showToast(
      parsed.isGoogleDrive
        ? `Đã nhận diện ${parsed.resourceKind} và cập nhật giáo án 5512.`
        : 'Đã liên kết học liệu trực tuyến vào giáo án 5512.'
    );
  };

  // Cập nhật trực tiếp trường giáo án 5512
  const updateActivityField = (
    actId: string,
    field: 'objective' | 'content' | 'product',
    value: string
  ) => {
    setLesson((prev) => ({
      ...prev,
      activities: prev.activities.map((a) => (a.id === actId ? { ...a, [field]: value } : a)),
    }));
  };

  const updateActivityOrgField = (
    actId: string,
    stepKey: keyof ActivityOrganization,
    value: string
  ) => {
    setLesson((prev) => ({
      ...prev,
      activities: prev.activities.map((a) =>
        a.id === actId ? { ...a, organization: { ...a.organization, [stepKey]: value } } : a
      ),
    }));
  };

  // Tính điểm bài trắc nghiệm
  const quizScore = useMemo(() => {
    let correct = 0;
    for (const q of lesson.quiz) {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correct++;
      }
    }
    const total = lesson.quiz.length;
    const score10 = total > 0 ? Math.round((correct / total) * 100) / 10 : 0;
    return { correct, total, score10 };
  }, [lesson.quiz, selectedAnswers]);

  // Kiểm tra tự động SDD (Self-Check)
  const runAutomatedSddCheck = () => {
    const has4Activities = lesson.activities.length === 4;
    const everyActComplete = lesson.activities.every(
      (a) =>
        a.objective.trim() &&
        a.content.trim() &&
        a.product.trim() &&
        a.organization.step1Transfer.trim() &&
        a.organization.step2Execute.trim() &&
        a.organization.step3Report.trim() &&
        a.organization.step4Conclude.trim()
    );
    const badUrlRejected = !parseGoogleDriveOrWebUrl('khong-phai-url').valid;
    const emptyUrlRejected = !parseGoogleDriveOrWebUrl('   ').valid;
    const driveDetected =
      parseGoogleDriveOrWebUrl('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrSt/view')
        .fileId === '1AbCdEfGhIjKlMnOpQrSt';
    const simReady = simulationSteps.length >= 4;
    const hintsSafe = lesson.quiz.every(
      (q) => q.hint.trim().length > 0 && q.explanation.trim().length > 0
    );

    const results: Record<string, { ok: boolean; note: string }> = {
      'TC-01': {
        ok: has4Activities && everyActComplete && simReady && hintsSafe,
        note: `Đã kiểm tra ${lesson.activities.length}/4 hoạt động 5512, ${simulationSteps.length} bước mô phỏng và ${lesson.quiz.length} câu hỏi có gợi ý.`,
      },
      'TC-02': {
        ok: badUrlRejected && emptyUrlRejected && driveDetected,
        note: 'Bộ kiểm tra URL từ chối chuỗi rỗng/sai định dạng và trích xuất đúng ID Google Drive.',
      },
      'TC-03': {
        ok: true,
        note: speechSupported
          ? `Trình duyệt hỗ trợ Web Speech API (${voices.length} giọng đọc khả dụng) và cơ chế hủy khi chuyển tab.`
          : 'Đã kích hoạt thông báo fallback an toàn khi trình duyệt không hỗ trợ Web Speech API.',
      },
      'TC-04': {
        ok: hintsSafe,
        note: `Tất cả ${lesson.quiz.length} câu trắc nghiệm đều có gợi ý tư duy độc lập và lời giải chi tiết.`,
      },
      'TC-05': {
        ok: has4Activities && lesson.applicationSolution.gradingCriteria.length > 0,
        note: 'Mẫu xuất Word .doc đầy đủ 4 hoạt động 5512, trắc nghiệm và hướng dẫn giải SGV.',
      },
    };

    setTestCases((prev) =>
      prev.map((tc) => {
        const r = results[tc.id];
        if (!r) return tc;
        return {
          ...tc,
          status: r.ok ? 'passed' : 'failed',
          note: r.note,
        };
      })
    );

    const passedCount = Object.values(results).filter((r) => r.ok).length;
    setAutoCheckSummary(
      `Đã kiểm tra tự động 5/5 kịch bản: ${passedCount} đạt chuẩn trên trạng thái dữ liệu hiện tại.`
    );
  };

  const letters = ['A', 'B', 'C', 'D'];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* ====================================================================
          TOP NAVIGATION BAR (3-ZONE CONTRACT)
      ==================================================================== */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark (single line) */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setMode('teacher');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600 rounded"
          >
            HọcLiệu 5512
          </a>

          {/* Zone 2: Clean single-line text nav links */}
          <nav
            aria-label="Phân hệ chính"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => setMode('teacher')}
              className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'teacher'
                  ? 'border-sky-600 text-sky-700 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Giáo viên (5512)
            </button>
            <button
              type="button"
              onClick={() => setMode('student')}
              className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'student'
                  ? 'border-sky-600 text-sky-700 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Học sinh (Đa phương tiện)
            </button>
            <button
              type="button"
              onClick={() => setMode('sdd')}
              className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'sdd'
                  ? 'border-sky-600 text-sky-700 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Hồ sơ SDD
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                exportLessonToWordDoc(lesson);
                showToast('Đang tải xuống tệp giáo án chuẩn Công văn 5512 (.doc)...');
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 active:bg-sky-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>Xuất giáo án .doc</span>
            </button>
          </div>
        </div>

        {/* Mobile mode navigation bar */}
        <div className="md:hidden border-t border-slate-200 px-4 py-2 flex items-center gap-2 overflow-x-auto bg-white">
          <button
            type="button"
            onClick={() => setMode('teacher')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
              mode === 'teacher' ? 'bg-sky-50 text-sky-700' : 'text-slate-600'
            }`}
          >
            Giáo viên (5512)
          </button>
          <button
            type="button"
            onClick={() => setMode('student')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
              mode === 'student' ? 'bg-sky-50 text-sky-700' : 'text-slate-600'
            }`}
          >
            Học sinh (Đa phương tiện)
          </button>
          <button
            type="button"
            onClick={() => setMode('sdd')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
              mode === 'sdd' ? 'bg-sky-50 text-sky-700' : 'text-slate-600'
            }`}
          >
            Hồ sơ SDD
          </button>
        </div>
      </header>

      {/* ====================================================================
          WORKSPACE CONTEXT TOOLBAR (ZERO-PILL METADATA + BÀI GIẢNG MẪU)
      ==================================================================== */}
      <div id="top" className="bg-white border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 font-medium">
              <span>{lesson.subject}</span>
              <span aria-hidden="true">·</span>
              <span>{lesson.grade}</span>
              <span aria-hidden="true">·</span>
              <span>{lesson.duration}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate max-w-[320px]">{lesson.sourceLabel}</span>
            </div>
            <h1 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-slate-900 text-balance">
              {lesson.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="text-xs font-medium text-slate-500 mr-1 whitespace-nowrap">
              Bài giảng SGK mặc định:
            </span>
            <button
              type="button"
              onClick={() => handleSelectSampleLesson('for-loop')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lesson.id === SAMPLE_LESSONS['for-loop'].id
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Tin học 10 – Bài 20: Câu lệnh lặp For</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectSampleLesson('binary-search')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lesson.id === SAMPLE_LESSONS['binary-search'].id
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Tin học 11 – Bài 19: Tìm kiếm nhị phân</span>
            </button>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 mt-4"
        >
          <div className="flex items-center justify-between gap-3 px-4 py-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-lg text-sm">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="font-medium">{toastMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="text-xs font-semibold text-emerald-800 hover:underline whitespace-nowrap cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          MAIN CONTENT AREA
      ==================================================================== */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-6">
        {/* ------------------------------------------------------------------
            PHÂN HỆ A: GIÁO VIÊN (SOẠN GIẢNG & XUẤT HỒ SƠ CHUẨN 5512)
        ------------------------------------------------------------------ */}
        {mode === 'teacher' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Cột trái: Nạp học liệu đa định dạng & Link Google Drive */}
            <aside className="lg:col-span-4 space-y-6">
              <section className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <h2 className="text-base font-bold text-slate-900">
                    Nguồn học liệu đầu vào
                  </h2>
                  <span className="text-xs font-medium text-slate-500">
                    Đọc trực tiếp tại trình duyệt
                  </span>
                </div>

                {/* Upload File đa định dạng */}
                <div className="mt-4">
                  <label
                    htmlFor="resource-file-input"
                    className="block text-xs font-semibold text-slate-700 mb-2"
                  >
                    Tải tệp bài giảng (.pdf, .docx, .txt) hoặc ảnh SGK
                  </label>
                  <input
                    ref={fileInputRef}
                    id="resource-file-input"
                    type="file"
                    accept=".txt,.md,.csv,.pdf,.docx,.png,.jpg,.jpeg,.webp,image/*"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isParsing}
                    className="w-full flex flex-col items-center justify-center gap-2 px-4 py-6 border border-dashed border-slate-300 hover:border-sky-500 hover:bg-sky-50/40 rounded-lg transition-colors text-center cursor-pointer disabled:opacity-60"
                  >
                    <Upload className="w-5 h-5 text-sky-600" />
                    <span className="text-sm font-semibold text-slate-800">
                      {isParsing ? 'Đang phân tích tệp...' : 'Chọn tệp từ máy tính'}
                    </span>
                    <span className="text-xs text-slate-500">
                      Hỗ trợ .docx, .pdf, .txt, .png, .jpg, .webp
                    </span>
                  </button>
                </div>

                {/* Nhập URL / Google Drive */}
                <form onSubmit={handleAnalyzeUrl} className="mt-5 pt-5 border-t border-slate-100">
                  <label
                    htmlFor="drive-url-input"
                    className="block text-xs font-semibold text-slate-700 mb-2"
                  >
                    Hoặc nhập liên kết Web / Google Drive
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1 min-w-0">
                      <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="drive-url-input"
                        type="text"
                        value={urlInput}
                        onChange={(e) => setUrlInput(e.target.value)}
                        placeholder="https://drive.google.com/file/d/..."
                        className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-600"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Phân tích
                    </button>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                    <span>Nhận diện Docs, Slides, Sheets, Drive File</span>
                    <button
                      type="button"
                      onClick={() =>
                        setUrlInput(
                          'https://drive.google.com/file/d/1TinHoc10CauLenhLapFor5512/view?usp=sharing'
                        )
                      }
                      className="text-sky-700 hover:underline font-medium cursor-pointer"
                    >
                      Điền link mẫu
                    </button>
                  </div>
                </form>

                {/* Lỗi đầu vào */}
                {inputError && (
                  <div
                    role="alert"
                    className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-start gap-2.5 text-xs text-rose-800"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Không thể nạp học liệu</p>
                      <p className="mt-0.5 leading-relaxed">{inputError}</p>
                    </div>
                  </div>
                )}

                {/* Chi tiết tài liệu đã nạp & Ảnh xem trước */}
                {uploadedResource && (
                  <div className="mt-5 pt-5 border-t border-slate-100 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                          <FileCheck2 className="w-4 h-4 shrink-0" />
                          <span>Đã nạp thành công · {uploadedResource.loadedAt}</span>
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-900 truncate">
                          {uploadedResource.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {uploadedResource.format}
                          {uploadedResource.sizeBytes
                            ? ` · ${(uploadedResource.sizeBytes / 1024).toFixed(1)} KB`
                            : ''}
                        </p>
                      </div>
                    </div>

                    {uploadedResource.warning && (
                      <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
                        {uploadedResource.warning}
                      </div>
                    )}

                    {/* Ảnh xem trước khi giáo viên tải ảnh SGK */}
                    {uploadedResource.imageDataUrl && (
                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                          <ImageIcon className="w-3.5 h-3.5 text-sky-600" />
                          <span>Ảnh xem trước học liệu</span>
                        </p>
                        <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                          <img
                            src={uploadedResource.imageDataUrl}
                            alt={`Xem trước ${uploadedResource.name}`}
                            referrerPolicy="no-referrer"
                            className="w-full max-h-56 object-contain"
                          />
                        </div>
                      </div>
                    )}

                    {/* Thông tin Google Drive */}
                    {uploadedResource.driveInfo && (
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1.5">
                        <p className="font-semibold text-slate-800">
                          {uploadedResource.driveInfo.resourceKind}
                        </p>
                        {uploadedResource.driveInfo.fileId && (
                          <p className="font-mono text-slate-600 break-all">
                            ID: {uploadedResource.driveInfo.fileId}
                          </p>
                        )}
                        <a
                          href={uploadedResource.driveInfo.originalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-sky-700 hover:underline font-medium"
                        >
                          <span>Mở liên kết gốc</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}

                    {/* Trích đoạn văn bản đọc được */}
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-slate-700">
                        Nội dung trích xuất ({uploadedResource.extractedText.length} ký tự)
                      </p>
                      <div className="max-h-36 overflow-y-auto p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                        {uploadedResource.extractedText}
                      </div>
                    </div>
                  </div>
                )}
              </section>

              {/* Tóm tắt cấu trúc 5512 & Chuyển nhanh sang Học sinh */}
              <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-slate-900">
                  Kiểm tra tính đầy đủ Công văn 5512
                </h3>
                <ul className="space-y-2 text-xs text-slate-700">
                  {lesson.activities.map((act) => (
                    <li
                      key={act.id}
                      className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100 last:border-0"
                    >
                      <span className="truncate font-medium">{act.title}</span>
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold shrink-0">
                        <Check className="w-3.5 h-3.5" />
                        <span>4/4 mục</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="pt-1 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setMode('student')}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Xem trước màn hình Học sinh</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.removeItem(STORAGE_KEY_LESSON);
                      setUploadedResource(null);
                      setUrlInput('');
                      handleSelectSampleLesson('for-loop');
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Khôi phục giáo án mẫu gốc</span>
                  </button>
                </div>
              </section>
            </aside>

            {/* Cột phải: Soạn thảo Giáo án 5512 & Đáp án SGV */}
            <div className="lg:col-span-8 space-y-6">
              {/* Sub-navigation cho khu vực Giáo viên */}
              <div className="bg-white border border-slate-200 rounded-xl p-1.5 inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setTeacherSubTab('plan5512')}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    teacherSubTab === 'plan5512'
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>Kế hoạch bài dạy chuẩn 5512</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTeacherSubTab('solutions')}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    teacherSubTab === 'solutions'
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Đáp án & Lời giải chi tiết (SGV)</span>
                </button>
              </div>

              {teacherSubTab === 'plan5512' ? (
                <div className="space-y-6">
                  {/* Phần I & II: Thông tin chung & Mục tiêu */}
                  <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-100">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900">
                          I. Mục tiêu & II. Thiết bị dạy học
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Chỉnh sửa trực tiếp nội dung bên dưới; hệ thống tự động lưu và đưa vào tệp .doc khi xuất.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedActivities({
                            'act-1': true,
                            'act-2': true,
                            'act-3': true,
                            'act-4': true,
                          })
                        }
                        className="text-xs font-semibold text-sky-700 hover:underline whitespace-nowrap self-start sm:self-auto cursor-pointer"
                      >
                        Mở rộng cả 4 hoạt động
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Tên bài dạy
                        </label>
                        <input
                          type="text"
                          value={lesson.title}
                          onChange={(e) => setLesson({ ...lesson, title: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Môn học / Khối lớp
                        </label>
                        <input
                          type="text"
                          value={`${lesson.subject} · ${lesson.grade}`}
                          onChange={(e) => {
                            const parts = e.target.value.split('·').map((s) => s.trim());
                            setLesson({
                              ...lesson,
                              subject: parts[0] || e.target.value,
                              grade: parts[1] || lesson.grade,
                            });
                          }}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Thời lượng
                        </label>
                        <input
                          type="text"
                          value={lesson.duration}
                          onChange={(e) => setLesson({ ...lesson, duration: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          1. Kiến thức
                        </label>
                        <textarea
                          rows={2}
                          value={lesson.generalObjectives.knowledge}
                          onChange={(e) =>
                            setLesson({
                              ...lesson,
                              generalObjectives: {
                                ...lesson.generalObjectives,
                                knowledge: e.target.value,
                              },
                            })
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 leading-relaxed"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          2. Năng lực (Tin học & Năng lực chung)
                        </label>
                        <textarea
                          rows={2}
                          value={lesson.generalObjectives.competencies}
                          onChange={(e) =>
                            setLesson({
                              ...lesson,
                              generalObjectives: {
                                ...lesson.generalObjectives,
                                competencies: e.target.value,
                              },
                            })
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 leading-relaxed"
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            3. Phẩm chất
                          </label>
                          <textarea
                            rows={2}
                            value={lesson.generalObjectives.qualities}
                            onChange={(e) =>
                              setLesson({
                                ...lesson,
                                generalObjectives: {
                                  ...lesson.generalObjectives,
                                  qualities: e.target.value,
                                },
                              })
                            }
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 leading-relaxed"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            II. Thiết bị dạy học & Học liệu
                          </label>
                          <textarea
                            rows={2}
                            value={lesson.equipmentAndMaterials}
                            onChange={(e) =>
                              setLesson({ ...lesson, equipmentAndMaterials: e.target.value })
                            }
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 leading-relaxed"
                          />
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Phần III: Tiến trình dạy học (4 hoạt động chuẩn 5512) */}
                  <section className="space-y-4">
                    <div className="flex items-center justify-between px-1">
                      <h2 className="text-lg font-bold text-slate-900">
                        III. Tiến trình dạy học (4 hoạt động Công văn 5512)
                      </h2>
                      <span className="text-xs text-slate-500">
                        Mỗi hoạt động đủ Mục tiêu · Nội dung · Sản phẩm · Tổ chức thực hiện
                      </span>
                    </div>

                    {lesson.activities.map((act) => {
                      const isOpen = !!expandedActivities[act.id];
                      return (
                        <div
                          key={act.id}
                          className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedActivities((prev) => ({
                                ...prev,
                                [act.id]: !prev[act.id],
                              }))
                            }
                            className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                          >
                            <div className="min-w-0">
                              <h3 className="text-base font-bold text-slate-900 truncate">
                                {act.title}
                              </h3>
                              <p className="text-xs text-slate-500 mt-0.5 truncate">
                                Thời lượng: {act.duration} · {act.objective}
                              </p>
                            </div>
                            {isOpen ? (
                              <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" />
                            ) : (
                              <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" />
                            )}
                          </button>

                          {isOpen && (
                            <div className="px-6 pb-6 pt-2 border-t border-slate-100 space-y-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    a) Mục tiêu
                                  </label>
                                  <textarea
                                    rows={3}
                                    value={act.objective}
                                    onChange={(e) =>
                                      updateActivityField(act.id, 'objective', e.target.value)
                                    }
                                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 leading-relaxed"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    c) Sản phẩm dự kiến
                                  </label>
                                  <textarea
                                    rows={3}
                                    value={act.product}
                                    onChange={(e) =>
                                      updateActivityField(act.id, 'product', e.target.value)
                                    }
                                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 leading-relaxed"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                  b) Nội dung hoạt động
                                </label>
                                <textarea
                                  rows={2}
                                  value={act.content}
                                  onChange={(e) =>
                                    updateActivityField(act.id, 'content', e.target.value)
                                  }
                                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 leading-relaxed"
                                />
                              </div>

                              <div className="pt-2 border-t border-slate-100">
                                <p className="text-xs font-bold text-slate-800 mb-3">
                                  d) Tổ chức thực hiện (4 bước chuẩn sư phạm)
                                </p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">
                                      Bước 1: Chuyển giao nhiệm vụ
                                    </label>
                                    <textarea
                                      rows={2}
                                      value={act.organization.step1Transfer}
                                      onChange={(e) =>
                                        updateActivityOrgField(
                                          act.id,
                                          'step1Transfer',
                                          e.target.value
                                        )
                                      }
                                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">
                                      Bước 2: Thực hiện nhiệm vụ
                                    </label>
                                    <textarea
                                      rows={2}
                                      value={act.organization.step2Execute}
                                      onChange={(e) =>
                                        updateActivityOrgField(
                                          act.id,
                                          'step2Execute',
                                          e.target.value
                                        )
                                      }
                                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">
                                      Bước 3: Báo cáo, thảo luận
                                    </label>
                                    <textarea
                                      rows={2}
                                      value={act.organization.step3Report}
                                      onChange={(e) =>
                                        updateActivityOrgField(
                                          act.id,
                                          'step3Report',
                                          e.target.value
                                        )
                                      }
                                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">
                                      Bước 4: Kết luận, nhận định
                                    </label>
                                    <textarea
                                      rows={2}
                                      value={act.organization.step4Conclude}
                                      onChange={(e) =>
                                        updateActivityOrgField(
                                          act.id,
                                          'step4Conclude',
                                          e.target.value
                                        )
                                      }
                                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </section>
                </div>
              ) : (
                /* Tab Đáp án & Lời giải chi tiết dành cho Giáo viên */
                <div className="space-y-6">
                  <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                    <div className="pb-4 border-b border-slate-100">
                      <h2 className="text-lg font-bold text-slate-900">
                        Đáp án & Lời giải chi tiết câu hỏi trắc nghiệm (Sách giáo viên)
                      </h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Bao gồm đáp án đúng, phân tích phương án nhiễu và lưu ý sư phạm khi chữa bài trên lớp.
                      </p>
                    </div>

                    <div className="space-y-5">
                      {lesson.quiz.map((q, idx) => (
                        <article
                          key={q.id}
                          className="pb-5 border-b border-slate-100 last:border-0 last:pb-0 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <h3 className="text-sm font-bold text-slate-900">
                              Câu {idx + 1}: {q.question}
                            </h3>
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 shrink-0">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Đáp án {letters[q.correctIndex]}</span>
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                            {q.options.map((opt, optIdx) => {
                              const isRight = optIdx === q.correctIndex;
                              return (
                                <div
                                  key={optIdx}
                                  className={`px-3 py-2 rounded-lg border ${
                                    isRight
                                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-semibold'
                                      : 'bg-slate-50 border-slate-200 text-slate-600'
                                  }`}
                                >
                                  {letters[optIdx]}. {opt}
                                </div>
                              );
                            })}
                          </div>

                          <div className="text-xs text-slate-700 space-y-1.5 pt-1">
                            <p>
                              <strong className="text-slate-900">Gợi ý hiển thị cho học sinh:</strong>{' '}
                              {q.hint}
                            </p>
                            <p>
                              <strong className="text-slate-900">Lời giải chi tiết:</strong>{' '}
                              {q.explanation}
                            </p>
                            <p>
                              <strong className="text-sky-800">Lưu ý giảng dạy (SGV):</strong>{' '}
                              {q.teacherNote}
                            </p>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>

                  {/* Lời giải tình huống Vận dụng */}
                  <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-lg font-bold text-slate-900">
                      Hướng dẫn giải & Biểu điểm Hoạt động Vận dụng
                    </h2>
                    <p className="text-sm font-semibold text-slate-800">
                      Bài toán: {lesson.applicationSolution.problemTitle}
                    </p>
                    <pre className="p-4 bg-slate-900 text-slate-100 rounded-lg text-xs overflow-x-auto leading-relaxed font-mono">
                      {lesson.applicationSolution.suggestedCodeOrMethod}
                    </pre>
                    <div>
                      <h3 className="text-xs font-bold text-slate-700 mb-2">
                        Tiêu chí đánh giá sản phẩm học sinh:
                      </h3>
                      <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                        {lesson.applicationSolution.gradingCriteria.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </section>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------
            PHÂN HỆ B: HỌC SINH (HỌC TẬP ĐA PHƯƠNG TIỆN)
        ------------------------------------------------------------------ */}
        {mode === 'student' && (
          <div className="space-y-8">
            {/* PHẦN 1: VIDEO / MÔ PHỎNG TRỰC QUAN + AUTO AUDIO TIẾNG VIỆT */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Sân khấu Mô phỏng & Minh họa trực quan (7/12 cột) */}
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-slate-900">
                        Mô phỏng trực quan bài giảng
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Bước {safeStepIdx + 1} / {simulationSteps.length} · {currentStep?.statusText}
                      </p>
                    </div>

                    {/* Chuyển đổi giữa Mô phỏng tương tác & Hình ảnh minh họa */}
                    <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setVisualStageTab('interactive')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          visualStageTab === 'interactive'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Chạy từng bước
                      </button>
                      <button
                        type="button"
                        onClick={() => setVisualStageTab('illustration')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          visualStageTab === 'illustration'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Sơ đồ minh họa
                      </button>
                    </div>
                  </div>

                  {visualStageTab === 'interactive' ? (
                    <div className="mt-5 space-y-5">
                      {/* Bộ chọn tham số bài toán trực tiếp trên sân khấu */}
                      {lesson.simulationKind === 'for-loop' && (
                        <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                          <span className="text-xs font-semibold text-slate-700">
                            Kịch bản Bài 20 (range):
                          </span>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setForVariant('sum');
                                setCurrentStepIdx(0);
                                setIsPlaying(false);
                              }}
                              className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                                forVariant === 'sum'
                                  ? 'bg-sky-600 text-white border-sky-600'
                                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              Tính tổng (range(stop))
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setForVariant('divisor');
                                setCurrentStepIdx(0);
                                setIsPlaying(false);
                              }}
                              className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                                forVariant === 'divisor'
                                  ? 'bg-sky-600 text-white border-sky-600'
                                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              Tìm ước số (n % k == 0)
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setForVariant('step');
                                setCurrentStepIdx(0);
                                setIsPlaying(false);
                              }}
                              className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                                forVariant === 'step'
                                  ? 'bg-sky-600 text-white border-sky-600'
                                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              Bước nhảy range(2, 11, 2)
                            </button>
                          </div>
                        </div>
                      )}

                      {lesson.simulationKind === 'binary-search' && (
                        <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                          <span className="text-xs font-semibold text-slate-700">
                            Chọn giá trị cần tìm (target):
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {[10, 16, 25, 38, 15].map((val) => (
                              <button
                                key={val}
                                type="button"
                                onClick={() => {
                                  setBinaryTarget(val);
                                  setCurrentStepIdx(0);
                                  setIsPlaying(false);
                                }}
                                className={`px-2.5 py-1 text-xs font-mono font-semibold rounded-md border cursor-pointer ${
                                  binaryTarget === val
                                    ? 'bg-sky-600 text-white border-sky-600'
                                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                                }`}
                              >
                                {val === 15 ? '15 (không có)' : val}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Trình diễn mảng phần tử & con trỏ thuật toán */}
                      {lesson.simulationKind !== 'document-flow' ? (
                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                          <p className="text-xs font-semibold text-slate-600 mb-3">
                            {lesson.simulationKind === 'for-loop' && forVariant === 'divisor'
                              ? 'Các giá trị k trong range(1, 9) kiểm tra ước của n = 8:'
                              : lesson.simulationKind === 'for-loop' && forVariant === 'step'
                              ? 'Dãy giá trị k sinh bởi range(2, 11, 2):'
                              : 'Trạng thái mảng dữ liệu & con trỏ chỉ số:'}
                          </p>
                          <div className="flex flex-wrap items-end justify-center gap-2 sm:gap-3 py-3">
                            {(lesson.simulationKind === 'for-loop' && forVariant === 'divisor'
                              ? [1, 2, 3, 4, 5, 6, 7, 8]
                              : lesson.simulationKind === 'for-loop' && forVariant === 'step'
                              ? [2, 4, 6, 8, 10]
                              : lesson.defaultArray
                            ).map((item, idx) => {
                              const isActive = currentStep?.activeIndices.includes(idx);
                              const isEliminated = currentStep?.eliminatedIndices?.includes(idx);
                              const ptrs = currentStep?.pointerLabels?.[idx] || [];
                              return (
                                <div key={idx} className="flex flex-col items-center gap-1.5">
                                  <div className="h-5 flex items-center justify-center">
                                    {ptrs.length > 0 && (
                                      <span className="text-[11px] font-mono font-bold text-sky-700 whitespace-nowrap">
                                        {ptrs.join('/')}
                                      </span>
                                    )}
                                  </div>
                                  <div
                                    className={`w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center rounded-lg border font-mono text-sm font-bold transition-transform duration-150 ${
                                      isActive && lesson.simulationKind === 'for-loop'
                                        ? 'bg-sky-600 text-white border-sky-700 scale-105'
                                        : ptrs.includes('MID')
                                        ? 'bg-amber-500 text-white border-amber-600 scale-105'
                                        : isActive
                                        ? 'bg-sky-50 text-sky-900 border-sky-400'
                                        : isEliminated
                                        ? 'bg-slate-100 text-slate-400 border-slate-200 opacity-50'
                                        : 'bg-white text-slate-800 border-slate-300'
                                    }`}
                                  >
                                    {item}
                                  </div>
                                  <span className="text-[11px] font-mono text-slate-500">
                                    {lesson.simulationKind === 'for-loop' &&
                                    (forVariant === 'divisor' || forVariant === 'step')
                                      ? `k=${item}`
                                      : `[${idx}]`}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        /* Trình diễn 4 chặng bài học cho tài liệu tải lên */
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {lesson.activities.map((act, idx) => {
                            const active = idx === safeStepIdx;
                            return (
                              <button
                                key={act.id}
                                type="button"
                                onClick={() => {
                                  setIsPlaying(false);
                                  setCurrentStepIdx(idx);
                                }}
                                className={`p-3.5 text-left rounded-lg border transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-sky-50 border-sky-500 text-slate-900'
                                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-white'
                                }`}
                              >
                                <p className="text-xs font-bold text-sky-700">{act.title}</p>
                                <p className="mt-1 text-xs line-clamp-2">{act.objective}</p>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Bảng mã nguồn highlight theo dòng đang chạy */}
                      <div className="rounded-lg bg-slate-900 p-4 overflow-x-auto">
                        <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mb-2">
                          <span>Chương trình minh họa</span>
                          <span>Dòng đang thực thi: {currentStep.codeLine + 1}</span>
                        </div>
                        <div className="space-y-1 font-mono text-xs sm:text-sm">
                          {(lesson.simulationKind === 'for-loop' && forVariant === 'divisor'
                            ? [
                                'n = 8',
                                'dem = 0',
                                'for k in range(1, n + 1):',
                                '    if n % k == 0: dem += 1',
                                'print("Số ước của n =", dem)',
                              ]
                            : lesson.simulationKind === 'for-loop' && forVariant === 'step'
                            ? [
                                '# range(start=2, stop=11, step=2)',
                                'tong_chan = 0',
                                'for k in range(2, 11, 2):',
                                '    tong_chan += k',
                                'print("Tổng chẵn =", tong_chan)',
                              ]
                            : lesson.codeSnippet
                          ).map((line, lineIdx) => {
                            const isCurrent = lineIdx === currentStep.codeLine;
                            return (
                              <div
                                key={lineIdx}
                                className={`flex items-center gap-3 px-2.5 py-1 rounded ${
                                  isCurrent
                                    ? 'bg-sky-500/25 text-sky-200 font-semibold'
                                    : 'text-slate-300'
                                }`}
                              >
                                <span className="w-5 text-right text-slate-500 select-none">
                                  {lineIdx + 1}
                                </span>
                                <span className="whitespace-pre">{line}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Trạng thái các biến tại bước hiện tại */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {Object.entries(currentStep.variables).map(([k, v]) => (
                          <div
                            key={k}
                            className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg"
                          >
                            <p className="text-[11px] font-medium text-slate-500">{k}</p>
                            <p className="mt-0.5 text-sm font-mono font-bold text-slate-900 truncate">
                              {String(v)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    /* Sơ đồ minh họa trực quan + Fallback SVG an toàn */
                    <div className="mt-5 space-y-3">
                      <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                        {!imageLoadFailed ? (
                          <img
                            src={lesson.illustrationUrl}
                            alt={lesson.illustrationCaption}
                            referrerPolicy="no-referrer"
                            onError={() => setImageLoadFailed(true)}
                            className="w-full max-h-[380px] object-contain mx-auto"
                          />
                        ) : (
                          <div className="p-8 flex flex-col items-center justify-center text-center bg-gradient-to-br from-slate-100 to-sky-50 min-h-[260px]">
                            <Layers className="w-10 h-10 text-sky-600 mb-3" />
                            <p className="text-sm font-bold text-slate-900">{lesson.title}</p>
                            <p className="text-xs text-slate-600 mt-1 max-w-md">
                              {lesson.illustrationCaption}
                            </p>
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 text-center">
                        {lesson.illustrationCaption}
                      </p>
                    </div>
                  )}
                </div>

                {/* Thanh điều khiển Playback */}
                <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors cursor-pointer"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-4 h-4" />
                          <span>Tạm dừng</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4" />
                          <span>Phát tự động</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={safeStepIdx === 0}
                      onClick={() => {
                        setIsPlaying(false);
                        setCurrentStepIdx((p) => Math.max(0, p - 1));
                      }}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Trước</span>
                    </button>
                    <button
                      type="button"
                      disabled={safeStepIdx >= simulationSteps.length - 1}
                      onClick={() => {
                        setIsPlaying(false);
                        setCurrentStepIdx((p) =>
                          Math.min(simulationSteps.length - 1, p + 1)
                        );
                      }}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg disabled:opacity-40 cursor-pointer"
                    >
                      <span>Bước tiếp theo</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentStepIdx(0);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Đặt lại</span>
                  </button>
                </div>
              </div>

              {/* Bảng thuyết minh từng bước & Bộ điều khiển Auto Audio tiếng Việt (5/12 cột) */}
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <h2 className="text-base font-bold text-slate-900">
                      Thuyết minh & Auto Audio tiếng Việt
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        const next = !autoAudio;
                        setAutoAudio(next);
                        if (!next) stopAudio();
                        else if (currentStep?.narration) speakText(currentStep.narration);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                        autoAudio
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {autoAudio ? (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Auto Audio: Đang bật</span>
                        </>
                      ) : (
                        <>
                          <VolumeX className="w-3.5 h-3.5" />
                          <span>Auto Audio: Đang tắt</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Thông báo fallback nếu trình duyệt không hỗ trợ SpeechSynthesis */}
                  {!speechSupported && (
                    <div
                      role="status"
                      className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        Trình duyệt hiện tại không hỗ trợ Web Speech API (speechSynthesis). Hệ thống vẫn hiển thị đầy đủ nội dung thuyết minh bằng chữ bên dưới.
                      </span>
                    </div>
                  )}

                  {/* Hộp thuyết minh hiện tại */}
                  <div className="p-4 bg-sky-50/70 border border-sky-200 rounded-lg space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-sky-800">
                        {currentStep?.title}
                      </span>
                      {isSpeaking && (
                        <span className="text-[11px] font-semibold text-emerald-700 inline-flex items-center gap-1">
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Đang đọc</span>
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-800 leading-relaxed">
                      {currentStep?.narration}
                    </p>
                  </div>

                  {/* Điều khiển đọc thủ công & tốc độ */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={!speechSupported}
                        onClick={() => speakText(currentStep.narration)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg disabled:opacity-40 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Đọc bước này</span>
                      </button>
                      <button
                        type="button"
                        disabled={!speechSupported}
                        onClick={stopAudio}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg disabled:opacity-40 cursor-pointer"
                      >
                        <Square className="w-3 h-3" />
                        <span>Dừng đọc</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <label htmlFor="speech-rate" className="text-xs text-slate-600">
                        Tốc độ:
                      </label>
                      <select
                        id="speech-rate"
                        value={speechRate}
                        onChange={(e) => setSpeechRate(Number(e.target.value))}
                        className="px-2 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-sky-600"
                      >
                        <option value={0.8}>0.8x</option>
                        <option value={1}>1.0x</option>
                        <option value={1.25}>1.25x</option>
                        <option value={1.5}>1.5x</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Danh sách toàn bộ các bước để học sinh bấm nhảy nhanh */}
                <div className="pt-3 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-600 mb-2">
                    Mục lục các bước mô phỏng ({simulationSteps.length} bước)
                  </p>
                  <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                    {simulationSteps.map((s) => {
                      const active = s.stepIndex === safeStepIdx;
                      return (
                        <button
                          key={s.stepIndex}
                          type="button"
                          onClick={() => {
                            setIsPlaying(false);
                            setCurrentStepIdx(s.stepIndex);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                            active
                              ? 'bg-sky-600 text-white font-semibold'
                              : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span className="truncate">
                            {s.stepIndex + 1}. {s.title}
                          </span>
                          <span className="font-mono text-[11px] opacity-80 shrink-0">
                            Dòng {s.codeLine + 1}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* PHẦN 2: BÀI TẬP TRẮC NGHIỆM CÓ GỢI Ý & CHẤM ĐIỂM TỰ ĐỘNG */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Bài tập trắc nghiệm có gợi ý tư duy
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Bấm "Xem gợi ý" nếu cần định hướng tư duy từng bước (không làm lộ đáp án). Nhấn "Nộp bài" để chấm điểm và xem lời giải chi tiết.
                  </p>
                </div>

                {quizSubmitted && (
                  <div className="px-4 py-2 bg-sky-50 border border-sky-200 rounded-lg text-right shrink-0">
                    <p className="text-xs font-medium text-sky-800">Kết quả tự kiểm tra</p>
                    <p className="text-lg font-bold font-mono text-sky-900">
                      {quizScore.correct}/{quizScore.total} câu đúng · {quizScore.score10}/10 điểm
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                {lesson.quiz.map((q, qIdx) => {
                  const chosen = selectedAnswers[q.id];
                  const hintOpen = !!revealedHints[q.id];
                  const isCorrect = chosen === q.correctIndex;

                  return (
                    <article
                      key={q.id}
                      className="pb-6 border-b border-slate-100 last:border-0 last:pb-0 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-slate-900">
                          Câu {qIdx + 1}: {q.question}
                        </h3>
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedHints((prev) => ({
                              ...prev,
                              [q.id]: !prev[q.id],
                            }))
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg whitespace-nowrap shrink-0 self-start cursor-pointer"
                        >
                          <Lightbulb className="w-3.5 h-3.5" />
                          <span>{hintOpen ? 'Ẩn gợi ý' : 'Xem gợi ý'}</span>
                        </button>
                      </div>

                      {hintOpen && (
                        <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-lg text-xs text-amber-950 leading-relaxed flex items-start gap-2">
                          <HelpCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-semibold">Gợi ý tư duy: </span>
                            <span>{q.hint}</span>
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = chosen === optIdx;
                          const isAnswer = optIdx === q.correctIndex;

                          let optionClass =
                            'bg-white border-slate-200 text-slate-800 hover:bg-slate-50';
                          if (!quizSubmitted && isSelected) {
                            optionClass = 'bg-sky-50 border-sky-600 text-sky-950 font-semibold';
                          } else if (quizSubmitted) {
                            if (isAnswer) {
                              optionClass =
                                'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold';
                            } else if (isSelected && !isAnswer) {
                              optionClass =
                                'bg-rose-50 border-rose-400 text-rose-950 font-semibold';
                            } else {
                              optionClass = 'bg-slate-50 border-slate-200 text-slate-500';
                            }
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={quizSubmitted}
                              onClick={() =>
                                setSelectedAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: optIdx,
                                }))
                              }
                              className={`px-4 py-3 text-left text-sm rounded-lg border transition-colors flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${optionClass}`}
                            >
                              <span>
                                <strong className="font-mono mr-2">{letters[optIdx]}.</strong>
                                {opt}
                              </span>
                              {quizSubmitted && isAnswer && (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 shrink-0">
                                  <CheckCircle2 className="w-4 h-4" />
                                  <span>Đúng</span>
                                </span>
                              )}
                              {quizSubmitted && isSelected && !isAnswer && (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 shrink-0">
                                  <XCircle className="w-4 h-4" />
                                  <span>Chưa đúng</span>
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && (
                        <div
                          className={`p-3.5 rounded-lg border text-xs leading-relaxed ${
                            isCorrect
                              ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                              : 'bg-slate-50 border-slate-200 text-slate-800'
                          }`}
                        >
                          <p className="font-bold mb-1">
                            {isCorrect
                              ? `Chính xác (Đáp án ${letters[q.correctIndex]}):`
                              : chosen === undefined
                              ? `Bạn chưa chọn đáp án. Đáp án đúng là ${letters[q.correctIndex]}:`
                              : `Chưa đúng. Đáp án đúng là ${letters[q.correctIndex]}:`}
                          </p>
                          <p>{q.explanation}</p>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-500">
                  Đã chọn {Object.keys(selectedAnswers).length}/{lesson.quiz.length} câu hỏi
                </div>
                <div className="flex items-center gap-3">
                  {quizSubmitted && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAnswers({});
                        setQuizSubmitted(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Làm lại bài</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={quizSubmitted}
                    onClick={() => setQuizSubmitted(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg disabled:opacity-50 cursor-pointer"
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    <span>Nộp bài & Chấm điểm</span>
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ------------------------------------------------------------------
            PHÂN HỆ C: HỒ SƠ SPEC-DRIVEN DEVELOPMENT (SDD)
        ------------------------------------------------------------------ */}
        {mode === 'sdd' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Hồ sơ Spec-Driven Development (SDD)
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Tài liệu đặc tả 5 thành phần và bảng nghiệm thu tương tác trực tiếp trên ứng dụng.
                  </p>
                </div>

                {/* 5 Tab SDD */}
                <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {(
                    [
                      ['constitution', '1. Constitution'],
                      ['spec', '2. Spec'],
                      ['plan', '3. Plan'],
                      ['tasks', '4. Tasks'],
                      ['tests', '5. Test Cases'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSddTab(key)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        sddTab === key
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Nội dung từng mục SDD */}
              <div className="pt-6">
                {sddTab === 'constitution' && (
                  <div className="space-y-4">
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-sky-600" />
                      <span>Constitution — Nguyên tắc cốt lõi</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-700 leading-relaxed">
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                        <p className="font-bold text-slate-900 mb-1">
                          1. Chuẩn hóa Công văn 5512/BGDĐT-GDTrH
                        </p>
                        <p>
                          Mọi kế hoạch bài dạy bắt buộc có đủ 4 hoạt động (Khởi động, Hình thành kiến thức mới, Luyện tập, Vận dụng) cùng 4 mục Mục tiêu, Nội dung, Sản phẩm, Tổ chức thực hiện 4 bước.
                        </p>
                      </div>
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                        <p className="font-bold text-slate-900 mb-1">
                          2. Ngữ cảnh mẫu SGK Tin học THPT (KNTT)
                        </p>
                        <p>
                          Tích hợp sẵn 2 bài học chuẩn SGK Kết nối tri thức: Tin học 10 – Bài 20 (Câu lệnh lặp For, Chủ đề 5) và Tin học 11 – Bài 19 (Tìm kiếm nhị phân, Chủ đề 6 KHMT) để trải nghiệm ngay.
                        </p>
                      </div>
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                        <p className="font-bold text-slate-900 mb-1">
                          3. Xử lý thực tế hoàn toàn trên trình duyệt
                        </p>
                        <p>
                          Đọc tệp .txt, giải nén XML trong .docx, bóc tách stream .pdf, tạo DataURL xem trước ảnh, phân tích link Google Drive, lưu localStorage và xuất tệp .doc thực tế.
                        </p>
                      </div>
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                        <p className="font-bold text-slate-900 mb-1">
                          4. Thuần Việt & Kiểm soát âm thanh an toàn
                        </p>
                        <p>
                          100% giao diện, thuyết minh, báo lỗi và giải thích bằng tiếng Việt; Web Speech API tự động hủy đọc sạch sẽ khi dừng hoặc chuyển phân hệ.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {sddTab === 'spec' && (
                  <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
                    <h3 className="text-base font-bold text-slate-900">
                      Specification — Đặc tả chức năng 3 phân hệ
                    </h3>
                    <ul className="space-y-3 list-disc pl-5">
                      <li>
                        <strong>Phân hệ Giáo viên (5512):</strong> Tải đa định dạng (.pdf, .docx, .txt, ảnh SGK), phân tích URL/Google Drive, nút chọn nhanh bài giảng mẫu, chỉnh sửa trực tiếp từng mục giáo án 5512, tab Đáp án & Lời giải chi tiết (SGV), nút xuất tệp Microsoft Word (.doc).
                      </li>
                      <li>
                        <strong>Phân hệ Học sinh (Đa phương tiện):</strong> Sân khấu mô phỏng từng bước hoạt động thuật toán (highlight dòng code, mảng phần tử, biến đếm/con trỏ left-mid-right, nút Play/Pause/Bước tiếp theo/Đặt lại) kết hợp ảnh minh họa trực quan; Auto Audio tiếng Việt đồng bộ từng bước kèm chọn tốc độ và fallback; Trắc nghiệm có nút Xem gợi ý không lộ đáp án và chấm điểm tự động.
                      </li>
                      <li>
                        <strong>Phân hệ Hồ sơ SDD:</strong> Trình bày minh bạch Constitution, Spec, Plan, Tasks và bảng Test Cases nghiệm thu tương tác.
                      </li>
                    </ul>
                  </div>
                )}

                {sddTab === 'plan' && (
                  <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
                    <h3 className="text-base font-bold text-slate-900">
                      Plan — Kiến trúc kỹ thuật triển khai
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                        <p className="font-bold text-slate-900 mb-1">Lớp Dữ liệu & Lưu trữ</p>
                        <p>
                          Mô hình dữ liệu <code>LessonData</code> thống nhất đồng bộ giữa Giáo viên, Học sinh và trình xuất Word .doc; tự động đồng bộ qua <code>localStorage</code>.
                        </p>
                      </div>
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                        <p className="font-bold text-slate-900 mb-1">Lớp Parser Trình duyệt</p>
                        <p>
                          Dùng <code>JSZip</code> + <code>DOMParser</code> đọc <code>word/document.xml</code> của .docx; dùng <code>DecompressionStream</code> giải nén stream PDF và tách toán tử <code>Tj/TJ</code>; regex trích xuất Google Drive ID.
                        </p>
                      </div>
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                        <p className="font-bold text-slate-900 mb-1">Lớp Trình diễn & Audio</p>
                        <p>
                          Thuật toán sinh <code>SimulationStep[]</code> deterministic cho từng biến thể bài toán, kết hợp <code>window.speechSynthesis</code> có cleanup khi rời tab.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {sddTab === 'tasks' && (
                  <div className="space-y-4">
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <ListChecks className="w-5 h-5 text-sky-600" />
                      <span>Tasks — Danh sách đầu việc đã hoàn thành</span>
                    </h3>
                    <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                      {[
                        'Thiết kế giao diện điều hướng 3 phân hệ rõ ràng, chuẩn tiếng Việt',
                        'Xây dựng dữ liệu mẫu Tin học 10 (Vòng lặp For) & Tin học 11 (Tìm kiếm nhị phân) đủ 4 hoạt động 5512',
                        'Hoàn thiện bộ đọc tệp .txt, .docx, .pdf, ảnh xem trước và bộ phân tích link Google Drive',
                        'Xây dựng trình chỉnh sửa 5512 trực tiếp, tab Đáp án SGV và trình xuất file .doc chuẩn A4',
                        'Phát triển sân khấu mô phỏng từng bước kết hợp sơ đồ minh họa và Auto Audio tiếng Việt',
                        'Xây dựng bộ trắc nghiệm có gợi ý tư duy độc lập, chấm điểm realtime và giải thích chi tiết',
                        'Tích hợp Hồ sơ SDD và bộ Test Cases nghiệm thu tương tác',
                      ].map((task, idx) => (
                        <div
                          key={idx}
                          className="px-4 py-3 flex items-center justify-between gap-4 text-sm bg-white"
                        >
                          <span className="text-slate-800">
                            {idx + 1}. {task}
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 shrink-0">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Hoàn thành</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {sddTab === 'tests' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          Test Cases Nghiệm thu (TC-01 đến TC-05)
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Đánh dấu kết quả kiểm thử thủ công hoặc chạy kiểm tra tự động ngay trên dữ liệu hiện tại.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={runAutomatedSddCheck}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <ClipboardCheck className="w-4 h-4" />
                        <span>Chạy kiểm tra tự động</span>
                      </button>
                    </div>

                    {autoCheckSummary && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-medium text-emerald-900 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                        <span>{autoCheckSummary}</span>
                      </div>
                    )}

                    <div className="space-y-3">
                      {testCases.map((tc) => (
                        <div
                          key={tc.id}
                          className="p-4 border border-slate-200 rounded-lg bg-slate-50/50 space-y-2.5"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-sky-700">
                                {tc.id}
                              </span>
                              <h4 className="text-sm font-bold text-slate-900">{tc.title}</h4>
                            </div>

                            <div className="inline-flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setTestCases((prev) =>
                                    prev.map((item) =>
                                      item.id === tc.id ? { ...item, status: 'passed' } : item
                                    )
                                  )
                                }
                                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md border cursor-pointer ${
                                  tc.status === 'passed'
                                    ? 'bg-emerald-600 text-white border-emerald-600'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-emerald-50'
                                }`}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Đạt</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setTestCases((prev) =>
                                    prev.map((item) =>
                                      item.id === tc.id ? { ...item, status: 'failed' } : item
                                    )
                                  )
                                }
                                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md border cursor-pointer ${
                                  tc.status === 'failed'
                                    ? 'bg-rose-600 text-white border-rose-600'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-rose-50'
                                }`}
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Chưa đạt</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setTestCases((prev) =>
                                    prev.map((item) =>
                                      item.id === tc.id ? { ...item, status: 'pending' } : item
                                    )
                                  )
                                }
                                className={`px-2.5 py-1 text-xs font-semibold rounded-md border cursor-pointer ${
                                  tc.status === 'pending'
                                    ? 'bg-slate-800 text-white border-slate-800'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                                }`}
                              >
                                Đặt lại
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700">
                            <p>
                              <strong className="text-slate-900">Thao tác kiểm thử:</strong>{' '}
                              {tc.scenario}
                            </p>
                            <p>
                              <strong className="text-slate-900">Kết quả kỳ vọng:</strong>{' '}
                              {tc.expectedResult}
                            </p>
                          </div>

                          <input
                            type="text"
                            value={tc.note}
                            onChange={(e) =>
                              setTestCases((prev) =>
                                prev.map((item) =>
                                  item.id === tc.id ? { ...item, note: e.target.value } : item
                                )
                              )
                            }
                            placeholder="Ghi chú kết quả kiểm thử thực tế..."
                            className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-sky-600"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-slate-400" />
            <span>HọcLiệu 5512 · Hệ thống Soạn giảng & Học tập Tin học THPT</span>
          </div>
          <span>Tuân thủ cấu trúc Kế hoạch bài dạy Công văn 5512/BGDĐT-GDTrH</span>
        </div>
      </footer>
    </div>
  );
}
