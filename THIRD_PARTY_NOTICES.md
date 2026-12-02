# Nguồn và giấy phép của KiCad Agent Toolkit

Rà soát ngày 02/12/2026. Dùng file này làm danh mục khi chuẩn bị repo GitHub. Bảng ghi giấy phép upstream hoặc bản cụ thể khi có ghi phiên bản. Trước khi đóng gói, đối chiếu từng tệp với tag, commit hoặc gói phát hành thực tế. Khi một công cụ chỉ được liệt kê và tải từ upstream lúc cài đặt, giữ URL nguồn và phiên bản trong danh mục cài đặt.

| Nguồn | Giấy phép công bố | Hồ sơ cần giữ nếu phân phối bản sao |
|---|---|---|
| KiCAD-MCP-Server v2.9.0 | MIT | Giữ nguyên LICENSE, dòng bản quyền của mixelpixx và thông báo của dependency đi kèm nếu đóng gói build. [LICENSE](https://github.com/mixelpixx/KiCAD-MCP-Server/blob/v2.9.0/LICENSE) |
| Freerouting | GPL-3.0 | Giữ LICENSE và thông báo bản quyền. Khi phát hành JAR/binary, đáp ứng điều kiện cung cấp mã nguồn tương ứng của đúng bản phát hành theo GPL. [LICENSE](https://github.com/freerouting/freerouting/blob/master/LICENSE) |
| Import-LIB-KiCad-Plugin | LICENSE.txt là GPL-3.0. README ghi nhận mã EasyEDA từ dự án AGPL-3.0 | Tải plugin trực tiếp từ upstream. Trước khi đóng gói, đối chiếu từng phần EasyEDA được đưa vào archive và giữ thông báo, giấy phép áp dụng cùng hồ sơ mã nguồn tương ứng. [LICENSE](https://github.com/Steffen-W/Import-LIB-KiCad-Plugin/blob/master/LICENSE.txt) · [README](https://github.com/Steffen-W/Import-LIB-KiCad-Plugin) |
| KiBot | AGPL-3.0 | Giữ LICENSE, thông báo và mã nguồn tương ứng theo giấy phép khi phân phối. Nếu sửa và cho người dùng tương tác qua mạng, kiểm thêm nghĩa vụ cung cấp mã nguồn theo điều 13. [LICENSE](https://github.com/INTI-CMNB/KiBot/blob/master/LICENSE) |
| InteractiveHtmlBom | MIT | Giữ LICENSE và dòng bản quyền nếu phát hành lại plugin hoặc phần mã của nó. Nếu đóng gói HTML sinh ra, kiểm thông báo trong các tài nguyên nhúng. [LICENSE](https://github.com/openscopeproject/InteractiveHtmlBom/blob/master/LICENSE) |
| KiKit | MIT | Giữ nguyên LICENCE và dòng bản quyền. [LICENCE](https://github.com/yaqwsx/KiKit/blob/master/LICENCE) |
| SKiDL | MIT | Giữ nguyên LICENSE và dòng bản quyền. Rà riêng thư viện CAD hoặc model đi kèm bản đóng gói. [LICENSE](https://github.com/devbisme/skidl/blob/master/LICENSE) |
| FreeCAD | LGPL 2.1 ở cấp repo | Giữ LICENSE và thông báo của các thành phần. Nếu đóng gói binary hoặc liên kết thư viện FreeCAD, rà giấy phép ở cấp thành phần, mã nguồn tương ứng và các yêu cầu của LGPL liên quan đến thay thế hoặc liên kết lại thư viện. [LICENSE](https://github.com/FreeCAD/FreeCAD/blob/main/LICENSE) |
| ngspice | Chủ yếu BSD sửa đổi, có ngoại lệ | Giữ COPYING cùng các thông báo bản quyền và miễn trừ của các thành phần thực tế. [Giấy phép ngspice](https://ngspice.sourceforge.io/devel.html) |
| ripgrep 15.2.0 | MIT hoặc Unlicense | Giữ cả LICENSE-MIT và UNLICENSE của upstream trong gói để thể hiện lựa chọn giấy phép. Rà thêm thông báo của dependencies nếu phân phối binary. [README theo tag](https://github.com/BurntSushi/ripgrep/tree/15.2.0#license) |
| jq 1.8.2 | Mã jq dùng điều khoản MIT. COPYING cũng chứa thông báo của các thành phần khác | Giữ toàn bộ COPYING, kể cả các thông báo bản quyền ngoài jq. [COPYING theo tag](https://github.com/jqlang/jq/blob/jq-1.8.2/COPYING) |
| just 1.59.0 | CC0-1.0 cho mã upstream | Giữ LICENSE để người nhận truy được nguồn và điều khoản. Rà phần phụ thuộc nếu phân phối binary. [LICENSE theo tag](https://github.com/casey/just/blob/1.59.0/LICENSE) |
| Graphify, gói graphifyy 0.9.124 | Apache-2.0 theo METADATA của gói cài tại máy | Giữ LICENSE, NOTICE và LICENSE-MIT có trong wheel. Giữ thông báo gốc liên quan và đánh dấu tệp đã sửa nếu phân phối bản sửa đổi. Nếu đóng gói môi trường Python, thu thập giấy phép của các gói phụ thuộc. [Upstream](https://github.com/Graphify-Labs/graphify) · [Gói PyPI](https://pypi.org/project/graphifyy/0.9.124/) |
| KiCad | Phần lớn mã chương trình GPL-3.0-or-later. Có giấy phép bên thứ ba | Dùng bộ cài chính thức. Nếu phân phối binary hoặc bản sửa, giữ các thông báo và đáp ứng điều kiện mã nguồn tương ứng của từng phần. Tài liệu KiCad có lựa chọn GPL-3.0-or-later hoặc CC BY 3.0. [Giấy phép KiCad](https://www.kicad.org/about/licenses/) |
| Universal Netlist v1.16.1 | Apache-2.0 | Khi phân phối lại, giữ LICENSE, NOTICE và thông báo của thành phần đi kèm. Kiểm trong NOTICE các phần như OpenOrCadParser, resvg và Liberation Sans trước khi đóng gói binary hoặc mã nguồn. [LICENSE](https://github.com/IntelligentElectron/universal-netlist/blob/v1.16.1/LICENSE) · [NOTICE](https://github.com/IntelligentElectron/universal-netlist/blob/v1.16.1/NOTICE) |
| CircuitAgent Community Edition | MIT | Nếu phân phối lại mã, giữ nguyên LICENSE và thông báo bản quyền. Rà riêng các dependency hoặc dữ liệu bên thứ ba nếu đóng gói cùng. [LICENSE tại commit đã thử](https://github.com/mo9652962-ai/circuit-agent/blob/f367d28cf2d5ada974d8c6842a8224a484ef82d1/LICENSE) |

## CAD linh kiện và tài liệu tham khảo

- **Thư viện KiCad chính thức.** CC BY-SA 4.0 với ngoại lệ dành cho thiết kế dùng thư viện. Nếu phân phối lại bộ symbol, footprint hoặc model dưới dạng thư viện, giữ ghi công, tài liệu giấy phép và điều khoản chia sẻ tương tự áp dụng cho phần thư viện. [KiCad Libraries License](https://www.kicad.org/libraries/license/)
- **SnapMagic Search.** FAQ công bố CC BY-SA 4.0 với Design Exception 1.0 cho CAD riêng lẻ. Ngoại lệ dành cho thiết kế và bo có dùng CAD. Việc phân phối file CAD rời còn phụ thuộc ghi công, điều khoản giấy phép của asset và điều khoản sử dụng website. Toolkit chỉ lưu URL, MPN và quy trình nhập. [SnapMagic FAQ](https://www.snapeda.com/about/FAQ/)
- **Thư viện chính hãng.** Kiểm điều khoản tại trang tải của đúng MPN và trong archive. Lưu tên hãng, URL, revision, nguồn của từng symbol/footprint/STEP và tệp giấy phép. Nếu chưa xác định quyền phân phối, lưu liên kết và hướng dẫn người dùng tải.
- **IPC, IEC, TI và JLCPCB.** Giữ liên kết và định danh tài liệu, mục hoặc trang trong hướng dẫn. Trước khi sao chép PDF, bảng hoặc hình vào repo, kiểm quyền của chính tài liệu đó.

## Trước khi phát hành repo hoặc ZIP

1. Ghim phiên bản tại nguồn tải. Lưu URL release, tag hoặc commit cùng checksum nếu upstream cung cấp.
2. Với mỗi thành phần thực sự đi kèm gói phát hành, lưu tệp LICENSE, COPYING, NOTICE và các thông báo gốc liên quan vào thư mục của thành phần hoặc thư mục giấy phép đi kèm. Bảng trên là chỉ mục để tìm đúng tệp.
3. Với binary thuộc GPL hoặc AGPL, kiểm phương thức cung cấp mã nguồn tương ứng của đúng build trước khi xuất bản. Rà riêng các dependency, plugin và runtime nếu chúng nằm trong gói.
4. Kiểm nội dung Git và archive để phát hiện CAD riêng lẻ, thư viện tải theo tài khoản, cache và môi trường cài trong `work/tools/`. Chỉ đưa những tệp có chủ đích vào bản phát hành.
