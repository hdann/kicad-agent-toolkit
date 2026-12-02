# KiCad Agent Toolkit

Bộ hướng dẫn và lệnh PowerShell cho agent làm việc với dự án KiCad. Đọc [AGENTS.md](AGENTS.md) để đi từ phần cứng và nguyên lý mạch đến schematic, bố trí linh kiện, đi dây và bàn giao. CLI kiểm tra các tệp KiCad đã lưu.

## Chạy trên Windows

Cài PowerShell 7.2 trở lên và KiCad 10. Mở PowerShell tại thư mục repo rồi chạy:

```powershell
./pcb-tool.ps1 doctor
./pcb-tool.ps1 check -Project 'C:/Projects/BoCamBien'
```

`doctor` tìm KiCad CLI qua PATH hoặc thư mục cài mặc định của KiCad 10. `check` nhận thư mục có đúng một dự án hoặc đường dẫn tệp `.kicad_pro`. Tệp schematic gốc và PCB cần có cùng tên gốc với tệp dự án.

Mỗi lượt kiểm tra tạo `erc.json` và `drc.json` trong một thư mục riêng dưới `.pcb-reports/`. Có thể chọn nơi lưu bằng `-ReportDirectory`. CLI kiểm tra khớp schematic–PCB và refill vùng đồng trong bộ nhớ. Mã thoát `0` nghĩa là không có phát hiện theo cấu hình hiện tại, `5` là có phát hiện và `2` là lỗi đầu vào hoặc lỗi chạy.

## Công cụ bổ trợ và giấy phép

Khi thiết kế mới từ các khối mạch phổ biến, **CircuitAgent Community Edition** có thể giúp đề xuất netlist nháp. Dùng commit ghi trong danh mục và đối chiếu kết nối với nguyên lý người dùng cung cấp trước khi dựng schematic KiCad.

Để review kết nối trên schematic Altium, OrCAD hoặc KiCad, lấy **Universal Netlist** từ bản phát hành ghi trong danh mục và dùng CLI hoặc plugin MCP theo hướng dẫn upstream. `doctor` báo công cụ có trên PATH hay chưa. [Universal Netlist](https://github.com/IntelligentElectron/universal-netlist#install)

[tools.lock.json](tools.lock.json) ghi nguồn, phiên bản và trạng thái kiểm tra. Mục có `version: null` cần chọn bản phù hợp khi tích hợp. Lấy công cụ từ upstream theo nhu cầu. Xem [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) trước khi phân phối lại thành phần bên thứ ba.
