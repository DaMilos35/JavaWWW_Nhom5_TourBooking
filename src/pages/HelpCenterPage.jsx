import React, { useMemo, useState, useEffect } from 'react';
import GoogleMapEmbed from '../components/common/GoogleMapEmbed';
import { useSearchParams } from 'react-router-dom';
import { FaChevronDown, FaSearch } from 'react-icons/fa';
import './HelpCenterPage.css';

const articles = [
  {
    category: 'Đặt tour',
    question: 'Làm thế nào để đặt vé và giữ chỗ tour?',
    answer: 'Bạn chọn tour mong muốn, chọn số lượng hành khách rồi tiến hành Đặt ngay hoặc Thêm vào giỏ hàng. Tại trang Đặt tour, hệ thống hỗ trợ tự động điền (1-click autofill) hồ sơ tài khoản và đếm ngược giữ chỗ 15 phút an toàn.'
  },
  {
    category: 'Đặt tour',
    question: 'Chính sách ưu đãi dành cho đoàn hoặc doanh nghiệp B2B như thế nào?',
    answer: 'Hệ thống tự động kích hoạt mức chiết khấu 5% cho đoàn từ 10–19 vé và 10% cho đoàn từ 20 vé trở lên. Doanh nghiệp và đối tác B2B còn được nhận tài khoản định danh riêng và xuất hóa đơn điện tử hợp lệ.'
  },
  {
    category: 'Thanh toán',
    question: 'Hệ thống hỗ trợ những phương thức thanh toán trực tuyến nào?',
    answer: 'Hệ thống hỗ trợ 3 phương thức thanh toán chuẩn hóa: (1) Cổng thanh toán trực tuyến VNPay Sandbox (ATM, Visa, QR-Pay); (2) Quét mã VietQR động chuẩn Napas 24/7 với nội dung chuyển khoản tự động; (3) Tiền mặt tại văn phòng du lịch.'
  },
  {
    category: 'Đơn đặt',
    question: 'Chính sách đổi hủy tour và quy trình nhận tiền hoàn như thế nào?',
    answer: 'Chính sách hủy tour minh bạch chuẩn Traveloka: (1) Đơn chưa thanh toán: Hủy miễn phí 100%, ghế hoàn kho tức thì. (2) Đơn đã thanh toán: Hủy trước ≥ 7 ngày hoàn 100%; từ 3-6 ngày phí 30%; trong vòng 48h phí 70%. Quý khách chỉ cần điền STK ngân hàng trong mục Đơn hàng của tôi, Ban Quản Trị sẽ chuyển tiền hoàn qua VietQR đối soát.'
  },
  {
    category: 'Đơn đặt',
    question: 'Khi nào số chỗ khả dụng của tour được cập nhật và bảo vệ?',
    answer: 'Hệ thống sử dụng cơ chế Khóa bi quan (Pessimistic Locking) trong cơ sở dữ liệu MariaDB khi đặt vé để đảm bảo không bị trùng chỗ (overbooking). Khi đơn hàng hủy, số ghế tự động được hoàn trả ngay lập tức.'
  },
  {
    category: 'Tìm kiếm thông minh',
    question: 'Công nghệ tìm kiếm theo ngữ nghĩa (Semantic Search) hoạt động như thế nào?',
    answer: 'Thay vì chỉ tìm từ khóa khớp chính xác, thanh tìm kiếm thông minh sử dụng thuật toán Vector Embeddings để phân tích ngữ nghĩa tự nhiên của bạn (ví dụ: "cần nơi yên bình ngắm biển cho gia đình có người lớn tuổi"), từ đó gợi ý các tour phù hợp nhất.'
  },
  {
    category: 'Thông tin tour',
    question: 'Lịch trình, tiêu chuẩn khách sạn và dịch vụ bao gồm xem ở đâu?',
    answer: 'Mỗi tour đều có trang chi tiết đầy đủ 8 trường dữ liệu: Lịch trình trực quan theo dòng thời gian (Timeline Itinerary), danh sách dịch vụ Bao gồm (Included) & Không bao gồm (Excluded), tiêu chuẩn khách sạn sao, phương tiện di chuyển và chính sách hoàn hủy.'
  },
  {
    category: 'Tài khoản',
    question: 'Tôi có thể xem vé điện tử và tải phiếu xác nhận ở đâu?',
    answer: 'Sau khi thanh toán thành công, bạn vào mục "Đơn Hàng Của Tôi", chọn "Xem Phiếu Xác Nhận Tour" để xem vé điện tử E-Ticket Traveloka style có mã QR và in phiếu xác nhận trực tiếp.'
  }
];

const categories = ['Tất cả', ...new Set(articles.map((article) => article.category))];

const tabSlugMap = {
  'dat-tour': 'Đặt tour',
  'thanh-toan': 'Thanh toán',
  'don-dat': 'Đơn đặt',
  'ai-search': 'Tìm kiếm thông minh',
  'thong-tin': 'Thông tin tour',
  'tai-khoan': 'Tài khoản',
  'all': 'Tất cả'
};

const HelpCenterPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');

  const getCategoryFromParam = () => {
    const param = searchParams.get('tab') || searchParams.get('category');
    if (!param) return 'Tất cả';
    return tabSlugMap[param] || param;
  };

  const [activeCategory, setActiveCategory] = useState(getCategoryFromParam());
  const [openQuestion, setOpenQuestion] = useState(articles[0].question);

  useEffect(() => {
    const targetCat = getCategoryFromParam();
    if (targetCat) {
      setActiveCategory(targetCat);
      const firstArticle = articles.find(a => targetCat === 'Tất cả' || a.category === targetCat);
      if (firstArticle) {
        setOpenQuestion(firstArticle.question);
      }
    }
  }, [searchParams]);

  const handleCategoryClick = (category) => {
    setActiveCategory(category);
    const slug = Object.keys(tabSlugMap).find(k => tabSlugMap[k] === category);
    if (slug && slug !== 'all') {
      setSearchParams({ tab: slug });
    } else {
      setSearchParams({});
    }
    const firstArticle = articles.find(a => category === 'Tất cả' || a.category === category);
    if (firstArticle) {
      setOpenQuestion(firstArticle.question);
    }
  };

  const filteredArticles = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('vi');
    return articles.filter((article) => (
      (activeCategory === 'Tất cả' || article.category === activeCategory)
      && (!normalizedQuery || `${article.question} ${article.answer} ${article.category}`.toLocaleLowerCase('vi').includes(normalizedQuery))
    ));
  }, [activeCategory, query]);
  const expandedQuestion = filteredArticles.some((article) => article.question === openQuestion)
    ? openQuestion
    : filteredArticles[0]?.question;

  return (
    <section className="help-center-page">
      <div className="container">
        <header className="help-center-hero">
          <p className="help-center-eyebrow">Hỗ trợ khách hàng</p>
          <h1>Trung tâm trợ giúp</h1>
          <p>Tìm câu trả lời về đặt vé, thanh toán trực tuyến, chính sách hoàn hủy và trải nghiệm du lịch thông minh.</p>
          <label className="help-search">
            <FaSearch aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Bạn cần tìm thông tin gì?"
              aria-label="Tìm kiếm câu hỏi"
            />
          </label>
        </header>

        <nav className="help-category-list" aria-label="Chủ đề trợ giúp">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={activeCategory === category ? 'is-active' : ''}
              aria-pressed={activeCategory === category}
              onClick={() => handleCategoryClick(category)}
            >
              {category}
            </button>
          ))}
        </nav>

        <section className="help-articles" aria-label="Câu hỏi thường gặp">
          {filteredArticles.length ? filteredArticles.map((article) => {
            const isOpen = expandedQuestion === article.question;
            return (
              <article className="help-article" key={article.question}>
                <button
                  type="button"
                  className="help-article-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenQuestion(isOpen ? '' : article.question)}
                >
                  <span className="help-badge">{article.category}</span>
                  <span className="help-question">{article.question}</span>
                  <FaChevronDown className={`help-chevron ${isOpen ? 'is-open' : ''}`} aria-hidden="true" />
                </button>
                {isOpen && (
                  <div className="help-answer">
                    <p>{article.answer}</p>
                  </div>
                )}
              </article>
            );
          }) : (
            <div className="help-empty">
              <p>Không tìm thấy câu trả lời phù hợp với từ khóa của bạn.</p>
            </div>
          )}
        </section>

        {/* Thông tin Văn phòng Giao dịch, Pháp lý Doanh nghiệp & Bản đồ Google Maps */}
        <section style={{ marginTop: '36px', background: '#ffffff', borderRadius: '16px', padding: '24px', border: '1px solid #e2e8f0' }}>
          <h2 style={{ margin: '0 0 8px', fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>
            Văn Phòng Giao Dịch & Thông Tin Pháp Lý Doanh Nghiệp
          </h2>
          <p style={{ margin: '0 0 18px', fontSize: '0.92rem', color: '#475569' }}>
            <b>Công ty TNHH Lữ Hành Du Lịch Việt (TourBooking)</b> · MST: <b>0318236950</b> · Giấy phép Kinh doanh Lữ hành Quốc tế: <b>79-1452/2025/TCDL-GP LHQT</b> · Hotline 24/7: <b>1900 1234</b>
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '18px' }}>
            <GoogleMapEmbed
              query="239 Ba Tháng Hai, Phường 10, Quận 10, TP. Hồ Chí Minh"
              title="Trụ sở chính TP. Hồ Chí Minh"
              subtitle="239 Ba Tháng Hai, P.10, Q.10, TP.HCM · 08:00 - 18:30 (T2–T7)"
              height={240}
            />
            <GoogleMapEmbed
              query="Số 10 Phạm Văn Bạch, Cầu Giấy, Hà Nội"
              title="Chi nhánh Thủ Đô Hà Nội"
              subtitle="Tòa nhà FPT, Số 10 Phạm Văn Bạch, Cầu Giấy, Hà Nội · 08:30 - 17:30 (T2–T6)"
              height={240}
            />
          </div>
        </section>
      </div>
    </section>
  );
};

export default HelpCenterPage;
