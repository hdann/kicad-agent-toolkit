# Quy trình thiết kế PCB bằng KiCad dành cho agent

Áp dụng cho dự án dùng KiCad và `mixelpixx/KiCAD-MCP-Server`. Đặt file này ở thư mục gốc của dự án hoặc đưa đường dẫn cho agent. Các ví dụ dùng KiCad 10 và MCP v2.9.0, đối chiếu ngày 01/12/2026. Khi dự án đang chạy ổn với bản khác, giữ bản đó và đọc schema của công cụ đang kết nối. [MCP v2.9.0](https://github.com/mixelpixx/KiCAD-MCP-Server/releases/tag/v2.9.0) · [Danh mục lệnh theo tag](https://github.com/mixelpixx/KiCAD-MCP-Server/blob/v2.9.0/docs/TOOL_INVENTORY.md)

## Bắt đầu nhanh

### Mặc định cho mạch mới

Khi người dùng chưa chỉ định công nghệ PCB, ưu tiên **bo một lớp đồng, linh kiện xuyên lỗ (THT) và đi dây thủ công**. Với bo linh kiện cắm thông thường, đặt linh kiện trên mặt trên và đi dây trên mặt đồng dưới (`B.Cu`). Ưu tiên package dễ hàn tay nếu phù hợp với chức năng và mã linh kiện đã chốt. Giữ nguyên công nghệ của dự án có sẵn trừ khi người dùng yêu cầu chuyển đổi.

Đặt và xoay linh kiện để giảm giao cắt trước khi đi dây. Nếu còn giao cắt, cân nhắc jumper dây hoặc điện trở 0 Ω dạng cắm. Thể hiện jumper trong schematic, PCB và BOM. Kiểm tra các đường đồng đều nằm trên mặt đã chọn và đối chiếu cấu hình xuất với nhà gia công. Nếu yêu cầu điện, cơ khí hoặc linh kiện bắt buộc cần công nghệ khác, giải thích lý do trước khi đổi phương án.

| Nhiệm vụ | Điểm bắt đầu | Kết quả cần bàn giao |
|---|---|---|
| Thiết kế mới từ danh sách phần cứng và nguyên lý mạch | Mục 0. Dựng sơ đồ khối, xác định giao tiếp và chuyển sang schematic KiCad. | Sơ đồ khối, bộ schematic mở được, báo cáo ERC và các giả định còn mở. |
| Kiểm tra hoặc sửa một thiết kế có sẵn | Mục 1–2. Xác định revision, đọc thiết kế và lấy báo cáo kiểm tra trước khi chỉnh. | Phát hiện có vị trí cụ thể hoặc bản sửa kèm kết quả kiểm tra trước–sau. |
| Đặt linh kiện và đi dây | Mục 3–8. Xác nhận ràng buộc, kiểm CAD linh kiện, đồng bộ schematic và PCB. | PCB đã lưu, báo cáo DRC, danh sách kết nối hở và trạng thái các net tới hạn. |
| Xuất bộ file sản xuất | Mục 8–9. Xác nhận revision, biến thể lắp ráp và thông số nhà máy. | File sản xuất đã rà cùng báo cáo kiểm tra của đúng revision. |

Giữ các quyết định đã chốt của người dùng. Khi thiếu thông tin, ghi rõ khối hoặc net bị ảnh hưởng và tiếp tục phần đã đủ dữ liệu. Đọc lại file sau mỗi thay đổi quan trọng. Dùng quy trình sẵn có của dự án và chọn công cụ bổ trợ theo câu hỏi cần kiểm chứng.

### Chạy đúng phép kiểm cho thay đổi

| Thay đổi hoặc yêu cầu | Phép kiểm mặc định |
|---|---|
| Chỉ hỏi về một net hoặc linh kiện | Đọc schematic hoặc netlist đúng revision. Dùng Universal Netlist khi cần truy vết nhiều chân hoặc đọc Altium/OrCAD. |
| Chỉ sửa chữ hoặc đồ họa silkscreen | Xem khác biệt trên lớp silk và chạy DRC nếu hình học PCB thay đổi. |
| Schematic chưa có PCB | Chạy ERC ở mục 8. Chạy kiểm tra khớp schematic–PCB khi đã có board. |
| Sửa kết nối, footprint, layout hoặc chuẩn bị sản xuất | Chạy bộ kiểm tra liên quan trên file đã lưu. Nếu cần so trước–sau, dùng báo cáo hiện có khi cùng revision và cấu hình kiểm tra. Chạy đầy đủ mục 8–9 cho bản phát hành. |

Dùng cùng kết quả truy vấn cho các câu hỏi về cùng một revision. Sau khi sửa, chạy lại phép kiểm bị ảnh hưởng. Ưu tiên KiCad CLI hoặc jobset có sẵn cho ERC/DRC và xuất file. Thử CircuitAgent khi cần phác khối mới, Freerouting khi bài toán đi dây đủ lớn, và Graphify khi truy vấn thông thường chưa tìm được thông tin trong dự án lớn.

## 0. Từ phần cứng và nguyên lý mạch đến schematic KiCad

1. **Tiếp nhận thiết kế của người dùng.** Đọc danh sách phần cứng, mã linh kiện hoặc module, mô tả nguyên lý, sơ đồ tay, sơ đồ tham chiếu và datasheet do người dùng cung cấp. Xác định phần cứng và topology đã chốt, cùng những chi tiết người dùng giao agent lựa chọn. Nếu thiếu thông tin ảnh hưởng đến cách nối mạch, chẳng hạn pinout, mức logic hay điện áp nguồn, đánh dấu phần đang chờ và tiếp tục với các khối đã đủ dữ liệu.
2. **Dựng sơ đồ khối.** Chia theo chức năng và thể hiện luồng nguồn, tín hiệu và giao tiếp giữa các khối. Ghi rail nguồn, hướng tín hiệu, tên bus, đầu nối và linh kiện chính. Đối chiếu từng khối với nguyên lý người dùng cung cấp. Nêu rõ những điểm cần xác nhận nếu có nhiều cách triển khai làm thay đổi chức năng, linh kiện đã chốt hoặc giao tiếp giữa các khối.
3. **Chuyển từng khối thành schematic KiCad.** Tạo hoặc cập nhật schematic gốc `.kicad_sch` và các sheet con khi cần. Ánh xạ từng đường nối trên sơ đồ khối sang net, cổng sheet hoặc chân connector tương ứng. Đặt symbol theo mã linh kiện, tra pinout theo datasheet và thêm linh kiện phụ theo nguyên lý đã cung cấp hoặc mạch tham chiếu áp dụng. Gán reference, giá trị, MPN và footprint cho các linh kiện sẽ lắp trên PCB.
4. **Kiểm tra và bàn giao.** So từng giao tiếp liên khối với schematic, kiểm các rail nguồn, mức logic, phân cực, chân cấu hình, pinout đầu nối và chân để hở có chủ đích. Chạy ERC và rà lại sơ đồ theo mục 5 và 8. Bàn giao sơ đồ khối và bộ file KiCad có thể mở, gồm các sheet con và thư viện cục bộ liên quan. Báo điểm còn chờ xác nhận nếu có kết nối chưa thể chốt.

### Dùng CircuitAgent để dựng netlist nháp

Khi yêu cầu khớp các khối mạch có sẵn, dùng CircuitAgent Community Edition để đề xuất linh kiện và kết nối ban đầu. Giữ mô tả tiếng Việt của người dùng làm căn cứ và chuẩn hóa từng yêu cầu thành tên chức năng rõ ràng. Đối chiếu từng chức năng, MPN và kết nối với đầu ra, kể cả khi `unmatched` rỗng. Nếu một khối thiếu hoặc lệch nguyên lý đã chốt, triển khai khối đó trực tiếp trong KiCad.

Dùng netlist nháp để dựng schematic với symbol, pinout và footprint đã kiểm theo mục 4–5. KiCad 10.0.7 đọc được schematic xuất từ mẫu ESP32-C3, nhưng ERC báo 34 phát hiện liên quan thư viện. Chạy ERC trên schematic hoàn chỉnh trước khi đồng bộ PCB. [CircuitAgent tại commit đã thử](https://github.com/mo9652962-ai/circuit-agent/tree/f367d28cf2d5ada974d8c6842a8224a484ef82d1)

## 1. Bắt đầu từ yêu cầu của người dùng

1. Tìm file `.kicad_pro`, schematic gốc và các sheet con, board đang dùng, `.kicad_dru`, bảng thư viện, thư mục CAD linh kiện và jobset hoặc cấu hình CI có sẵn. Nếu có nhiều revision, xác định cặp schematic–board bằng tên dự án, dữ liệu thiết kế và lịch sử thay đổi. Hỏi khi vẫn còn hai lựa chọn hợp lý.
2. Ghi ngắn gọn đầu vào, giả định và phần còn thiếu. Nếu thiếu stackup, tiếp tục schematic, footprint và vị trí đầu nối. Giữ geometry kiểm soát trở kháng ở trạng thái tạm tính.
3. Trước khi ghi, xem thay đổi chưa lưu trong GUI và diff hiện có. Dùng bản sao hoặc checkpoint khi thay đổi lớn hoặc autoroute. Chỉ để một tiến trình ghi cùng một file tại một thời điểm.

**Ví dụ giao việc:** “Mở dự án hiện có, lấy baseline ERC/DRC, kiểm tra pin–pad và STEP của J1 theo đúng MPN, rồi đề xuất vị trí J1 theo bản vẽ vỏ. Sau khi chỉnh, báo phần thay đổi, kết quả và các kích thước còn thiếu.” Với yêu cầu này, phạm vi kết thúc ở J1 và các kết nối liên quan.

## 2. Chọn công cụ theo việc cần làm

| Nhu cầu | Dùng công cụ nào và khi nào |
|---|---|
| Đọc, chỉnh dự án theo từng bước | **KiCAD-MCP-Server** cho AI truy vấn trạng thái và thao tác trên thiết kế. Kiểm tra bằng lệnh đọc như `get_board_info` trước lần ghi đầu. Dò schema thực tế qua `search_tools` hoặc danh sách tool của client. Chỉ nạp nhóm cần cho bước hiện tại nếu bản cài hỗ trợ toolbox. [Repo](https://github.com/mixelpixx/KiCAD-MCP-Server) |
| Nhập CAD của linh kiện | **SnapMagic Search** cung cấp dữ liệu theo MPN. Khi phải nhập nhiều ZIP, **Import-LIB-KiCad-Plugin** giúp nhập lặp lại vào thư viện dự án. Với một part, nhập trực tiếp bằng KiCad cũng được. [SnapMagic](https://www.snapeda.com/get-cad-models/) · [Importer và CLI](https://github.com/Steffen-W/Import-LIB-KiCad-Plugin#cli-support) |
| Đi dây tự động | **Freerouting** cho bài toán còn nhiều net sau khi đặt linh kiện, thiết lập luật và xử lý vùng nhạy. Chọn một trong hai luồng ở mục 7. [Repo](https://github.com/freerouting/freerouting) |
| Kiểm tra và xuất một lần | **KiCad CLI** hoặc jobset sẵn có. Dùng CLI để kiểm tra trực tiếp file đã lưu và tạo báo cáo có thể đọc bằng máy. [KiCad CLI](https://docs.kicad.org/10.0/en/cli/cli.html) |
| Xuất nhiều định dạng, nhiều revision hoặc chạy CI | Nếu project có **KiBot**, tái sử dụng cấu hình và phiên bản của nó. Với quy trình mới, chỉ thêm KiBot khi jobset/CLI hiện có chưa đáp ứng đầu ra lặp lại. Kiểm tra variant và DNP trên BOM/CPL mẫu trước khi chạy cả lô. [KiBot](https://github.com/INTI-CMNB/KiBot) |
| Hỗ trợ lắp tay hoặc làm panel | **InteractiveHtmlBom** để tìm vị trí/refdes khi lắp hoặc kiểm BOM. **KiKit** khi nhà máy yêu cầu khách tự panel hóa. Giữ board đơn làm nguồn, chạy DRC và DFM riêng cho panel, rail, tooling hole và tab. [InteractiveHtmlBom](https://github.com/openscopeproject/InteractiveHtmlBom) · [KiKit](https://github.com/yaqwsx/KiKit) |

**Để tiết kiệm thời gian:** gom các phép đọc độc lập như stackup, danh sách pad và BOM trong một lượt. Thực hiện tuần tự các bước làm đổi trạng thái như đặt linh kiện → đi dây → refill → kiểm tra. Sau một lần ghi, đọc lại đối tượng hoặc file vừa đổi. Khi lệnh báo timeout, đọc trạng thái trước khi thử lại để tránh đặt trùng linh kiện hoặc nhập lại cùng một kết quả đi dây. Chọn một công cụ chịu trách nhiệm cho mỗi lần ghi hay mỗi bộ file xuất.

**Thiết lập tối thiểu khi dùng MCP lần đầu:** kiểm tra phiên bản KiCad, Node, Python tương thích với release, khả năng import `pcbnew` trong đúng Python mà server dùng và đường dẫn đến project. Build server theo hướng dẫn của tag, cấu hình client trỏ đến đúng entry point đã build, mở lại client nếu danh sách tool chưa cập nhật. Phân biệt thao tác trên file với backend gắn vào GUI. Nếu MCP không thấy bo hoặc không có một tool, xác minh backend, phiên bản và toolset. Dùng KiCad GUI/CLI cho bước được hỗ trợ và ghi rõ phần phải làm thủ công. [Hướng dẫn dự án](https://github.com/mixelpixx/KiCAD-MCP-Server/tree/v2.9.0) · [Kiến trúc](https://github.com/mixelpixx/KiCAD-MCP-Server/blob/main/docs/ARCHITECTURE.md)

**Lệnh MCP nên tra đầu tiên** trong inventory của phiên bản đang chạy:

| Câu hỏi của agent | Lệnh để bắt đầu |
|---|---|
| Đang chỉnh bo nào, stackup ra sao? | `get_board_info`, `get_stackup`, `get_design_rules` |
| Net này nối tới chân nào? | `get_net_pads`, `get_pads`. So số pin, tên net và reference với schematic. |
| Di chuyển linh kiện có tạo xung đột? | `check_placement_clearance` sau thay đổi. Xem các footprint lân cận và vị trí đã khóa. |
| Sau đi dây, cần kiểm gì? | `refill_zones`, `run_drc`, `get_drc_violations`. Dùng `get_ratsnest` để định hướng placement. Dùng DRC trên board đã lưu để xác nhận số điểm chưa nối. |

Khi đổi footprint, rà lại pin–pad, net, courtyard, STEP và CPL có liên quan. Khi đổi stackup, tính lại geometry và kiểm lớp tham chiếu cho các net bị ảnh hưởng.

### Repo bổ trợ khi cần kiểm chứng thiết kế

| Khi agent cần trả lời | Công cụ và kết quả cần ghi |
|---|---|
| Giá trị R/C, bộ lọc hay mạch bias có đạt yêu cầu? | Dùng **ngspice** qua trình mô phỏng tích hợp trong KiCad. Chọn model đúng linh kiện, kiểm ánh xạ chân và nêu điều kiện nguồn, tải, nhiệt độ hoặc dung sai nếu có. Chọn phép thử DC, AC hoặc transient theo câu hỏi. Ghi ngưỡng đạt, kết quả và giới hạn của model. [ngspice](https://ngspice.sourceforge.io/) · [KiCad Schematic Editor](https://docs.kicad.org/10.0/en/eeschema/eeschema.html) |
| Các khối lặp có được nối đúng khi đổi số kênh hoặc biến thể? | Dùng **SKiDL** khi dự án có nhu cầu mô tả kết nối bằng Python. Sinh netlist cho khối lặp, kiểm các điểm nối mong đợi rồi so với netlist xuất từ schematic KiCad. Dùng schematic KiCad làm nguồn bàn giao và chạy ERC trên chính file đó. [SKiDL](https://github.com/devbisme/SKiDL) |
| Đầu nối, vít và linh kiện cao có vướng vỏ? | Dùng **FreeCAD** khi có STEP của vỏ và bo. Căn theo datum, kiểm đường cắm/rút, khoảng hở nhỏ nhất và giao nhau giữa các chi tiết. Ghi vị trí, kích thước và revision của hai model. [FreeCAD](https://github.com/FreeCAD/FreeCAD) |

Bắt đầu bằng câu hỏi kỹ thuật và tiêu chí đạt. Tận dụng công cụ KiCad sẵn có cho kiểm tra net, ERC và xem 3D. Thêm công cụ khi nó tạo ra phép kiểm cần thiết, rồi lưu đầu vào và kết quả ngay trong báo cáo dự án để lần sau có thể chạy lại.

### Công cụ giúp agent làm việc nhanh hơn

- Dùng **ripgrep** (`rg -n`, `rg --files`) để tìm đúng mã linh kiện, tên net, tài liệu và script trước khi đọc file dài. Dùng netlist hoặc KiCad để xác nhận kết nối điện. [ripgrep](https://github.com/BurntSushi/ripgrep)
- Dùng **jq** hoặc PowerShell `ConvertFrom-Json` để đọc ERC/DRC theo loại lỗi, đối tượng và vị trí. So phát hiện trước–sau theo nội dung và giữ nguyên JSON nguồn để kiểm chứng. [jq](https://github.com/jqlang/jq)
- Dùng **just** khi dự án thường xuyên chạy lại các bước kiểm tra và xuất. Nếu đã có `justfile`, xem `just --list` và đọc recipe trước khi gọi. Tận dụng KiCad Jobset hoặc script hiện có trong recipe để giữ một nguồn cấu hình. [just](https://github.com/casey/just)
- Dùng **Graphify** khi dự án lớn có firmware và tài liệu phân tán. Ưu tiên truy vấn graph hiện có để tìm nơi mô tả giao tiếp hoặc chân MCU. Đối chiếu phát hiện với file nguồn, datasheet và netlist của đúng revision. [Graphify](https://github.com/Graphify-Labs/graphify)

Trong bản toolkit, chạy `./pcb-tool.ps1 doctor` để kiểm môi trường và `./pcb-tool.ps1 check -Project <đường-dẫn>` để lấy báo cáo ERC/DRC. Tra `tools.lock.json` khi cần cài công cụ tùy chọn và `THIRD_PARTY_NOTICES.md` trước khi phân phối lại thành phần bên thứ ba. Nếu dự án chưa có `justfile`, dùng CLI ở mục 8 khi cần chạy kiểm tra riêng lẻ.

### Review kết nối bằng Universal Netlist

Dùng Universal Netlist để tra net và chân linh kiện trên schematic Altium `.SchDoc`, OrCAD `.DSN` hoặc KiCad `.kicad_pro` / schematic gốc. Gọi MCP nếu agent đã được kết nối, hoặc chạy CLI `universal-netlist search_nets <đường-dẫn-dự-án> --pattern '^GND$'` để thử luồng đọc. Chỉ truy vấn khối hoặc net liên quan, ghi lại revision, sheet và chân linh kiện rồi đối chiếu với datasheet. Dùng KiCad ERC/DRC trên file đã lưu khi cần kiểm tra thiết kế KiCad. [CLI v1.16.1](https://github.com/IntelligentElectron/universal-netlist/blob/v1.16.1/docs/cli.md)

Với sơ đồ riêng tư, xác nhận môi trường agent được phép nhận dữ liệu truy vấn. Parser chạy cục bộ, còn kết quả MCP có thể được chuyển tới nhà cung cấp mô hình. Kiểm phiên bản thực tế trước khi chạy vì bản standalone có thể tự cập nhật. [Chính sách dữ liệu](https://github.com/IntelligentElectron/universal-netlist/blob/main/PRIVACY.md)

## 3. Chuyển yêu cầu thành luật có thể kiểm tra

Thu thập các thông số liên quan tới **bo đang làm**: kích thước và chiều cao, lỗ gá và đầu nối, input và các rail, dòng liên tục/đỉnh, nhiệt độ và sụt áp cho phép, giao tiếp và tốc độ cạnh, yêu cầu cách điện, số lớp và stackup, nhà sản xuất PCB và đơn vị lắp ráp. Tra đúng dịch vụ, độ dày đồng và công nghệ đã chọn. Ghi phiên bản tài liệu hoặc ngày lấy profile. Khi hai nguồn xung đột, nêu mục xung đột và tác động. Nếu fab không làm được geometry do hãng IC yêu cầu, thay stackup, công nghệ hoặc package trước khi phát hành.

| Nguồn | Phạm vi áp dụng |
|---|---|
| Datasheet, hardware design guide, reference layout và bản vẽ package của **đúng mã đặt hàng** | Pinout, pad lộ, topology nguồn, bố trí tụ, keepout, trở kháng và dung sai giao tiếp. Ghi trang, hình hoặc bảng làm căn cứ. |
| Quy cách sản phẩm và tiêu chuẩn được viện dẫn | IPC-2221/2222 cho thiết kế PCB và bo cứng. IPC-2152 là tài liệu tham khảo cho dòng và nhiệt đường dẫn. IPC-7351/7352 liên quan land pattern. Chọn revision và class theo hợp đồng/ứng dụng. Dùng bản tiêu chuẩn áp dụng khi cần trị số bắt buộc. [Bảng đối chiếu IPC](https://www.electronics.org/media/8964/download) · [Phạm vi IPC-7352](https://www.electronics.org/TOC/IPC-7352-TOC.pdf) |
| Tiêu chuẩn an toàn sản phẩm và IEC 60664-1 khi áp dụng | Tách khoảng cách xuyên không khí (*clearance*) và dọc bề mặt (*creepage*). Lấy điện áp làm việc/xung, loại cách điện, độ nhiễm bẩn, nhóm vật liệu/CTI, độ cao và kết cấu thực tế. Nếu thiếu dữ liệu, đánh dấu phần cách điện chưa đủ cơ sở phát hành. [IEC 60664-1](https://webstore.iec.ch/en/publication/59671) |
| Nhà máy PCB, nhà lắp ráp và cơ khí | Xin stackup/đồng, giới hạn chế tạo và mức ưu tiên dùng cho đơn hàng, công nghệ lỗ, stencil, khoảng hở lắp và quy ước pick-and-place. JLCPCB là ví dụ tra cứu khi đúng nhà cung cấp. [Khả năng chế tạo](https://jlcpcb.com/capabilities/Capabilities) · [Tính trở kháng theo stackup](https://jlcpcb.com/pcb-impedance-calculator) |

**Mỗi luật định lượng có sáu trường:** đối tượng áp dụng, đại lượng và đơn vị, min/mục tiêu/max khi có, nguồn, nơi thực thi, cách xác minh. Ví dụ thực hành:

| Đối tượng | Tính hoặc lấy gì? | Đặt và kiểm ở đâu? |
|---|---|---|
| Toàn board | Trace/space, copper–edge, lỗ khoan, vòng đồng quanh lỗ, via, mask web theo gói fab | Board Setup → Constraints, custom rules và DFM từ nhà máy. Kiểm cả khoảng cách quanh lỗ và rãnh. |
| Rail nguồn | Tính theo dòng, chiều dài, đồng/lớp, sụt áp và nhiệt độ tăng. Kiểm cổ chai tại pad, via và đường hồi | Net class để đặt width mục tiêu. Dùng custom rule cho width tối thiểu theo đoạn/net. Kiểm đường cấp **và** đường hồi, cộng cả điện trở via khi đáng kể. |
| Net vi sai hoặc nhạy thời gian | Z mục tiêu ± dung sai, skew, chiều dài tối đa và các giới hạn via/stub theo giao tiếp và IC. Tính width/gap theo **từng lớp** với stackup thật | Gán đúng cặp và lớp. Thiết lập geometry cùng ràng buộc min/max, kiểm cả đoạn thoát chân. Xác nhận trở kháng qua nhà máy hoặc coupon khi yêu cầu. |
| Hàng rào cách điện hay vùng RF | Khoảng cách, vật liệu và keepout theo chuẩn sản phẩm hoặc bản vẽ module | Rule area/keepout theo lớp và đối tượng. Kiểm đường ngắn nhất trong không khí và trên bề mặt, kể cả chân connector, lỗ gá và vỏ dẫn điện khi liên quan. |

Trong KiCad, width và kích thước via trong net class chủ yếu là giá trị router chọn. Để DRC bắt vi phạm một giới hạn cụ thể, dùng Constraints hoặc Custom Rules tương ứng trong `.kicad_dru`. Kiểm tra net thật đã vào đúng class, cú pháp rule hợp lệ và độ ưu tiên giữa các rule. Có thể dùng bản sao bo, cố tình tạo **một vi phạm có chủ đích**, chạy DRC và xác nhận nó bị bắt bởi đúng rule. [KiCad PCB Editor, Net Classes và Custom Rules](https://docs.kicad.org/10.0/en/pcbnew/pcbnew.html)

## 4. Nhập CAD linh kiện từ SnapMagic hoặc thư viện chính hãng

1. **Xác định part.** Tìm bằng hãng và MPN đầy đủ, gồm hậu tố chi phối package, pitch, kích thước hoặc kiểu lắp. So datasheet với trang SnapMagic. Kiểm riêng mặt nhìn top/bottom của connector. Ghi mã nhà phân phối vào trường riêng.
2. **Chọn nguồn cho từng tệp CAD.** Tra SnapMagic theo đúng MPN. Nếu thiếu symbol, footprint hoặc STEP, hoặc dữ liệu lệch datasheet hay bản vẽ cơ khí, tìm tệp tương ứng trên trang sản phẩm hoặc thư viện ECAD chính thức của hãng. Có thể ghép các tệp từ hai nguồn nếu cùng MPN và package và đã qua các bước kiểm bên dưới. Ưu tiên định dạng KiCad và STEP. Nếu hãng chỉ có định dạng EDA khác, kiểm lại kết quả sau khi chuyển đổi. Nếu cả hai nguồn đều thiếu, dùng thư viện KiCad phù hợp hoặc dựng symbol/footprint từ datasheet và bản vẽ package. Đánh dấu model bao hình tạm và giữ việc kiểm tra lắp vỏ ở trạng thái chờ xác nhận. Với tích hợp SnapMagic tự động, dùng API khi đã được cấp quyền. [SnapMagic API](https://www.snapeda.com/get-api/) · [Hướng dẫn nhập](https://www.snapeda.com/about/import/)
3. **Nhập một mẫu rồi mới nhập hàng loạt.** Dùng thư viện của project hoặc cấu trúc hiện có. Ví dụ với cấu trúc mới:

   ```text
   BoMach.kicad_pro
   sym-lib-table
   fp-lib-table
   lib/Parts.kicad_sym
   lib/Parts.pretty/<MPN>.kicad_mod
   lib/3d/<MPN>.step
   ```

   Khai `Parts` trong bảng symbol và footprint cấp project, rồi gán `Parts:<tên_footprint>` cho symbol. Trong thuộc tính 3D của footprint, trỏ tới `${KIPRJMOD}/lib/3d/<MPN>.step`. Kiểm tên thật sau import và chữ hoa/thường. Nếu bo đã có footprint này, cập nhật instance liên quan từ library và xem diff pad/net. Với nhiều ZIP, importer hỗ trợ `--download-file`, `--lib-folder`, `--lib-name`; chạy `python -m KiCadImport -h` từ thư mục `plugins` của bản importer đã chọn. Đối chiếu đường dẫn sinh ra trước khi dùng lại cho part sau. [Importer CLI](https://github.com/Steffen-W/Import-LIB-KiCad-Plugin#cli-support)
4. **Đối chiếu ba phía:** số chân và chức năng trong datasheet ↔ số pin trong symbol ↔ số pad trong footprint. Kiểm cả pin 1, cực tính, pin nguồn ẩn, các pin trùng chức năng, NC/DNC, shield, exposed pad và nối nhiệt. Đo pitch, kích thước pad, kích thước thân, lỗ hoàn thiện, slot, PTH/NPTH, solder mask, paste và courtyard. So với *recommended land pattern*, gồm yêu cầu stencil/thermal via nếu có. Với connector, kiểm cả tâm chốt nhựa, mặt tiếp xúc và hướng cắm.
5. **Kiểm cơ khí độc lập với footprint.** Mở 3D Viewer, kiểm đơn vị, origin, độ xoay, chiều cao và mặt đặt của STEP. Đo từ datum của bản vẽ tới mặt ghép hoặc mép bo. Kiểm khoảng trống cho vỏ, vít và cáp. Xuất STEP lắp ráp và mở lại từ bản sao dự án ở đường dẫn khác để phát hiện model thiếu hoặc đường dẫn tuyệt đối. Khi lệch kích thước, tra lại mã và đơn vị trước khi hiệu chỉnh transform. [SnapMagic về liên kết model 3D](https://support.snapmagic.com/en/articles/5742539-why-is-the-3d-model-not-integrated-with-the-library)
6. **Tái sử dụng part đã kiểm.** Lưu trong BOM hoặc manifest hiện có của thư viện một dòng gồm `MPN | package | URL part | datasheet/rev/trang | footprint | STEP | license | pin–pad | cơ khí | ngày kiểm`. Giữ nguồn/tác giả và điều kiện đi kèm khi phân phối lại CAD. SnapMagic mô tả CC BY-SA 4.0 cùng Design Exception cho các file riêng lẻ. Kiểm điều kiện của asset cụ thể trước khi đưa vào repo công khai. Nếu không có bộ SnapMagic phù hợp, dùng CAD chính hãng hoặc thư viện KiCad đúng major, ghi nguồn thay thế và thực hiện cùng phép kiểm. [Điều kiện SnapMagic](https://www.snapeda.com/about/FAQ/) · [Thư viện chính thức KiCad](https://www.kicad.org/libraries/download/)

## 5. Hoàn thiện schematic và đồng bộ PCB

- Chia khối theo chức năng, đặt tên net và rail rõ nghĩa. Đối chiếu dải điện áp, dòng tải, mức logic, hướng giao tiếp, pull-up/pull-down, chân strap/enable, reset, decoupling và trạng thái lúc khởi động với datasheet.
- Đọc danh sách net theo chân. Với đầu nối, kiểm mỗi pin từ schematic tới thiết bị ở đầu kia của cáp. Với IC có nhiều nguồn hoặc nhiều unit, kiểm đủ tất cả rail, chân mass và exposed pad. Chỉ đánh dấu NC, thêm power flag hoặc tạo ngoại lệ ERC khi có lý do điện cụ thể.
- Chốt reference, MPN, footprint và variant. Chạy ERC trên schematic gốc, giải thích các ngoại lệ. Cập nhật PCB từ schematic, xem danh sách linh kiện thêm/xóa và đối chiếu net trước khi chấp nhận. Với bo đã đi dây, so placement và các kết nối bị ảnh hưởng sau khi cập nhật.

## 6. Sắp xếp linh kiện theo thứ tự giảm chi phí sửa

| Thứ tự | Hành động của agent | Dấu hiệu có thể chuyển bước |
|---|---|---|
| 1. Cơ khí | Dựng outline kín trên `Edge.Cuts`, lỗ gá, cutout, vùng cấm và giới hạn chiều cao. Đặt đầu nối, nút, LED, điểm tiếp xúc theo datum vỏ. Khóa các vị trí đã chốt. | Hướng cắm/rút, khoảng hở vít và chiều cao đã đối chiếu bản vẽ hoặc assembly STEP. |
| 2. Bảo vệ và nguồn | Đặt bảo vệ ESD sát đầu vào với đường xả ngắn theo sơ đồ bảo vệ. Với nguồn xung, xác định vòng có dòng chuyển mạch nhanh, đặt tụ đầu vào và linh kiện công suất theo layout mẫu của đúng IC. Giữ vùng SW gọn, lấy feedback từ đúng điểm. | Chỉ ra được đường dòng đi–về của vòng tới hạn và đường sense không chạy qua vùng nhiễu. |
| 3. IC, clock và decoupling | Đặt tụ sát cặp chân nguồn–mass cần phục vụ, giảm cả vòng hồi và chiều dài đường nối. Đặt thạch anh/tụ tải sát chân theo hướng dẫn IC. Tách node trở kháng cao, cảm biến và mạch analog nhạy khỏi nguồn chuyển mạch và nguồn nhiệt. | Có đường thực tế để nối tụ và đường hồi. Kiểm hướng linh kiện, via và lớp tham chiếu trước khi chốt. |
| 4. Giao tiếp, RF và lắp ráp | Xoay IC/connector để cặp vi sai đi trực tiếp, chừa hành lang cho bus. Với module anten, lấy đúng keepout đồng/linh kiện theo từng lớp. Chừa không gian dụng cụ, rework, test pad, probe và fiducial khi đơn vị lắp yêu cầu. | Kiểm courtyard, khoảng cách tới mép, khả năng tiếp cận test point và lắp trong vỏ. |

Xem ratsnest để phát hiện thứ tự chân hoặc hướng linh kiện gây giao chéo. Thử di chuyển **cả khối có liên hệ** trước khi thêm lớp hoặc ép router. Với QFN/BGA, xác nhận khả năng fan-out, cấu trúc via và khả năng lắp của fab trước khi khóa placement. Các hình layout trong datasheet áp dụng theo topology và package tương ứng. [Ví dụ TI về layout nguồn](https://www.ti.com/lit/ds/symlink/lm5160.pdf) · [TI về layout tín hiệu tốc độ cao](https://www.ti.com/lit/an/spraar7j/spraar7j.pdf)

## 7. Đi dây tay và autorouting

Với bo một lớp đồng mặc định, dùng router tương tác hoặc đặt track thủ công trên mặt đồng đã chọn. Áp dụng các bước Freerouting bên dưới khi người dùng yêu cầu autorouting hoặc chọn một phương án thiết kế khác phù hợp với router.

1. **Chốt mặt tham chiếu trước.** Dành đường hồi liên tục cho tín hiệu có cạnh nhanh. Tránh vượt khe hoặc phần khuyết plane. Khi chuyển lớp, kiểm mặt tham chiếu trước và sau via. Đặt via mass hồi gần via tín hiệu khi hai mặt tham chiếu là GND. Khi tham chiếu đổi giữa các rail, thiết kế đường hồi thích hợp theo hướng dẫn giao tiếp.
2. **Đi các net bị ràng buộc trước.** Xử lý vòng nguồn xung, đường sense/Kelvin, crystal, RF, differential pair và bus có ngân sách timing theo đặc điểm bo. Với cặp vi sai, giữ geometry theo lớp, hạn chế stub và bất đối xứng. Kiểm skew theo ngân sách của interface. Chỉ thêm meander khi có thiếu hụt timing cụ thể. Với rail dòng lớn, kiểm neck-down, via chuyển lớp, đường hồi và tản nhiệt. Refill plane rồi xem phần đồng thực còn lại.
3. **Chốt luật router được phép dùng.** Kiểm lớp, via, keepout, rule area, geometry từng class và các đường cần giữ. Lưu checkpoint trước khi xuất DSN. Kiểm khả năng giữ fixed route/keepout của **đúng chuỗi phiên bản** bằng một lượt trên bản sao. Nếu round-trip làm thay đổi vùng tới hạn, quay lại checkpoint và đi phần còn lại bằng router tương tác của KiCad.
4. **Chọn đúng một luồng.** Với MCP, chạy `check_freerouting`, đọc schema rồi dùng `autoroute` trên bản sao. Luồng này tự xuất DSN, chạy router, nhập SES và lưu kết quả. Với luồng rời, `export_dsn` → chạy Freerouting → `import_ses` **một lần** vào chính revision đã xuất. Khi board thay đổi sau xuất, tạo DSN mới. Nếu bản cài có `targetNets`, kiểm mô tả tham số; ở luồng best-of-N tham số này chấm điểm lượt chạy, không bảo vệ net đã đi. [Tích hợp MCP](https://github.com/mixelpixx/KiCAD-MCP-Server/blob/main/src/tools/freerouting.ts) · [Freerouting cho KiCad](https://github.com/freerouting/freerouting/blob/master/integrations/KiCad/README.md)
5. **Đánh giá lượt đầu trước khi chạy thêm.** So với checkpoint về kết nối còn hở, vi phạm mới theo loại, net/lớp quan trọng, số via, plane bị cắt và đường vòng quá dài. Kiểm lại tọa độ footprint và đường đã khóa. Khi nhiều net cùng tắc ở một đầu nối, sửa placement hoặc hành lang. Chạy lại khi có thay đổi có lý do. Chọn bản đáp ứng ràng buộc điện, cơ khí và fab, kể cả khi một bản khác có tổng chiều dài ngắn hơn.

## 8. Kiểm chứng trên file đã lưu

Chạy tại thư mục gốc của project. Thay `BoMach` bằng tên schematic gốc và board thực. Dùng KiCad CLI cùng major với project. Trong PowerShell, nếu CLI chưa có trên PATH, gán `$cli` bằng đường dẫn tuyệt đối đến `kicad-cli.exe`. Mẫu dưới dành cho KiCad 10.

```powershell
$cli = 'kicad-cli'
New-Item -ItemType Directory -Force -Path 'reports' | Out-Null
& $cli sch erc --format json --severity-all --exit-code-violations --output 'reports/erc.json' 'BoMach.kicad_sch'
$ercCode = $LASTEXITCODE
& $cli pcb drc --format json --severity-all --schematic-parity --refill-zones --exit-code-violations --output 'reports/drc.json' 'BoMach.kicad_pcb'
$drcCode = $LASTEXITCODE
Write-Output "ERC=$ercCode DRC=$drcCode"
```

- **Đọc cả exit code và nội dung JSON.** Mã 0 là lượt kiểm chạy xong và không có vi phạm theo cấu hình đó. Mã 5 là có phát hiện. Với mã lỗi thực thi, chẩn đoán đường dẫn, phiên bản và log; chỉ dùng report đúng lần chạy. Xem cả vi phạm, kết nối hở, schematic parity, exclusion và các phép kiểm đã bị tắt. Đối chiếu warning với baseline. Khi bọc đoạn lệnh trên trong CI, chuyển mã lỗi thành job thất bại theo chính sách của dự án.
- **Lưu bản đồng đã refill trước khi xuất.** `--refill-zones` trong phép kiểm trên refill trong bộ nhớ. Để lưu bản release, refill và save trong PCB Editor hoặc dùng `--refill-zones --save-board` khi chủ đích là cập nhật file. Chạy lại DRC/parity trên bộ file đã lưu, rồi export từ chính revision đó.
- Kiểm hình học, vị trí linh kiện, đường hồi, nhiệt, cách điện và chức năng mà ERC/DRC không mô hình hóa. Đối với ngoại lệ đã được chấp thuận, lưu đối tượng, lý do, nguồn và ảnh hưởng qua lần sửa. Nếu dự án cho phép điểm cố ý để hở, đối chiếu từng điểm với danh sách đó.

**Phép thử của hướng dẫn:** trên bản sao demo StickHub, KiCad 10.0.7 cho ERC 0, DRC 0, 0 kết nối hở và 0 sai khác schematic–PCB. Khi thêm riêng một rule thử đặt width tối thiểu 0,9 mm cho net `+5V`, cùng lệnh DRC trả mã 5 với 120 lỗi `track_width`. Con số 0,9 mm là dữ liệu cố ý làm phép thử thất bại. Khi áp dụng cho rail thật, tính giá trị theo mục 3. [Tham chiếu KiCad CLI 10](https://docs.kicad.org/10.0/en/cli/cli.html)

Rule sau tái hiện phép thử trên **bản sao demo StickHub**. Với project đã có `.kicad_dru`, giữ nguyên header và các rule hiện có, chỉ thêm rule thử trong bản sao. Giữ nguyên file thiết kế dùng cho sản xuất.

```scheme
(version 1)
(rule "Fixture only - verify power width"
  (condition "A.NetName == '+5V'")
  (constraint track_width (min 0.9mm)))
```

## 9. Xuất sản xuất và bàn giao

Trước khi xuất, xác nhận các điều kiện áp dụng cho thiết kế:

- [ ] Schematic và PCB thuộc cùng revision. Đã kiểm pinout, các kết nối liên khối và sai khác schematic–PCB.
- [ ] Đã rà ERC, DRC và các kết nối hở trên file đã lưu. Mỗi ngoại lệ có đối tượng, lý do và căn cứ kiểm chứng.
- [ ] Đã kiểm các kích thước cơ khí, net tới hạn, stackup và thông số fab cần cho đơn hàng. Ghi rõ phần còn chờ xác nhận để người dùng phân biệt bản thiết kế đang làm với bộ file sẵn sàng đặt hàng.
- [ ] Đã xác định biến thể lắp ráp nếu đơn hàng có PCBA. Bộ file xuất và báo cáo kiểm tra đều trỏ tới cùng revision.

- **PCB trần:** xuất Gerber cho đúng số lớp, mask, silk và outline, kèm drill PTH/NPTH, slot theo quy cách fab. Mở chính bộ file xuất trong Gerber Viewer. Đo kích thước biên, so lỗ với pad, thứ tự lớp, mask opening và copper-to-edge. Kiểm dữ liệu stackup hoặc trở kháng đặt hàng nếu có yêu cầu.
- **Lắp ráp:** xuất BOM và tọa độ CPL cho cùng một variant. So tập refdes đã lắp giữa BOM, CPL và board theo phạm vi của nhà lắp, xử lý DNP và linh kiện lắp tay. Mở preview lắp ráp để kiểm origin, đơn vị, mặt trên/dưới, rotation, pin 1 và cực tính. Kiểm stencil paste theo package nhạy. Đóng gói STEP/PDF/HTML BOM khi thuộc đầu ra được yêu cầu.
- **Trạng thái bàn giao:** báo revision, phiên bản công cụ, profile fab, file đã tạo, số lỗi/cảnh báo/kết nối hở, ngoại lệ và phần còn chờ datasheet, cơ khí hoặc kiểm tra trên mẫu. Tách kết quả kiểm CAD, DFM của fab và kết quả đo trên bo thật. Chỉ ghi kết quả có bằng chứng từ đúng revision.

Mẫu báo cáo cuối cho agent:

```text
Dự án / revision / variant:
Thay đổi chính và file nguồn:
Rule fab / stackup / các net tới hạn:
Footprint và STEP mới / nguồn / kết quả pin–pad và fit:
Trước → sau: ERC | DRC | hở mạch | sai khác schematic–PCB:
Đã kiểm file xuất / ngoại lệ / phần cần đo hoặc xác nhận:
Đường dẫn deliverable:
```
