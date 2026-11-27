# Sức mạnh đặc biệt — checkpoint kiểm kê sprite

## 2026-11-27: chuẩn bị, chưa triển khai gameplay

Nhánh feature/pokemon-special-powers bắt đầu từ main commit 1a2d2761fd7cc0d3b348590baa5f20932f42b291 (v1.2.1). Không sửa file game hiện có, save, cấu hình, version hoặc workflow phát hành. Thiết kế chi tiết Mega, Gigantamax, Dynamax và các cơ chế khác chưa được xác nhận lại, nên chưa chốt chỉ số, thời lượng hay điều kiện kích hoạt.

### Bằng chứng hiện có

- docs/EVOLUTION_CHECKLIST.csv có các loài cơ bản Dragonite (149), Scizor (212), Swampert (260), Garchomp (445). Đây không phải bằng chứng sprite dạng Mega.
- src/pkmsvv-evolution.js kiểm tra cả G.DEX_BY và G.SPRITE_META trước khi tiến hóa, sau đó dựng Animator và preload sprite.
- Repo PKMSVV chỉ chứa lớp mod/build. Kho upstream JPTER78/pokesurvivor, revision ghim 11fe868c640b62ac37beacc222e056bc4d9ec892, trả về HTTP 404 trong lần kiểm tra này. Chưa xác định nguyên nhân. Không có artifact Switch trong danh sách API của run 39949987418; bản release v1.2.1 vẫn liệt kê ZIP/APK nhưng chưa tải được bytes trong môi trường kiểm tra.
- Các nguồn tham khảo bên ngoài (Showdown, PMDCollab/SpriteCollab) chưa được kiểm chứng đầy đủ cho bộ sprite cần tích hợp. Không coi ảnh battle/ảnh tĩnh là bộ sprite SVV hoàn chỉnh.

| Pokémon | Dex | Dạng Mega: trạng thái |
| --- | --- | --- |
| Dragonite | 149 | Chưa xác minh |
| Scizor | 212 | Chưa xác minh |
| Swampert | 260 | Chưa xác minh |
| Garchomp | 445 | Chưa xác minh |

Không có kết quả tìm kiếm không đồng nghĩa không tồn tại sprite. Không dùng ID giả hoặc ảnh tĩnh thay cho sprite đã QA.

## Chạy kiểm kê chỉ đọc

Từ thư mục repository, dùng Node.js 22:

    node scripts/audit-special-sprites.cjs vendor/pokesurvivor > sprite-audit.json

Nếu có bản Switch ZIP v1.2.1 đã giải nén, dùng thư mục switch/brewser/apps/com.votrivalley.pkmsvv thay cho vendor/pokesurvivor. Với APK hoặc bản unpack khác, trỏ đến thư mục thực chứa assets/ và js/. Không chạy chương trình trong gói để kiểm kê tĩnh.

Công cụ chỉ tìm dấu hiệu tên file ảnh và văn bản metadata, không sửa file game, không tải mạng. Tên ability như Mega Launcher có thể xuất hiện trong textCandidates; đó không phải xác nhận Mega Evolution. Atlas hoặc ID dạng số có thể không được nhận diện bằng tên. Text trên 16 MiB và symlink được liệt kê trong skipped.

### Đối chiếu registry thật

Trong bản dev chưa minify, sau khi khởi tạo game, nạp nội dung scripts/audit-special-sprite-runtime.js vào console của bản thử nghiệm cục bộ, rồi gọi PKMSVVSpriteAudit(G). Có thể dùng JSON.stringify(PKMSVVSpriteAudit(G), null, 2) để lấy báo cáo. Nếu G hoặc registry bị đóng trong bundle, dùng bản dev có quyền truy cập G; không sửa game chính để bật probe. Không có kết quả runtime thì giữ trạng thái chưa xác minh.

### Điều kiện trước khi tích hợp một form

1. Xác minh nguồn và revision, ID form, registry và atlas.
2. Kiểm tra ảnh Normal/Shiny, đủ hướng và các animation engine cần, clipping và kích thước.
3. Kiểm tra quyền sử dụng/phân phối và credits riêng cho từng asset.
4. Chạy thử Animator, preload, chuyển form và quay về form cũ; không làm mất chiêu đã học, level, buff hay save.
5. Sau khi có sprite và thiết kế đã xác nhận, mới triển khai cơ chế trên nhánh này; không merge main khi chưa được duyệt.

## Kiểm thử

    node --test tests/special-sprite-audit.test.cjs

4 test với fixture tổng hợp đã chạy thành công trên Node.js 22.16.0, kiểm tra tên form, phân loại bằng chứng, lỗi thiếu dữ liệu và không thay đổi trạng thái game. Chưa kiểm thử bằng sprite thật, chưa chạy build game và chưa chứng nhận một form nào.
