# Agents cho Next.js workspace

Áp dụng chỉ dẫn gốc tại `../../AGENTS.md`. Tài liệu triển khai ở `../../docs/agents/`; hướng dẫn dev/human ở `../../docs/human/`.

Trước khi đổi API/convention Next.js, đọc guide đúng phiên bản đã cài tại `../../node_modules/next/dist/docs/` (hoặc vị trí package thực được npm resolve). Không dựa vào API phiên bản cũ khi có thay đổi hoặc deprecation.

`agentRules: false` trong next.config.ts giữ hệ thống tài liệu do dự án quản lý, tránh framework tự ghi thêm block chỉ dẫn. Đây không thay yêu cầu đọc tài liệu phiên bản khi sửa framework code.
