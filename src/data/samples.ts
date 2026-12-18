import { SampleDocumentPreset } from '../types';

export const SAMPLE_PRESETS: SampleDocumentPreset[] = [
  {
    id: 'sample-bio-photosynthesis',
    subject: 'Sinh học',
    gradeLevel: 'Lớp 11',
    title: 'Quang hợp ở thực vật và chuyển hóa năng lượng',
    rawText: `BÀI GIẢNG: QUANG HỢP Ở THỰC VẬT
1. Khái niệm và vai trò:
Quang hợp là quá trình lục lạp hấp thụ và sử dụng năng lượng ánh sáng để tổng hợp chất hữu cơ (glucôzơ) từ CO2 và H2O, đồng thời giải phóng khí O2.
Phương trình tổng quát: 6 CO2 + 12 H2O -> C6H12O6 + 6 O2 + 6 H2O (dưới ánh sáng và sắc tố quang hợp).
Vai trò: tạo chất hữu cơ nuôi sống sinh giới, chuyển quang năng thành hóa năng, cân bằng nồng độ O2/CO2 khí quyển.

2. Hai pha của quang hợp:
- Pha sáng: diễn ra tại màng tilacoit của lục lạp, cần ánh sáng. Nước bị quang phân li giải phóng O2, tạo ra ATP và NADPH cung cấp cho pha tối.
- Pha tối (Chu trình Calvin): diễn ra ở chất nền (stroma) của lục lạp, không cần ánh sáng trực tiếp nhưng phụ thuộc ATP và NADPH từ pha sáng. Sử dụng CO2 để khử thành hợp chất hữu cơ C6H12O6.

3. Các yếu tố ảnh hưởng:
Cường độ ánh sáng, nồng độ CO2, nhiệt độ, nước và nguyên tố khoáng (Mg, N là thành phần của diệp lục).`,
    lesson: {
      id: 'sample-bio-photosynthesis',
      title: 'Quang hợp ở thực vật và chuyển hóa năng lượng',
      subject: 'Sinh học',
      gradeLevel: 'Lớp 11',
      duration: '45 phút',
      sourceName: 'Mẫu giáo án Sinh học · Quang hợp',
      createdAt: 'Mẫu có sẵn',
      objectives: [
        'Phát biểu được bản chất và phương trình tổng quát của quá trình quang hợp ở thực vật.',
        'Phân biệt nơi diễn ra, nguyên liệu và sản phẩm của Pha sáng với Pha tối (Chu trình Calvin).',
        'Vận dụng kiến thức về ánh sáng, CO2 và nước vào điều chỉnh năng suất cây trồng.',
      ],
      warmup: {
        hookTitle: 'Bí ẩn khối lượng của cây xanh',
        scenario:
          'Một chậu cây non nặng 2 kg được trồng trong 90 kg đất khô và chỉ được tưới bằng nước mưa. Sau 5 năm, cây nặng 76 kg nhưng lượng đất trong chậu chỉ hụt đi khoảng 57 gam.',
        question:
          'Phần lớn khối lượng 74 kg tăng thêm của thân, cành, lá cây thực chất đến từ đâu?',
        pollOptions: [
          'Từ khí CO2 trong không khí kết hợp với nước thông qua quá trình quang hợp',
          'Từ chất khoáng trong 57 gam đất bị mất đi',
          'Từ nhiệt độ ấm áp của môi trường xung quanh',
          'Cây tự sinh ra vật chất mà không cần nguồn nguyên liệu nào',
        ],
        teacherTakeaway:
          'Phần lớn sinh khối khô của thực vật được kiến tạo từ nguyên tử cacbon của khí CO2 trong không khí kết hợp với nước nhờ năng lượng ánh sáng mặt trời.',
      },
      knowledge: {
        overview:
          'Quang hợp diễn ra trong lục lạp gồm hai pha liên kết chặt chẽ: Pha sáng chuyển quang năng thành ATP/NADPH và Pha tối cố định CO2 thành đường.',
        slides: [
          {
            id: 'bio-s1',
            title: 'Khái niệm và Ý nghĩa sinh học của Quang hợp',
            summary:
              'Lục lạp sử dụng năng lượng ánh sáng để tổng hợp chất hữu cơ từ chất vô cơ và giải phóng khí oxi.',
            keyPoints: [
              'Nguyên liệu đầu vào: Khí CO2 (qua khí khổng) và nước H2O (hút từ rễ).',
              'Sản phẩm tạo thành: Hợp chất hữu cơ C6H12O6 và khí O2.',
              'Chuyển hóa quang năng thành hóa năng tích lũy trong liên kết hóa học.',
            ],
            example:
              'Một ha rừng xanh có thể hấp thụ hàng tấn khí CO2 mỗi năm và cung cấp nguồn thức ăn đầu chuỗi cho hệ sinh thái.',
            knowledgeBoxes: [
              {
                id: 'bio-b1',
                label: 'Phương trình chuẩn',
                title: 'Phương trình tổng quát quang hợp',
                content:
                  '6 CO2 + 12 H2O  —(Ánh sáng, Diệp lục)→  C6H12O6 + 6 O2 + 6 H2O. Lưu ý: Khí O2 giải phóng hoàn toàn có nguồn gốc từ quá trình quang phân li nước H2O, không phải từ CO2.',
              },
              {
                id: 'bio-b2',
                label: 'Hệ sắc tố',
                title: 'Vai trò của Diệp lục và Carôtenôit',
                content:
                  'Diệp lục a và b hấp thụ mạnh ánh sáng xanh tím và đỏ; carôtenôit truyền năng lượng thu nhận về cho diệp lục a ở trung tâm phản ứng.',
              },
            ],
          },
          {
            id: 'bio-s2',
            title: 'Pha sáng và Pha tối trong Lục lạp',
            summary:
              'Hai pha diễn ra ở hai vị trí khác nhau trong lục lạp nhưng phụ thuộc lẫn nhau thông qua ATP và NADPH.',
            keyPoints: [
              'Pha sáng tại màng tilacoit: Quang phân li nước tạo O2, tổng hợp ATP và NADPH.',
              'Pha tối tại chất nền stroma: Dùng ATP, NADPH để khử CO2 thành đường theo chu trình Calvin.',
              'Nếu không có ánh sáng kéo dài, pha tối cũng dừng vì thiếu ATP và NADPH.',
            ],
            example:
              'Thực vật CAM (như xương rồng, dứa) mở khí khổng lấy CO2 vào ban đêm để giảm mất nước, rồi ban ngày mới dùng ATP/NADPH hoàn tất chu trình Calvin.',
            knowledgeBoxes: [
              {
                id: 'bio-b3',
                label: 'So sánh nhanh',
                title: 'Bảng đối chiếu Pha sáng vs Pha tối',
                content:
                  'Pha sáng: Cần ánh sáng · Nơi diễn ra: Tilacoit · Đầu vào: H2O, ADP, NADP+ · Sản phẩm: O2, ATP, NADPH. | Pha tối: Không cần ánh sáng trực tiếp · Nơi diễn ra: Stroma · Đầu vào: CO2, ATP, NADPH · Sản phẩm: Glucôzơ, ADP, NADP+.',
              },
            ],
          },
          {
            id: 'bio-s3',
            title: 'Các nhân tố ngoại cảnh ảnh hưởng quang hợp',
            summary:
              'Ánh sáng, nồng độ CO2, nước và khoáng chất quyết định trực tiếp hiệu suất tạo sinh khối.',
            keyPoints: [
              'Ánh sáng tăng làm tăng cường độ quang hợp đến điểm bão hòa ánh sáng.',
              'Nước vừa là nguyên liệu quang phân li vừa điều tiết độ đóng mở khí khổng.',
              'Bón phân hợp lí (N, Mg) giúp hình thành phân tử diệp lục và hệ enzim.',
            ],
            example:
              'Trong nhà kính nông nghiệp công nghệ cao, người ta điều chỉnh đèn LED phổ đỏ-xanh và bổ sung CO2 để tăng tốc độ sinh trưởng rau màu.',
            knowledgeBoxes: [
              {
                id: 'bio-b4',
                label: 'Mở rộng nông nghiệp',
                title: 'Điểm bù và Điểm bão hòa ánh sáng',
                content:
                  'Điểm bù ánh sáng là cường độ ánh sáng mà tại đó lượng CO2 hấp thụ bằng lượng CO2 thải ra qua hô hấp. Điểm bão hòa là ngưỡng ánh sáng tối đa mà vượt qua đó cường độ quang hợp không tăng thêm.',
              },
            ],
          },
        ],
      },
      practice: {
        instructions: 'Học sinh chọn một phương án đúng nhất cho mỗi câu hỏi, sau đó nhấn Chấm điểm để xem giải thích.',
        questions: [
          {
            id: 'bio-q1',
            question: 'Khí O2 giải phóng trong quá trình quang hợp có nguồn gốc trực tiếp từ phân tử nào?',
            options: ['H2O (Nước)', 'CO2 (Cacbon điôxit)', 'C6H12O6 (Glucôzơ)', 'ATP'],
            correctIndex: 0,
            hint: 'Quá trình quang phân li xảy ra ở pha sáng trên màng tilacoit.',
            explanation:
              'Trong pha sáng, năng lượng ánh sáng phân tách phân tử nước (quang phân li nước) để giải phóng electron, H+ và khí O2.',
          },
          {
            id: 'bio-q2',
            question: 'Pha tối (Chu trình Calvin) diễn ra ở vị trí nào của lục lạp?',
            options: [
              'Chất nền (Stroma)',
              'Màng tilacoit',
              'Nhân tế bào',
              'Thành tế bào thực vật',
            ],
            correctIndex: 0,
            hint: 'Pha sáng nằm ở hệ thống túi dẹt tilacoit, còn pha tối nằm ở phần dịch bên trong lục lạp.',
            explanation:
              'Chu trình Calvin sử dụng các enzim hòa tan trong chất nền stroma của lục lạp để cố định CO2.',
          },
          {
            id: 'bio-q3',
            question: 'Hai phân tử mang năng lượng được pha sáng cung cấp cho pha tối là gì?',
            options: ['ATP và NADPH', 'O2 và H2O', 'CO2 và Glucôzơ', 'Tinh bột và Xenlulôzơ'],
            correctIndex: 0,
            hint: 'Một phân tử là đồng tiền năng lượng tế bào, phân tử kia là chất mang lực khử.',
            explanation:
              'Pha sáng tạo ra ATP và NADPH đưa sang stroma để khử CO2 thành đường trong pha tối.',
          },
        ],
      },
      application: {
        taskTitle: 'Thiết kế mô hình nhà kính trồng rau tối ưu quang hợp',
        scenario:
          'Gia đình bạn có một khu vườn nhỏ trồng xà lách trong nhà lưới. Vào mùa mưa ít nắng, cây mọc vống và lá nhạt màu.',
        deliverable:
          'Đề xuất 3 giải pháp kỹ thuật (ánh sáng, dinh dưỡng khoáng, thông thoáng CO2) kèm giải thích cơ sở sinh học.',
        rubricChecklist: [
          'Chỉ rõ được biện pháp bổ sung ánh sáng phù hợp phổ hấp thụ của diệp lục.',
          'Nêu được vai trò nguyên tố Mg và N trong việc phục hồi màu xanh của lá.',
          'Đề xuất cách kiểm soát độ ẩm và lưu thông khí CO2 hợp lí.',
        ],
        reflectionPrompt:
          'Vì sao bảo vệ rừng xanh và trồng thêm cây đô thị được xem là giải pháp bền vững trước biến đổi khí hậu?',
      },
    },
  },
  {
    id: 'sample-phys-newton2',
    subject: 'Vật lí',
    gradeLevel: 'Lớp 10',
    title: 'Định luật II Newton và Khối lượng quán tính',
    rawText: `BÀI GIẢNG: ĐỊNH LUẬT II NEWTON
1. Nội dung định luật:
Gia tốc của một vật cùng hướng với lực tác dụng lên vật. Độ lớn của gia tốc tỉ lệ thuận với độ lớn của lực và tỉ lệ nghịch với khối lượng của vật.
Biểu thức vectơ: vec(a) = vec(F) / m hay vec(F) = m * vec(a).
Trong hệ SI: lực F đo bằng Newton (N), khối lượng m đo bằng kg, gia tốc a đo bằng m/s^2.

2. Hợp lực tác dụng:
Nếu vật chịu nhiều lực tác dụng thì F trong công thức là hợp lực: vec(F_hl) = vec(F1) + vec(F2) + ...

3. Khối lượng và mức quán tính:
Cùng một lực tác dụng, vật có khối lượng càng lớn thì gia tốc càng nhỏ (khó thay đổi vận tốc hơn). Do đó khối lượng là đại lượng đặc trưng cho mức quán tính của vật.`,
    lesson: {
      id: 'sample-phys-newton2',
      title: 'Định luật II Newton và Khối lượng quán tính',
      subject: 'Vật lí',
      gradeLevel: 'Lớp 10',
      duration: '45 phút',
      sourceName: 'Mẫu giáo án Vật lí · Định luật II Newton',
      createdAt: 'Mẫu có sẵn',
      objectives: [
        'Phát biểu chính xác mối quan hệ giữa lực tác dụng, khối lượng và gia tốc.',
        'Vận dụng công thức F = m·a để tính toán lực, khối lượng hoặc gia tốc trong bài toán cơ bản.',
        'Giải thích được ý nghĩa vật lí của khối lượng như đại lượng đo mức quán tính.',
      ],
      warmup: {
        hookTitle: 'Đẩy xe hàng trống và xe hàng đầy',
        scenario:
          'Trong siêu thị, bạn dùng cùng một lực tay để đẩy hai chiếc xe: một xe trống rỗng và một xe chất đầy 40 kg hàng hóa.',
        question:
          'Xe nào tăng tốc nhanh hơn và đại lượng vật lí nào cản trở sự thay đổi vận tốc của xe đầy hàng?',
        pollOptions: [
          'Xe trống tăng tốc nhanh hơn vì khối lượng nhỏ hơn; khối lượng càng lớn mức quán tính càng cao',
          'Hai xe luôn có gia tốc bằng nhau vì lực đẩy như nhau',
          'Xe đầy hàng tăng tốc nhanh hơn vì nặng hơn',
          'Gia tốc không phụ thuộc vào khối lượng của xe',
        ],
        teacherTakeaway:
          'Khối lượng đặc trưng cho mức quán tính: vật càng nặng thì càng khó làm thay đổi vận tốc khi tác dụng cùng một lực.',
      },
      knowledge: {
        overview:
          'Định luật II Newton thiết lập mối liên hệ định lượng cốt lõi của động lực học giữa hợp lực F, khối lượng m và gia tốc a.',
        slides: [
          {
            id: 'phys-s1',
            title: 'Phát biểu và Biểu thức Định luật II Newton',
            summary:
              'Gia tốc cùng hướng với hợp lực, tỉ lệ thuận với độ lớn hợp lực và tỉ lệ nghịch với khối lượng.',
            keyPoints: [
              'Khi khối lượng m không đổi: lực tăng 2 lần thì gia tốc tăng 2 lần.',
              'Khi lực F không đổi: khối lượng tăng 2 lần thì gia tốc giảm một nửa.',
              'Đơn vị lực 1 N là lực gây gia tốc 1 m/s² cho vật khối lượng 1 kg.',
            ],
            example:
              'Tác dụng hợp lực 20 N lên vật 5 kg sẽ tạo ra gia tốc a = 20 / 5 = 4 m/s².',
            knowledgeBoxes: [
              {
                id: 'phys-b1',
                label: 'Công thức trọng tâm',
                title: 'Dạng đại số và dạng vectơ',
                content:
                  'vec(a) = vec(F) / m  ⇔  vec(F) = m · vec(a). Luôn kiểm tra đơn vị chuẩn SI: F (N), m (kg), a (m/s²).',
              },
              {
                id: 'phys-b2',
                label: 'Lưu ý hợp lực',
                title: 'Khi vật chịu nhiều lực đồng thời',
                content:
                  'F trong công thức luôn là HỢP LỰC của tất cả các lực tác dụng lên vật: vec(F_hl) = vec(F1) + vec(F2) + ... Nếu hợp lực bằng 0 thì gia tốc bằng 0 (vật đứng yên hoặc chuyển động thẳng đều).',
              },
            ],
          },
          {
            id: 'phys-s2',
            title: 'Khối lượng và Mức quán tính',
            summary:
              'Khối lượng là đại lượng vô hướng dương đặc trưng cho mức độ "ì" (quán tính) của vật.',
            keyPoints: [
              'Vật có khối lượng lớn thay đổi vận tốc chậm khi chịu lực ngang bằng.',
              'Đoàn tàu hỏa cần quãng đường hãm phanh dài hơn rất nhiều so với xe đạp.',
            ],
            example:
              'Một xe tải 10 tấn cần lực hãm lớn gấp nhiều lần xe máy 120 kg để dừng lại trong cùng khoảng thời gian.',
            knowledgeBoxes: [
              {
                id: 'phys-b3',
                label: 'Liên hệ thực tế',
                title: 'Trọng lực và Gia tốc rơi tự do',
                content:
                  'Trọng lực P tác dụng lên vật khối lượng m gây ra gia tốc rơi tự do g: P = m · g (với g ≈ 9,8 m/s²).',
              },
            ],
          },
        ],
      },
      practice: {
        instructions: 'Tính toán nhanh và chọn đáp án đúng theo công thức F = m·a.',
        questions: [
          {
            id: 'phys-q1',
            question: 'Một vật khối lượng 4 kg chịu hợp lực không đổi 12 N. Độ lớn gia tốc của vật là bao nhiêu?',
            options: ['3 m/s²', '48 m/s²', '0,33 m/s²', '8 m/s²'],
            correctIndex: 0,
            hint: 'Áp dụng công thức a = F / m.',
            explanation: 'a = F / m = 12 / 4 = 3 m/s².',
          },
          {
            id: 'phys-q2',
            question: 'Nếu giữ nguyên lực tác dụng nhưng tăng khối lượng của vật lên gấp đôi thì gia tốc sẽ thay đổi thế nào?',
            options: [
              'Giảm đi một nửa',
              'Tăng lên gấp đôi',
              'Không thay đổi',
              'Tăng lên gấp 4 lần',
            ],
            correctIndex: 0,
            hint: 'Gia tốc tỉ lệ nghịch với khối lượng.',
            explanation: 'Vì a = F / m nên khi m tăng 2 lần (F không đổi) thì a giảm 2 lần.',
          },
          {
            id: 'phys-q3',
            question: 'Đại lượng nào đặc trưng cho mức quán tính của một vật?',
            options: ['Khối lượng', 'Vận tốc', 'Quãng đường', 'Thời gian'],
            correctIndex: 0,
            hint: 'Vật càng nặng càng khó tăng tốc hoặc dừng đột ngột.',
            explanation: 'Khối lượng của vật đặc trưng cho mức quán tính của vật đó.',
          },
        ],
      },
      application: {
        taskTitle: 'Tính toán an toàn phanh xe trên đường ướt',
        scenario:
          'Một ô tô khối lượng 1200 kg đang chạy ở 15 m/s. Lực hãm phanh tối đa trên đường khô là 6000 N, nhưng trên đường trơn ướt chỉ đạt 3000 N.',
        deliverable:
          'Tính gia tốc hãm phanh trong hai trường hợp và rút ra khuyến cáo khoảng cách an toàn khi trời mưa.',
        rubricChecklist: [
          'Tính đúng gia tốc âm (hãm) ở cả đường khô (-5 m/s²) và đường ướt (-2,5 m/s²).',
          'Giải thích được vì sao quãng đường dừng xe tăng gấp đôi khi đường trơn.',
          'Đưa ra thông điệp giữ khoảng cách và giảm tốc độ thực tế.',
        ],
        reflectionPrompt:
          'Vì sao xe chở hàng quá tải lại gây nguy hiểm gấp bội khi xuống dốc hoặc phanh gấp?',
      },
    },
  },
  {
    id: 'sample-cs-algorithm',
    subject: 'Tin học',
    gradeLevel: 'Lớp 10',
    title: 'Tư duy thuật toán & Cấu trúc điều khiển cơ bản',
    rawText: `CHỦ ĐỀ: THUẬT TOÁN VÀ CẤU TRÚC ĐIỀU KHIỂN
1. Thuật toán là một dãy hữu hạn các thao tác được sắp xếp theo trình tự xác định để từ dữ liệu đầu vào (Input) thu được kết quả đầu ra (Output).
2. Ba cấu trúc điều khiển nền tảng trong mọi ngôn ngữ lập trình:
- Tuần tự (Sequence): Thực hiện lần lượt từng bước từ trên xuống dưới.
- Rẽ nhánh (Selection / if-else): Chọn thực hiện một trong các nhánh lệnh dựa vào điều kiện Đúng/Sai.
- Lặp (Iteration / for-while): Lặp đi lặp lại một khối lệnh cho tới khi thỏa mãn điều kiện dừng.
3. Tiêu chí thuật toán tốt: Đúng đắn với mọi trường hợp biên, dễ hiểu, tiết kiệm thời gian chạy và bộ nhớ.`,
    lesson: {
      id: 'sample-cs-algorithm',
      title: 'Tư duy thuật toán & Cấu trúc điều khiển cơ bản',
      subject: 'Tin học',
      gradeLevel: 'Lớp 10',
      duration: '45 phút',
      sourceName: 'Mẫu giáo án Tin học · Thuật toán',
      createdAt: 'Mẫu có sẵn',
      objectives: [
        'Trình bày được định nghĩa thuật toán cùng các tính chất: dừng, xác định và đúng đắn.',
        'Nhận diện 3 cấu trúc điều khiển cơ bản: Tuần tự, Rẽ nhánh và Lặp.',
        'Phân tích được Input, Output và bước xử lí cho một bài toán thực tế.',
      ],
      warmup: {
        hookTitle: 'Hướng dẫn máy pha trà tự động',
        scenario:
          'Nếu bạn phải viết chỉ dẫn từng bước cho một robot chưa từng biết pha trà, chỉ dẫn mơ hồ như "làm cho ngon" sẽ khiến robot đứng im hoặc đổ nước tràn cốc.',
        question:
          'Một bản hướng dẫn (thuật toán) để máy móc thực thi chính xác cần đảm bảo yêu cầu nào?',
        pollOptions: [
          'Các bước rõ ràng, không mơ hồ, có thứ tự xác định và kết thúc sau hữu hạn bước',
          'Chỉ cần viết câu khẩu hiệu ngắn gọn cho robot tự đoán',
          'Các bước lặp đi lặp lại mãi mãi không cần điểm dừng',
          'Không cần xác định nguyên liệu đầu vào',
        ],
        teacherTakeaway:
          'Máy tính không tự suy đoán ý định; mọi thuật toán phải rõ ràng ở từng bước, có điều kiện dừng và xác định rõ Input/Output.',
      },
      knowledge: {
        overview:
          'Mọi chương trình phần mềm phức tạp đều được lắp ghép từ 3 viên gạch điều khiển cơ bản: Tuần tự, Rẽ nhánh và Lặp.',
        slides: [
          {
            id: 'cs-s1',
            title: 'Khái niệm Thuật toán và Tính chất cốt lõi',
            summary:
              'Thuật toán biến đổi Input thành Output qua dãy hữu hạn thao tác xác định.',
            keyPoints: [
              'Tính dừng: Phải kết thúc sau số bước hữu hạn.',
              'Tính xác định: Mỗi bước chỉ có một cách hiểu duy nhất.',
              'Tính đúng đắn: Cho kết quả chính xác với mọi bộ dữ liệu hợp lệ.',
            ],
            example:
              'Thuật toán tìm số lớn nhất trong dãy: giữ biến kỷ lục tạm thời rồi so sánh tuần tự với từng số còn lại.',
            knowledgeBoxes: [
              {
                id: 'cs-b1',
                label: 'Cặp khái niệm',
                title: 'Xác định bài toán (Input → Output)',
                content:
                  'Trước khi thiết kế thuật toán, luôn trả lời hai câu hỏi: Bài toán cho biết dữ liệu gì (Input)? Cần tìm kết quả gì (Output)?',
              },
            ],
          },
          {
            id: 'cs-s2',
            title: 'Ba cấu trúc điều khiển nền tảng',
            summary:
              'Tuần tự, Rẽ nhánh và Lặp đủ sức biểu diễn mọi thuật toán tính toán trên máy tính.',
            keyPoints: [
              'Tuần tự: Thực hiện từng lệnh kế tiếp nhau.',
              'Rẽ nhánh (if/else): Kiểm tra điều kiện để chọn hướng đi phù hợp.',
              'Lặp (for/while): Tự động hóa công việc lặp lại nhiều lần.',
            ],
            example:
              'Máy ATM: Nhập PIN (tuần tự) → Nếu sai quá 3 lần thì khóa thẻ (rẽ nhánh) → Cho phép thử lại trong khi số lần < 3 (lặp).',
            knowledgeBoxes: [
              {
                id: 'cs-b2',
                label: 'Mẹo sư phạm',
                title: 'Phân biệt vòng lặp for và while',
                content:
                  'Dùng for khi biết trước số lần lặp hoặc duyệt danh sách cố định; dùng while khi số lần lặp phụ thuộc một điều kiện biến đổi lúc chạy.',
              },
            ],
          },
        ],
      },
      practice: {
        instructions: 'Kiểm tra hiểu biết về cấu trúc điều khiển và tính chất thuật toán.',
        questions: [
          {
            id: 'cs-q1',
            question: 'Tính chất nào đảm bảo thuật toán không bị chạy treo mãi mãi?',
            options: ['Tính dừng', 'Tính ngẫu nhiên', 'Tính đa hình', 'Tính trừu tượng'],
            correctIndex: 0,
            hint: 'Thuật toán phải kết thúc sau hữu hạn bước.',
            explanation: 'Tính dừng yêu cầu thuật toán luôn hoàn tất sau số bước hữu hạn.',
          },
          {
            id: 'cs-q2',
            question: 'Thao tác "Nếu trời mưa thì mang ô, ngược lại thì đội mũ" thuộc cấu trúc điều khiển nào?',
            options: ['Rẽ nhánh (Selection)', 'Tuần tự (Sequence)', 'Lặp vô hạn', 'Đệ quy'],
            correctIndex: 0,
            hint: 'Có từ khóa điều kiện "Nếu ... thì ... ngược lại ...".',
            explanation: 'Việc lựa chọn hành động dựa trên điều kiện đúng/sai là cấu trúc rẽ nhánh.',
          },
          {
            id: 'cs-q3',
            question: 'Để đếm số học sinh có điểm >= 8 trong danh sách 45 bạn, ta cần kết hợp hai cấu trúc nào?',
            options: [
              'Lặp và Rẽ nhánh',
              'Chỉ dùng 1 lệnh gán',
              'Chỉ dùng Rẽ nhánh không lặp',
              'Không cần cấu trúc điều khiển',
            ],
            correctIndex: 0,
            hint: 'Phải đi qua từng bạn (lặp) và kiểm tra điểm từng người (rẽ nhánh).',
            explanation: 'Duyệt lần lượt 45 bạn bằng vòng lặp và kiểm tra điều kiện điểm >= 8 bằng rẽ nhánh.',
          },
        ],
      },
      application: {
        taskTitle: 'Thiết kế thuật toán phân loại rác thông minh',
        scenario:
          'Một thùng rác thông minh có cảm biến nhận diện loại vật liệu (Nhựa, Giấy, Hữu cơ, Khác) và băng chuyền chạy liên tục.',
        deliverable:
          'Mô tả thuật toán kết hợp cả 3 cấu trúc (Tuần tự, Rẽ nhánh, Lặp) bằng lời hoặc sơ đồ khối.',
        rubricChecklist: [
          'Xác định rõ Input từ cảm biến và Output điều khiển ngăn chứa.',
          'Sử dụng đúng nhánh điều kiện cho từng loại rác.',
          'Có điều kiện dừng an toàn khi thùng đầy.',
        ],
        reflectionPrompt:
          'Trong cuộc sống hằng ngày, quy trình nào bạn lặp đi lặp lại có thể tối ưu hóa bằng tư duy thuật toán?',
      },
    },
  },
];
