/* Cấp 5: 23 chip vật lý thật (74xx, CPU kinh điển, bộ nhớ, định thời, nguồn) */
window.EXPLORE_CHIPS = {
  "ic-7408": {
    id: "ic-7408", parent: "and-gate", name: "Chip 74LS08", pkg: "DIP-14",
    lead: "Chứa 4 cổng AND 2 đầu vào độc lập trong vỏ 14 chân.",
    pins: ["1A","1B","1Y","2A","2B","2Y","GND","3Y","3A","3B","4Y","4A","4B","VCC"],
    kinds: ["i","i","o","i","i","o","p","o","i","i","o","i","i","p"],
    inside: ["4 cổng AND 2 đầu vào độc lập", "Chân 14 nối nguồn +5 V (VCC), chân 7 nối đất (GND)", "Mỗi cổng có trễ truyền khoảng 8–15 ns (họ 74LS)"],
    what: "74LS08 là chip logic TTL họ 7400 phổ biến nhất để dạy mạch số trên bo mạch thử (breadboard).",
    how: "Cấp +5 V vào chân 14 và 0 V vào chân 7, sau đó nối hai đầu vào của mỗi cổng (ví dụ 1A, 1B) và đọc kết quả AND tại chân đầu ra tương ứng (1Y).",
    why: "CPU hiện đại khắc hàng tỷ cổng AND trực tiếp lên silicon ở kích thước vài nanômét, nhưng 74LS08 cho phép cầm tay và đấu dây cùng một phép logic."
  },
  "ic-7432": {
    id: "ic-7432", parent: "or-gate", name: "Chip 74LS32", pkg: "DIP-14",
    lead: "Chứa 4 cổng OR 2 đầu vào độc lập trong vỏ 14 chân.",
    pins: ["1A","1B","1Y","2A","2B","2Y","GND","3Y","3A","3B","4Y","4A","4B","VCC"],
    kinds: ["i","i","o","i","i","o","p","o","i","i","o","i","i","p"],
    inside: ["4 cổng OR 2 đầu vào độc lập", "Sơ đồ chân trùng khớp 74LS08 để dễ thay đổi mạch", "Ngõ ra mức 1 khi ít nhất một ngõ vào mức 1"],
    what: "74LS32 đóng gói 4 cổng OR chuẩn TTL trong cùng kiểu chân DIP-14 với 74LS08.",
    how: "Mỗi cổng nhận 2 tín hiệu A, B và xuất mức cao khi A=1 hoặc B=1.",
    why: "Thường dùng để gộp nhiều tín hiệu yêu cầu ngắt, kích hoạt bộ nhớ hoặc tạo bit nhớ cuối cùng của bộ cộng."
  },
  "ic-7404": {
    id: "ic-7404", parent: "not-gate", name: "Chip 74LS04", pkg: "DIP-14",
    lead: "Chứa 6 cổng đảo NOT (Hex Inverter) độc lập trong vỏ 14 chân.",
    pins: ["1A","1Y","2A","2Y","3A","3Y","GND","4Y","4A","5Y","5A","6Y","6A","VCC"],
    kinds: ["i","o","i","o","i","o","p","o","i","o","i","o","i","p"],
    inside: ["6 cổng NOT (đảo mức 0 ↔ 1)", "Mỗi cổng chỉ cần 1 đầu vào và 1 đầu ra", "Dùng tạo tín hiệu đảo bù 1 và đệm xung"],
    what: "74LS04 chứa sáu bộ đảo độc lập vì mỗi cổng NOT chỉ tốn hai chân.",
    how: "Đưa mức cao vào chân A thì chân Y xuống mức thấp và ngược lại.",
    why: "Dùng rất nhiều trong phép trừ bù hai (đảo bit B rồi cộng 1) và đảo tín hiệu chọn chip (active-low)."
  },
  "ic-7400": {
    id: "ic-7400", parent: "nand-gate", name: "Chip 74LS00", pkg: "DIP-14",
    lead: "Chip kinh điển nhất họ 7400: 4 cổng NAND 2 đầu vào.",
    pins: ["1A","1B","1Y","2A","2B","2Y","GND","3Y","3A","3B","4Y","4A","4B","VCC"],
    kinds: ["i","i","o","i","i","o","p","o","i","i","o","i","i","p"],
    inside: ["4 cổng NAND 2 đầu vào", "Tính đầy đủ hàm: dựng được mọi cổng logic khác", "Chỉ xuất 0 khi cả hai đầu vào bằng 1"],
    what: "7400 là mã đầu tiên khai sinh cả dòng chip logic 7400 từ thập niên 1960.",
    how: "Hai đầu vào cùng mức 1 thì ngõ ra kéo xuống 0; mọi tổ hợp khác ngõ ra bằng 1.",
    why: "Nhờ cấu trúc CMOS gọn (chỉ 4 transistor) và tính phổ quát, NAND xuất hiện dày đặc trong cả CPU lẫn bộ nhớ NAND Flash."
  },
  "ic-7402": {
    id: "ic-7402", parent: "nor-gate", name: "Chip 74LS02", pkg: "DIP-14",
    lead: "Chứa 4 cổng NOR 2 đầu vào độc lập (chân ra đứng trước chân vào).",
    pins: ["1Y","1A","1B","2Y","2A","2B","GND","3A","3B","3Y","4A","4B","4Y","VCC"],
    kinds: ["o","i","i","o","i","i","p","i","i","o","i","i","o","p"],
    inside: ["4 cổng NOR 2 đầu vào", "Thứ tự chân đảo (Y đứng trước A, B) so với 74LS00", "Dùng dựng mạch chốt SR Latch cơ bản"],
    what: "74LS02 chứa bốn cổng NOR, cũng có tính đầy đủ hàm tương tự NAND.",
    how: "Chỉ xuất mức 1 khi cả A và B đều bằng 0.",
    why: "Là mạch nền của bộ phát hiện cờ Zero (NOR tất cả các bit kết quả của ALU) và mạch chốt SR."
  },
  "ic-7486": {
    id: "ic-7486", parent: "xor-gate", name: "Chip 74LS86", pkg: "DIP-14",
    lead: "Chứa 4 cổng XOR 2 đầu vào — linh kiện chính của bộ cộng và mạch kiểm tra chẵn lẻ.",
    pins: ["1A","1B","1Y","2A","2B","2Y","GND","3Y","3A","3B","4Y","4A","4B","VCC"],
    kinds: ["i","i","o","i","i","o","p","o","i","i","o","i","i","p"],
    inside: ["4 cổng XOR 2 đầu vào", "Xuất 1 khi hai đầu vào khác nhau", "Ghép 2 cổng tạo phần tổng của Full Adder"],
    what: "74LS86 cung cấp 4 cổng XOR dùng trong phép cộng nhị phân, kiểm tra parity và mã hóa bit.",
    how: "Ngõ ra bằng 1 khi đúng một trong hai đầu vào bằng 1.",
    why: "Cộng hai bit không nhớ chính là phép XOR; đảo có điều kiện (để chuyển cộng thành trừ) cũng dùng XOR."
  },
  "ic-74266": {
    id: "ic-74266", parent: "xnor-gate", name: "Chip 74LS266", pkg: "DIP-14",
    lead: "Chứa 4 cổng XNOR 2 đầu vào — mạch kiểm tra hai bit bằng nhau.",
    pins: ["1A","1B","1Y","2Y","2A","2B","GND","3A","3B","3Y","4Y","4A","4B","VCC"],
    kinds: ["i","i","o","o","i","i","p","i","i","o","o","i","i","p"],
    inside: ["4 cổng XNOR ngõ ra cực thu hở (open-collector)", "Xuất 1 khi hai bit đầu vào giống nhau", "Nối chung 4 ngõ ra để so sánh bằng 4 bit"],
    what: "74LS266 kiểm tra sự trùng khớp từng cặp bit.",
    how: "Khi A = B, ngõ ra ở mức cao; khi A ≠ B, ngõ ra kéo xuống thấp.",
    why: "Bộ so sánh thẻ Tag trong L1/L2 Cache dùng dãy cổng XNOR để kiểm tra Cache Hit trong 1 chu kỳ."
  },
  "ic-74283": {
    id: "ic-74283", parent: "adder", name: "Chip 74LS283", pkg: "DIP-16",
    lead: "Bộ cộng nhị phân 4-bit hoàn chỉnh có mạch tính nhớ trước (Carry Lookahead).",
    pins: ["S2","B2","A2","S1","A1","B1","C0","GND","C4","S4","B4","A4","S3","A3","B3","VCC"],
    kinds: ["o","i","i","o","i","i","i","p","o","o","i","i","o","i","i","p"],
    inside: ["4 bộ cộng toàn phần 1-bit bên trong", "Mạch Carry Lookahead rút ngắn trễ truyền bit nhớ", "Nối C4 sang C0 của chip kế để ghép bộ cộng 8/16-bit"],
    what: "74LS283 cộng hai số 4-bit A và B cùng bit nhớ vào C0, xuất tổng 4-bit S và bit nhớ ra C4.",
    how: "Bên trong dùng logic tạo nhớ (Generate) và truyền nhớ (Propagate) để tính đồng thời tất cả các bit nhớ thay vì chờ lan truyền nối tiếp.",
    why: "Minh họa trực tiếp đánh đổi phần cứng: thêm cổng logic để giảm mạnh độ trễ đường găng."
  },
  "ic-74181": {
    id: "ic-74181", parent: "alu", name: "Chip 74LS181", pkg: "DIP-24",
    lead: "Chip ALU 4-bit huyền thoại thực hiện 16 phép số học và 16 phép logic.",
    pins: ["B0","A0","S3","S2","S1","S0","Cn","M","F0","F1","F2","GND","F3","A=B","P","Cn+4","G","B3","A3","B2","A2","B1","A1","VCC"],
    kinds: ["i","i","i","i","i","i","i","i","o","o","o","p","o","o","o","o","o","i","i","i","i","i","i","p"],
    inside: ["Bộ giải mã chọn 32 chế độ qua 4 chân S0–S3 và chân M", "Khối cộng nhớ trước hỗ trợ ghép 16-bit/32-bit", "Xuất cờ A=B và tín hiệu nhớ P, G cho chip 74182"],
    what: "74181 là chip ALU tích hợp đầu tiên, từng nằm trong nhiều máy tính mini kinh điển như PDP-11 và VAX-11/780.",
    how: "Chân M chọn giữa chế độ logic (M=1) và số học (M=0); 4 chân S0..S3 chọn phép toán cụ thể.",
    why: "Cho thấy toàn bộ khối ALU của một máy tính có thể được đóng gói thành một khối mô-đun ghép tầng."
  },
  "ic-74157": {
    id: "ic-74157", parent: "multiplexer", name: "Chip 74LS157", pkg: "DIP-16",
    lead: "4 bộ đa hợp 2:1 dùng chung một chân chọn SELECT.",
    pins: ["SEL","1A","1B","1Y","2A","2B","2Y","GND","3Y","3B","3A","4Y","4B","4A","EN#","VCC"],
    kinds: ["i","i","i","o","i","i","o","p","o","i","i","o","i","i","i","p"],
    inside: ["4 bộ chọn 2:1 song song (chọn giữa 2 bus 4-bit A và B)", "Chân SEL=0 chọn A, SEL=1 chọn B", "Chân EN# (active-low) khóa toàn bộ ngõ ra về 0"],
    what: "74LS157 chuyển mạch đồng thời 4 đường dữ liệu giữa hai nguồn A và B.",
    how: "CPU dùng mạch đa hợp dạng này để chọn nguồn đầu vào cho ALU (từ thanh ghi hay hằng số immediate).",
    why: "Trong datapath, bộ đa hợp là công tắc định tuyến dữ liệu không thể thiếu ở mọi tầng pipeline."
  },
  "ic-7485": {
    id: "ic-7485", parent: "comparator", name: "Chip 74LS85", pkg: "DIP-16",
    lead: "Bộ so sánh độ lớn 4-bit xuất 3 ngõ ra A>B, A=B, A<B.",
    pins: ["B3","I(A<B)","I(A=B)","I(A>B)","O(A>B)","O(A=B)","O(A<B)","GND","B0","A0","B1","A1","A2","B2","A3","VCC"],
    kinds: ["i","i","i","i","o","o","o","p","i","i","i","i","i","i","i","p"],
    inside: ["So sánh từng bit từ MSB (bit 3) xuống LSB (bit 0)", "3 ngõ vào tầng I(...) cho phép ghép nối thành 8/16-bit", "Xuất đúng 1 trong 3 cờ A>B, A=B, A<B ở mức cao"],
    what: "74LS85 so sánh hai số nhị phân 4-bit không dấu trong một bước tổ hợp.",
    how: "Nếu A3 ≠ B3, kết quả được quyết định ngay; nếu bằng nhau thì xét tiếp xuống A2, A1, A0.",
    why: "Cơ chế tương tự nằm sau các lệnh so sánh nhánh (blt, bge) và mạch kiểm tra giới hạn địa chỉ."
  },
  "ic-7474": {
    id: "ic-7474", parent: "d-flip-flop", name: "Chip 74LS74", pkg: "DIP-14",
    lead: "Chứa 2 mạch chốt D Flip-Flop kích cạnh lên có chân Set và Reset.",
    pins: ["1CLR#","1D","1CLK","1PRE#","1Q","1Q#","GND","2Q#","2Q","2PRE#","2CLK","2D","2CLR#","VCC"],
    kinds: ["i","i","i","i","o","o","p","o","o","i","i","i","i","p"],
    inside: ["2 D Flip-Flop độc lập kích cạnh lên (Rising-edge)", "Ngõ ra Q và Q# bù nhau", "Chân PRE# đặt Q=1, CLR# xóa Q=0 bất đồng bộ"],
    what: "74LS74 là phần tử nhớ 1-bit cơ bản kinh điển để xây thanh ghi, bộ đếm và máy trạng thái.",
    how: "Đầu ra Q chỉ lấy mẫu đầu vào D đúng tại thời điểm chân CLK chuyển từ 0 lên 1.",
    why: "Thanh ghi CPU và thanh ghi đệm giữa 5 tầng pipeline đều hoạt động theo đúng nguyên lý này."
  },
  "ic-74194": {
    id: "ic-74194", parent: "shifter", name: "Chip 74LS194", pkg: "DIP-16",
    lead: "Thanh ghi dịch đa năng 4-bit hỗ trợ dịch trái, dịch phải và nạp song song.",
    pins: ["CLR#","SR","A","B","C","D","SL","GND","S0","S1","CLK","QD","QC","QB","QA","VCC"],
    kinds: ["i","i","i","i","i","i","i","p","i","i","i","o","o","o","o","p"],
    inside: ["4 D Flip-Flop nối qua bộ đa hợp 4:1", "S1,S0 chọn: Giữ (00), Dịch phải (01), Dịch trái (10), Nạp song song (11)", "Cập nhật đồng bộ theo cạnh lên CLK"],
    what: "74LS194 vừa giữ dữ liệu 4-bit vừa dịch bit sang hai phía theo xung đồng hồ.",
    how: "Tùy tổ hợp chân S1, S0, mỗi xung CLK sẽ dịch toàn bộ 4 bit sang trái/phải hoặc nạp mới.",
    why: "Dịch bit thực hiện phép nhân/chia lũy thừa của 2 và chuyển đổi giữa dữ liệu song song và nối tiếp (UART/SPI)."
  },
  "ic-74138": {
    id: "ic-74138", parent: "decoder", name: "Chip 74LS138", pkg: "DIP-16",
    lead: "Bộ giải mã 3 sang 8 đường — chuyên dùng chọn chip bộ nhớ theo địa chỉ.",
    pins: ["A","B","C","G2A#","G2B#","G1","Y7#","GND","Y6#","Y5#","Y4#","Y3#","Y2#","Y1#","Y0#","VCC"],
    kinds: ["i","i","i","i","i","i","o","p","o","o","o","o","o","o","o","p"],
    inside: ["Nhận mã nhị phân 3-bit (A, B, C) và kích hoạt đúng 1 trong 8 chân Y0#..Y7#", "3 chân cho phép (G1, G2A#, G2B#) dễ ghép giải mã địa chỉ lớn", "Ngõ ra mức thấp tích cực (active-low)"],
    what: "74LS138 biến 3 bit địa chỉ thành 8 tín hiệu chọn tách biệt.",
    how: "Ví dụ đưa CBA = 010 (số 2), chỉ duy nhất chân Y2# xuống mức 0 để bật chip RAM số 2.",
    why: "Bộ giải mã lệnh trong CPU và bộ giải mã hàng trong DRAM/SRAM đều dựa trên nguyên lý giải mã n sang 2^n."
  },
  "ic-74245": {
    id: "ic-74245", parent: "bus-interface", name: "Chip 74LS245", pkg: "DIP-20",
    lead: "Bộ thu phát bus 8-bit hai chiều có trạng thái trở kháng cao (Tri-state).",
    pins: ["DIR","A1","A2","A3","A4","A5","A6","A7","A8","GND","B8","B7","B6","B5","B4","B3","B2","B1","OE#","VCC"],
    kinds: ["i","b","b","b","b","b","b","b","b","p","b","b","b","b","b","b","b","b","i","p"],
    inside: ["8 kênh đệm hai chiều A ↔ B", "Chân DIR chọn chiều truyền (A→B hoặc B→A)", "Chân OE#=1 ngắt khỏi bus (High-Z) để tránh xung đột điện áp"],
    what: "74LS245 cho phép nhiều thiết bị chia sẻ chung một bus dữ liệu 8-bit mà không chập nhau.",
    how: "Chỉ một thiết bị được bật OE#=0 tại mỗi thời điểm; các thiết bị khác ở trạng thái trở kháng cao.",
    why: "Giao diện bus của CPU và bộ điều khiển bộ nhớ phải phân chia chiều đọc/ghi và tách tải bus chính xác."
  },
  "ic-8086": {
    id: "ic-8086", parent: "i8086", name: "Intel 8086", pkg: "DIP-40",
    lead: "Vi xử lý 16-bit mở đầu họ kiến trúc x86, bus địa chỉ 20-bit (quản lý 1 MB RAM).",
    pins: ["GND","AD14","AD13","AD12","AD11","AD10","AD9","AD8","AD7","AD6","AD5","AD4","AD3","AD2","AD1","AD0","NMI","INTR","CLK","GND","RESET","READY","TEST#","QS1","QS0","S0#","S1#","S2#","LOCK#","RQ/GT1","RQ/GT0","RD#","MN/MX#","BHE#","A19","A18","A17","A16","AD15","VCC"],
    kinds: ["p","b","b","b","b","b","b","b","b","b","b","b","b","b","b","b","i","i","i","p","i","i","i","o","o","o","o","o","o","b","b","o","i","o","o","o","o","o","b","p"],
    inside: ["Khối BIU: 4 thanh ghi đoạn (CS,DS,SS,ES) + hàng đợi lệnh 6 byte", "Khối EU: 8 thanh ghi 16-bit (AX..DI), ALU 16-bit và thanh ghi cờ", "Ghép kênh AD0–AD15 vừa truyền địa chỉ vừa truyền dữ liệu để giảm số chân"],
    what: "Ra mắt năm 1978, Intel 8086 mở đầu cho toàn bộ họ tập lệnh x86/x86-64 dùng trên PC và máy chủ ngày nay.",
    how: "BIU nạp trước lệnh vào hàng đợi 6 byte trong khi EU đang thực thi lệnh trước đó — bước khởi đầu của kỹ thuật pipeline.",
    why: "Hiểu mô hình thanh ghi, cờ và địa chỉ của 8086 giúp đọc hiểu assembly x86-64 dễ dàng hơn nhiều."
  },
  "ic-z80": {
    id: "ic-z80", parent: "cpu", name: "Zilog Z80", pkg: "DIP-40",
    lead: "Vi xử lý 8-bit nổi tiếng có bộ tạo xung refresh DRAM tích hợp sẵn.",
    pins: ["A11","A12","A13","A14","A15","CLK","D4","D3","D5","D6","VCC","D2","D7","D0","D1","INT#","NMI#","HALT#","MREQ#","IORQ#","RD#","WR#","BUSAK#","WAIT#","BUSRQ#","RESET#","M1#","RFSH#","GND","A0","A1","A2","A3","A4","A5","A6","A7","A8","A9","A10"],
    kinds: ["o","o","o","o","o","i","b","b","b","b","p","b","b","b","b","i","i","o","o","o","o","o","o","i","i","i","o","o","p","o","o","o","o","o","o","o","o","o","o","o"],
    inside: ["Bus địa chỉ 16-bit (64 KB) và bus dữ liệu 8-bit tách biệt", "Hai bộ thanh ghi chính/phụ để chuyển ngữ cảnh ngắt cực nhanh", "Chân RFSH# tự động phát địa chỉ làm tươi DRAM"],
    what: "Z80 là vi xử lý 8-bit thống trị máy tính cá nhân đầu thập niên 1980 và hệ thống nhúng suốt nhiều thập kỷ.",
    how: "Tách riêng chân MREQ# (truy cập RAM) và IORQ# (truy cập cổng I/O) giúp thiết kế bo mạch rất gọn.",
    why: "Tư duy tách không gian địa chỉ bộ nhớ và I/O vẫn còn tồn tại trên kiến trúc x86."
  },
  "ic-6502": {
    id: "ic-6502", parent: "cpu", name: "MOS 6502", pkg: "DIP-40",
    lead: "Vi xử lý 8-bit giá rẻ chỉ ~3.510 transistor, trái tim của Apple II và NES.",
    pins: ["VSS","RDY","PHI1O","IRQ#","NC","NMI#","SYNC","VCC","A0","A1","A2","A3","A4","A5","A6","A7","A8","A9","A10","A11","VSS","A12","A13","A14","A15","D7","D6","D5","D4","D3","D2","D1","D0","R/W#","NC","NC","PHI0I","SO#","PHI2O","RES#"],
    kinds: ["p","i","o","i","n","i","o","p","o","o","o","o","o","o","o","o","o","o","o","o","p","o","o","o","o","b","b","b","b","b","b","b","b","o","n","n","i","i","o","i"],
    inside: ["Tối giản thanh ghi (A, X, Y, SP, PC) để giữ diện tích silicon cực nhỏ", "Dùng Zero Page (256 byte RAM đầu) như tập thanh ghi mở rộng", "Thực thi gần như gối đầu lệnh nhờ mạch giải mã PLA gọn nhẹ"],
    what: "MOS 6502 chứng minh kiến trúc đơn giản, ít transistor vẫn có thể đạt hiệu năng vượt trội nhờ tối ưu chu kỳ truy cập bộ nhớ.",
    how: "Mọi thiết bị ngoại vi đều được ánh xạ trực tiếp vào không gian địa chỉ 64 KB (Memory-Mapped I/O).",
    why: "Memory-Mapped I/O của 6502 chính là cách RISC-V và ARM hiện đại giao tiếp với phần cứng ngoại vi."
  },
  "ic-4164": {
    id: "ic-4164", parent: "dram", name: "Chip DRAM 4164", pkg: "DIP-16",
    lead: "Chip DRAM 64 Kbit × 1-bit kinh điển dùng ghép kênh địa chỉ Hàng/Cột (RAS/CAS).",
    pins: ["NC","DIN","WE#","RAS#","A0","A2","A1","VCC","A7","A5","A4","A3","A6","DOUT","CAS#","VSS"],
    kinds: ["n","i","i","i","i","i","i","p","i","i","i","i","i","o","i","p"],
    inside: ["Ma trận 256 hàng × 256 cột = 65.536 ô nhớ 1T-1C", "Chỉ cần 8 chân địa chỉ A0–A7 nhờ gửi Hàng (RAS#) trước, Cột (CAS#) sau", "Cần quét làm tươi 128 chu kỳ mỗi 2 ms"],
    what: "4164 là chip DRAM điển hình của thập niên 1980, giúp giảm một nửa số chân địa chỉ nhờ kỹ thuật RAS/CAS.",
    how: "Đặt 8 bit địa chỉ hàng rồi kéo RAS# xuống thấp để mở hàng; tiếp theo đặt 8 bit cột rồi kéo CAS# xuống thấp để đọc/ghi bit.",
    why: "DDR4 và DDR5 ngày nay vẫn dùng đúng cơ chế mở hàng (Row Activate) và chọn cột (Column Access) này."
  },
  "ic-62256": {
    id: "ic-62256", parent: "sram", name: "Chip SRAM 62256", pkg: "DIP-28",
    lead: "Chip SRAM tĩnh 32 KB (32K × 8-bit), không cần chu kỳ refresh.",
    pins: ["A14","A12","A7","A6","A5","A4","A3","A2","A1","A0","D0","D1","D2","GND","D3","D4","D5","D6","D7","CE#","A10","OE#","A11","A9","A8","A13","WE#","VCC"],
    kinds: ["i","i","i","i","i","i","i","i","i","i","b","b","b","p","b","b","b","b","b","i","i","i","i","i","i","i","i","p"],
    inside: ["262.144 ô nhớ SRAM 6 transistor (mạch chốt giữ bit ổn định)", "15 chân địa chỉ A0–A14 và 8 chân dữ liệu D0–D7", "Thời gian truy cập 55–70 ns mà không cần mạch refresh"],
    what: "62256 là chip bộ nhớ tĩnh lưu trữ dữ liệu ổn định suốt khi còn nguồn điện.",
    how: "Kéo CE# và OE# xuống thấp, đặt 15 bit địa chỉ là dữ liệu 8-bit xuất ra ngay ở D0..D7.",
    why: "Cache L1, L2, L3 bên trong CPU hiện đại dùng chính công nghệ ô nhớ 6T-SRAM này."
  },
  "ic-w25q128": {
    id: "ic-w25q128", parent: "bios", name: "Chip Flash W25Q128", pkg: "DIP-8",
    lead: "Chip NOR Flash 16 MB giao tiếp SPI 8 chân — thường chứa firmware UEFI/BIOS.",
    pins: ["CS#","DO","WP#","GND","DI","CLK","HOLD#","VCC"],
    kinds: ["i","o","i","p","i","i","i","p"],
    inside: ["16 MB bộ nhớ NOR Flash không mất dữ liệu khi tắt nguồn", "Giao tiếp nối tiếp SPI/Quad-SPI chỉ cần 8 chân", "Chia thành các sector 4 KB để xóa và cập nhật firmware"],
    what: "W25Q128 là chip nhớ nhỏ gắn trên hầu hết bo mạch chủ hiện đại để lưu mã khởi động UEFI.",
    how: "Chipset gửi lệnh đọc nối tiếp qua chân DI/CLK và nhận luồng byte firmware trả về qua chân DO.",
    why: "Cho thấy bộ nhớ không bay hơi (non-volatile) cần có mặt ngay khi bật điện trước khi ổ SSD kịp khởi tạo."
  },
  "ic-555": {
    id: "ic-555", parent: "clock", name: "Chip định thời NE555", pkg: "DIP-8",
    lead: "Chip tạo xung vuông huyền thoại dùng mạch so sánh điện áp và mạch chốt SR.",
    pins: ["GND","TRIG","OUT","RESET","CTRL","THRES","DISCH","VCC"],
    kinds: ["p","i","o","i","i","i","o","p"],
    inside: ["Cầu phân áp 3 điện trở 5 kΩ tạo ngưỡng 1/3 VCC và 2/3 VCC", "2 bộ so sánh tương tự điều khiển 1 SR Flip-Flop", "Ngõ ra OUT phát xung vuông ổn định theo mạch RC ngoài"],
    what: "Ra đời năm 1971, NE555 là một trong những IC bán chạy nhất lịch sử, thường dùng tạo xung đồng hồ chậm cho mạch học tập.",
    how: "Tụ điện ngoài nạp qua điện trở tới 2/3 VCC thì OUT xuống 0 và xả về 1/3 VCC rồi lặp lại, tạo xung nhịp đều đặn.",
    why: "Giúp người học tự tạo xung nhịp 1 Hz – 1 kHz để nhìn tận mắt thanh ghi và CPU từng bước chuyển trạng thái."
  },
  "ic-7805": {
    id: "ic-7805", parent: "voltage-reg", name: "Ổn áp 7805", pkg: "TO-220",
    lead: "Bộ ổn áp tuyến tính 3 chân giữ đầu ra cố định ở +5 V cho mạch logic 74xx.",
    pins: ["IN (7–25V)","GND","OUT (+5V)"],
    kinds: ["i","p","o"],
    inside: ["Nguồn điện áp chuẩn nội bộ + mạch khuếch đại sai số", "Transistor công suất xả phần điện áp thừa thành nhiệt", "Mạch tự ngắt bảo vệ quá dòng và quá nhiệt"],
    what: "7805 biến nguồn một chiều dao động (ví dụ 9 V hoặc 12 V) thành nguồn +5 V phẳng cho chip logic.",
    how: "Mạch hồi tiếp liên tục điều chỉnh độ dẫn của transistor để giữ chân OUT luôn ổn định ở mức 5,0 V.",
    why: "So với mạch ổn áp xung VRM trên bo mạch chủ (hiệu suất >90%), 7805 đơn giản nhưng tỏa nhiệt lớn nếu dòng cao."
  }
};
