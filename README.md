# MRT SOFT HUB — Phòng Điều Hành Công Ty Phần Mềm 3D

Không gian văn phòng 3D WebGL tương tác mô phỏng công ty phần mềm **MRT SYSTEM** với 6 phòng ban kính champagne trong suốt, bảng hiệu gắn trực tiếp trên vách kính, **Leader MRT + 18 AI Agents** (gán 10 AI Models & 19 giọng **CIT Voice Studio** khớp giới tính), màn hình tiến độ báo cáo tùy chỉnh, tùy chọn trang trí/màu sắc/thiết bị và **Xưởng Build Thật** (Web / Windows `.EXE` / Android `.APK`).

- **Live Demo (Web 3D)**: [https://nguyenthanhazt.tech/mrt-soft-hub/](https://nguyenthanhazt.tech/mrt-soft-hub/)
- **Trang Mô Hình 3D (3 Dự Án)**: [https://nguyenthanhazt.tech/models-3d.html](https://nguyenthanhazt.tech/models-3d.html)

## English Summary

**MRT SOFT HUB** is an interactive Three.js WebGL 3D software company command center featuring 6 transparent glass departments, 19 gender-voiced AI Agents mapped to 10 AI models, a customizable live report screen, real-time interior/equipment customization, and a local real software build factory (Web HTML5, Windows .NET WinForms `.exe`, Android Kotlin/Compose `.apk`).

## Tính năng chính

- **6 Phòng Ban Kính Trong Suốt**: Thiết Kế UI/UX, Lập Trình Mobile, Lập Trình Desktop, Phát Triển Web, Kiểm Thử QA và Xuất Bản & Cloud — gắn bảng hiệu 2 mặt nền trắng chữ đỏ canh giữa trên vách kính champagne gold.
- **19 AI Agents & 19 Giọng CIT Voice**: Leader MRT + 18 nhân sự AI (7 nữ, 12 nam) điều phối qua 10 AI models với giọng tiếng Việt từ `CIT Voice Studio` (`E:\New\SOFT\cit voice`) theo đúng giới tính.
- **Màn Hình Báo Cáo Tiến Độ (`R`)**: Hỗ trợ 4 giao diện (gồm Trắng/Đỏ), tùy chỉnh màu nhấn, bố cục 1–2 cột, tỷ lệ chữ, độ trong suốt và xuất báo cáo `.MD`.
- **Tùy Biến Phòng 3D (`T`)**: Thay đổi màu sắc, đồ trang trí (thảm VIP, sofa, tranh treo tường, đèn LED trần) và trang thiết bị (tủ Server AI 42U, quầy cà phê espresso, camera giám sát).
- **Xưởng Build Thật (`+ Nhập Yêu Cầu` / `★ Chỉ đạo`)**: Khi chạy local dev server, nhập yêu cầu sẽ kích hoạt quy trình 6 bước công ty đồng bộ với build thật trên đĩa và bật thông báo kèm nút mở test / tải file build.

## Chạy ở máy local (Local Development)

```bash
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:5173/`.

## Build Static Production

```bash
npm run build
```

Kết quả build nằm trong thư mục `dist/` với đường dẫn tương đối (`base: './'`), sẵn sàng triển khai lên GitHub Pages hoặc thư mục con bất kỳ.
