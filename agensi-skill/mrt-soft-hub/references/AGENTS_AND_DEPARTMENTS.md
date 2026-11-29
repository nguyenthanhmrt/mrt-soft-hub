# 6 Glass-Walled Departments & 18 AI Agents

Use either the numeric `stage` (`0`–`5`) / `stationIndex` (`0`–`18`) or the string identifiers below when calling `scripts/update-office.js` or `POST /api/office/event`.

## Departments (`--stage`)

| Stage Index | Slug ID | Department Name | Stations | Focus |
| :--- | :--- | :--- | :--- | :--- |
| `0` | `intake` | 1. Intake & BA | `0, 1, 2` | Scope, SRS & UX wireframing |
| `1` | `planning` | 2. Planning & Architecture | `3, 4, 5` | System design, sprint split & DB modeling |
| `2` | `build` | 3. Engineering & Build | `9, 10, 11` | Android, Windows, Backend/Web coding |
| `3` | `testing` | 4. Testing & QA | `12, 13, 14` | E2E testing, OWASP security & performance |
| `4` | `release` | 5. Packaging & Release | `6, 7, 8` | Build signing, CI/CD & store rollout |
| `5` | `warranty` | 6. Operations & Warranty | `15, 16, 17` | 24/7 SRE monitoring, SLA & hotfixes |

---

## Agent Roster (`--agent`)

| Station | Agent Code | Name | Role | Department |
| :--- | :--- | :--- | :--- | :--- |
| `0` | `AGENT-PO-01` | Trang Bùi | Product Owner | Intake |
| `1` | `AGENT-BA-02` | Minh Thư | Business Analyst | Intake |
| `2` | `AGENT-UX-03` | Quốc Anh | UX/UI Researcher | Intake |
| `3` | `AGENT-ARC-04` | Huy Hoàng | Solution Architect | Planning |
| `4` | `AGENT-TL-05` | Tuấn Kiệt | Tech Lead | Planning |
| `5` | `AGENT-SM-06` | Hà My | Scrum Master | Planning |
| `6` | `AGENT-REL-07` | Hải Yến | Release Manager | Release |
| `7` | `AGENT-OPS-08` | Minh Nguyễn | DevOps / CI-CD Eng | Release |
| `8` | `AGENT-SIG-09` | Đức Võ | Store & Code-Sign Eng | Release |
| `9` | `AGENT-AND-10` | Phúc Thịnh | Android / Kotlin Lead | Build |
| `10` | `AGENT-WIN-11` | Bảo Long | Windows / C# Desktop Lead | Build |
| `11` | `AGENT-BE-12` | Linh Trần | Backend / Core Lead | Build |
| `12` | `AGENT-QA-13` | Khang Đỗ | QA Automation Lead | Testing |
| `13` | `AGENT-SEC-14` | Quỳnh Anh | Security / PenTest Eng | Testing |
| `14` | `AGENT-PRF-15` | Tài Ngô | Performance QA | Testing |
| `15` | `AGENT-SRE-16` | Nam Phan | SRE Support Lead | Warranty |
| `16` | `AGENT-WAR-17` | Vy Trương | Customer Warranty Eng | Warranty |
| `17` | `AGENT-FIX-18` | An Phạm | Hotfix & Patch Specialist | Warranty |
| `18` | `AGENT-CEO-MRT` | Leader MRT | Executive Coordinator | All Departments |
