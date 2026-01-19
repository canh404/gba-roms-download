# GBA ROM Downloads - GitHub Pages Template

Template để tạo trang tải ROM games giống như `ngocbichday.github.io/gbaweb-gamebackup/`

## Cấu trúc thư mục

```
your-repo/
├── index.html      # Trang chính
├── styles.css      # CSS styling
├── script.js       # JavaScript logic
├── games.json      # Danh sách games
└── README.md       # Hướng dẫn
```

## Hướng dẫn triển khai lên GitHub Pages

### Bước 1: Tạo GitHub Repository

1. Đăng nhập GitHub
2. Click **"New repository"**
3. Đặt tên repo (ví dụ: `gba-roms-download`)
4. Chọn **Public**
5. Click **"Create repository"**

### Bước 2: Upload files

1. Click **"Add file"** → **"Upload files"**
2. Kéo thả tất cả files trong thư mục này
3. Commit changes

### Bước 3: Bật GitHub Pages

1. Vào **Settings** → **Pages**
2. Source: chọn **Deploy from a branch**
3. Branch: chọn **main** và **/ (root)**
4. Click **Save**
5. Đợi vài phút, trang sẽ available tại: `https://YOUR_USERNAME.github.io/REPO_NAME/`

## Cấu trúc file games.json

```json
[
    {
        "id": 1,
        "title": "Tên Game",
        "download_link": "URL tải file (GitHub raw link)",
        "thumbnail": "URL ảnh thumbnail",
        "platform": "Game Boy Advance",
        "region": "USA",
        "version": "1.0",
        "date": "2024-01-01"
    }
]
```

### Các trường bắt buộc:
- `title`: Tên game
- `download_link`: Link tải trực tiếp (không được null)

### Các trường tùy chọn:
- `id`: ID duy nhất
- `thumbnail`: Ảnh đại diện
- `platform`: Nền tảng (GBA, GBC, GB)
- `region`: Vùng (USA, Europe, Japan)
- `version`: Phiên bản
- `date`: Ngày thêm

## Host ROM files trên GitHub

### Cách 1: Sử dụng GitHub Releases (Khuyến nghị)

1. Vào repo → **Releases** → **Create a new release**
2. Upload file ROM (.zip, .gba)
3. Publish release
4. Copy link trực tiếp của file

### Cách 2: Upload trực tiếp vào repo

1. Tạo thư mục `roms/` trong repo
2. Upload files ROM
3. Sử dụng raw link:
   ```
   https://github.com/USERNAME/REPO/raw/main/roms/game.zip
   ```

### Cách 3: Sử dụng repo riêng cho ROMs

1. Tạo repo riêng để chứa ROMs (ví dụ: `gba-roms`)
2. Upload ROMs vào đó
3. Link trong games.json trỏ đến repo này

## Tùy chỉnh

### Đổi màu theme
Sửa trong `styles.css`:
```css
:root {
    --color-bg: #0f0f0f;        /* Màu nền */
    --color-accent: #00d4ff;     /* Màu chủ đạo */
    --color-card: #1a1a2e;       /* Màu card */
}
```

### Thêm Platform mới
Sửa trong `index.html`:
```html
<select id="platformFilter">
    <option value="">All Platforms</option>
    <option value="Game Boy Advance">Game Boy Advance</option>
    <option value="Nintendo DS">Nintendo DS</option>  <!-- Thêm -->
</select>
```

### Đổi số games mỗi trang
Sửa trong `script.js`:
```javascript
const CONFIG = {
    GAMES_PER_PAGE: 100,  // Đổi từ 50 thành 100
};
```

## Lưu ý quan trọng

1. **GitHub có giới hạn dung lượng repo**: 1GB miễn phí, 100MB/file
2. **Nếu file lớn**: Sử dụng GitHub LFS hoặc host ở nơi khác (Google Drive, Mega, etc.)
3. **CORS**: GitHub raw links hoạt động trực tiếp, không cần xử lý CORS

## Tích hợp với app Android

Trong `BrowseFragment.kt`, đổi URL mặc định:
```kotlin
private const val LINK_DOWNLOAD_DEFAULT = "https://YOUR_USERNAME.github.io/REPO_NAME/"
```

Hoặc sử dụng Firebase Remote Config để có thể đổi URL từ xa mà không cần update app.
