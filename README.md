# Kiến trúc Máy tính và Hệ điều hành / Computer Architecture and Operating Systems

Khung Jekyll song ngữ (Việt/Anh) cho khóa Kiến trúc Máy tính và Hệ điều hành.

Trang: https://computer-architecture-self-learning.pages.dev

Kế hoạch 17 chương (Chương 00–16) trong tám phần, 59 bài chính và 17 bài thực hành chương, tổng 76 bài mỗi ngôn ngữ, cùng 10 lab: xem PLAN.md.

## Chạy thử

    bundle install
    bundle exec jekyll build -d /tmp/computer-architecture-self-learning-site
    bundle exec jekyll serve --port 4002
    python3 tools/check_latex.py --root . --quiet

## Triển khai

Mỗi lần push lên main, workflow .github/workflows/cloudflare-pages.yml build, kiểm tra LaTeX rồi deploy lên Cloudflare Pages khi có secret CLOUDFLARE_API_TOKEN và CLOUDFLARE_ACCOUNT_ID.
