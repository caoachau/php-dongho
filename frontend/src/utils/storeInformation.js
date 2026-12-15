export function storeInformationPath(slug) {
  return `/thong-tin/${slug}`;
}

export const storeInformation = [
  {
    title: "Về PHP Đồng Hồ",
    pages: [
      {
        slug: "lien-he",
        title: "Thông tin liên hệ",
        intro:
          "Tìm đúng nơi để tra cứu thông tin đồng hồ, kiểm tra giỏ hàng và chuẩn bị nội dung cần hỗ trợ.",
        notice:
          "Địa chỉ cửa hàng, số điện thoại và email hỗ trợ chính thức đang chờ công bố.",
        sections: [
          {
            id: "tu-van",
            title: "Khi cần hỏi về một mẫu đồng hồ",
            paragraphs: [
              "Hãy mở trang chi tiết của mẫu bạn quan tâm để xem ảnh, giá, tình trạng còn hàng và thông số đã được cung cấp. Mã SKU nằm trong phần thông số và giúp phân biệt những mẫu có tên gần giống nhau.",
              "Nếu đang phân vân giữa hai mẫu, ghi lại mã của cả hai cùng nhu cầu sử dụng và khoảng giá. Ví dụ, bạn có thể cần một mẫu đeo đi làm có mặt dễ đọc, dây phù hợp với cổ tay và kích thước vừa tay áo.",
            ],
          },
          {
            id: "gio-hang",
            title: "Khi cần kiểm tra giỏ hoặc đơn mua",
            paragraphs: [
              "Mở Giỏ hàng để kiểm tra mẫu, số lượng và tạm tính. Nếu giá hoặc tồn kho thay đổi, bước rà soát sẽ hiển thị thông tin mới. Bạn có thể kiểm tra lại trước khi tiếp tục.",
              "Với yêu cầu liên quan đến đơn đã được xác nhận, nên chuẩn bị mã đơn, tên sản phẩm và mô tả ngắn về vấn đề. Nếu có ảnh kiện hàng hoặc sản phẩm, hãy giữ lại để đối chiếu khi có kênh tiếp nhận.",
            ],
          },
          {
            id: "thong-tin-ho-tro",
            title: "Thông tin nên chuẩn bị",
            bullets: [
              "Mã SKU, tên mẫu hoặc đường dẫn trang sản phẩm.",
              "Mã đơn nếu yêu cầu liên quan đến một đơn đã xác nhận.",
              "Một câu mô tả vấn đề và ảnh minh họa nếu cần.",
              "Giữ riêng mật khẩu, mã xác thực và thông tin thanh toán.",
            ],
          },
        ],
        links: [
          { to: "/shop", label: "Tra cứu sản phẩm" },
          { to: "/cart", label: "Mở giỏ hàng" },
        ],
      },
      {
        slug: "triet-ly-kinh-doanh",
        title: "Triết lý kinh doanh",
        intro:
          "Một chiếc đồng hồ phù hợp bắt đầu từ nhu cầu đeo, ngân sách và thông tin đủ rõ để so sánh.",
        sections: [
          {
            id: "thong-tin",
            title: "Đặt thông tin sản phẩm lên trước",
            paragraphs: [
              "Ảnh và tên sản phẩm giúp bạn nhận diện mẫu. Giá, tồn kho và thông số như bộ máy, đường kính vỏ, chất liệu dây hoặc kháng nước giúp bạn quyết định mẫu đó có hợp với nhu cầu hay không.",
              "Mỗi thông số trả lời một câu hỏi khác nhau. Đường kính giúp hình dung tỷ lệ trên cổ tay, loại dây ảnh hưởng đến cách đeo và vệ sinh, còn mức kháng nước cần được đọc cùng hướng dẫn của hãng.",
            ],
          },
          {
            id: "chuyen-deo",
            title: "Chọn theo cách bạn sẽ đeo",
            paragraphs: [
              "Với một mẫu đeo đi làm, bạn có thể ưu tiên mặt dễ đọc, độ dày vừa tay áo và màu dễ phối. Với nhu cầu dùng ngoài trời, hãy chú ý khả năng đọc trong điều kiện thực tế, loại dây và mức kháng nước đã được xác nhận.",
              "Xác định trước mức chi và hai hoặc ba tiêu chí quan trọng nhất. Sau đó lọc danh sách, mở một vài mẫu và so sánh cùng những tiêu chí đó. Cách này hữu ích hơn việc đọc hết mọi thông số trên từng mẫu.",
            ],
          },
          {
            id: "mua-sam",
            title: "Cho người mua thời gian rà soát",
            paragraphs: [
              "Giỏ hàng cho phép giữ lại những mẫu đang cân nhắc và chọn các món muốn mua. Mua ngay dành cho trường hợp bạn đã chọn được một mẫu và muốn rà soát riêng sản phẩm đó.",
              "Ở bước rà soát, hãy kiểm tra lại số lượng, giá hiện tại và thông tin nhận hàng. Nếu dữ liệu sản phẩm thay đổi, xem thông báo trên từng món trước khi tiếp tục.",
            ],
          },
        ],
        links: [{ to: "/shop", label: "Xem danh mục đồng hồ" }],
      },
      {
        slug: "gioi-thieu",
        title: "Giới thiệu về PHP Đồng Hồ",
        intro:
          "PHP Đồng Hồ tập trung vào việc tìm, so sánh và rà soát các mẫu đồng hồ trong một luồng mua sắm dễ theo dõi.",
        sections: [
          {
            id: "danh-muc",
            title: "Tìm đúng mẫu trong cửa hàng",
            paragraphs: [
              "Nếu đã biết mẫu muốn xem, bạn có thể dùng tên hoặc mã SKU để tìm. Nếu mới bắt đầu, hãy lọc theo danh mục, thương hiệu, giới tính hoặc khoảng giá, rồi sắp xếp theo giá để thu hẹp lựa chọn.",
              "Khi tìm được mẫu quan tâm, mở trang chi tiết để xem ảnh, bộ máy, vật liệu, đường kính vỏ và mức kháng nước nếu có. Hãy dùng đúng mã SKU khi so sánh các mẫu có tên tương tự.",
            ],
          },
          {
            id: "cach-mua",
            title: "Hai cách bắt đầu mua",
            paragraphs: [
              "Dùng Thêm vào giỏ để giữ sản phẩm đang cân nhắc hoặc để mua nhiều mẫu cùng lúc. Trong giỏ, bạn có thể sửa số lượng, xóa từng món và chọn những món muốn đưa sang bước rà soát.",
              "Dùng Mua ngay nếu muốn xem riêng một sản phẩm với số lượng đã chọn. Bước rà soát sẽ kiểm tra lại giá và tồn kho. Form nhận hàng có thể nhập và kiểm tra trên trang, còn chức năng tạo đơn đang chờ kết nối máy chủ.",
            ],
          },
          {
            id: "doc-them",
            title: "Nơi tra cứu trước khi quyết định",
            paragraphs: [
              "Nhóm Chính sách chung giải thích những thông tin cần kiểm tra về vận chuyển, đổi trả, bảo hành và dữ liệu trên website. Các điều khoản thương mại chưa được công bố sẽ được ghi rõ tại từng trang.",
              "Nhóm Tiện ích tập hợp cách đọc thông số, chọn kích thước và sử dụng đồng hồ. Với thao tác chỉnh giờ, lịch hoặc vệ sinh, hãy xem tài liệu của đúng mẫu hoặc bộ máy.",
            ],
          },
        ],
        links: [
          { to: "/shop", label: "Khám phá cửa hàng" },
          {
            to: storeInformationPath("tin-tuc-kien-thuc"),
            label: "Đọc kiến thức đồng hồ",
          },
        ],
      },
    ],
  },
  {
    title: "Chính sách chung",
    pages: [
      {
        slug: "doi-tra",
        title: "Chính sách đổi trả",
        intro:
          "Hướng dẫn kiểm tra sản phẩm khi nhận và chuẩn bị thông tin nếu cần đề nghị đổi hoặc trả.",
        notice:
          "Thời hạn, điều kiện chấp nhận và chi phí đổi trả của PHP Đồng Hồ đang chờ công bố.",
        sections: [
          {
            id: "kiem-tra",
            title: "Kiểm tra sản phẩm khi nhận",
            paragraphs: [
              "Đối chiếu mã mẫu, màu, loại dây và số lượng với thông tin đơn của bạn. Kiểm tra mặt kính, vỏ, núm chỉnh và các phụ kiện kèm theo trước khi tháo tem hoặc thay đổi dây.",
              "Nếu kiện bị móp hoặc đồng hồ có dấu hiệu bất thường, hãy chụp ảnh tình trạng kiện, nhãn vận chuyển và phần sản phẩm cần đối chiếu. Ghi lại thời điểm nhận để có thể mô tả sự việc chính xác.",
            ],
          },
          {
            id: "doi-tra-hay-bao-hanh",
            title: "Xác định nội dung cần hỗ trợ",
            paragraphs: [
              "Sai mẫu, thiếu phụ kiện hoặc hư hại khi nhận là các tình huống nên mô tả trong yêu cầu kiểm tra giao nhận. Nếu đồng hồ đã sử dụng và gặp vấn đề về hoạt động, xem thêm mục bảo hành để chuẩn bị thông tin phù hợp.",
              "Giữ hộp, giấy tờ, phụ kiện và phần mắt dây đã tháo nếu có. Với đồng hồ có dấu hiệu vào nước hoặc va đập, hãy ghi lại hoàn cảnh phát sinh và tránh tự tháo vỏ trước khi được hướng dẫn.",
            ],
          },
          {
            id: "xac-nhan",
            title: "Các điểm cần xác nhận trước khi gửi hàng",
            bullets: [
              "Điều kiện áp dụng cho mẫu và tình trạng sản phẩm của bạn.",
              "Giấy tờ hoặc ảnh cần đối chiếu cùng yêu cầu.",
              "Địa chỉ tiếp nhận, bên chịu phí vận chuyển và cách theo dõi kiện gửi.",
              "Cách xử lý sau khi kiểm tra, gồm đổi sản phẩm hoặc hoàn tiền nếu thuộc trường hợp áp dụng.",
            ],
          },
        ],
        links: [
          {
            to: storeInformationPath("bao-hanh"),
            label: "Xem hướng dẫn bảo hành",
          },
          { to: storeInformationPath("lien-he"), label: "Thông tin liên hệ" },
        ],
      },
      {
        slug: "bao-hanh",
        title: "Chính sách bảo hành",
        intro:
          "Tìm cách xác định thông tin bảo hành theo từng mẫu đồng hồ và chuẩn bị khi cần kiểm tra kỹ thuật.",
        notice:
          "Thời hạn, phạm vi và địa chỉ tiếp nhận bảo hành của shop đang chờ công bố.",
        sections: [
          {
            id: "tra-thong-tin",
            title: "Thông tin cần kiểm tra theo từng mẫu",
            paragraphs: [
              "Dùng mã mẫu hoặc mã SKU để đối chiếu đồng hồ, tài liệu đi kèm và thông tin người bán cung cấp. Nếu sản phẩm có giấy bảo hành hoặc mã điện tử, hãy giữ lại để tra thời gian và nơi tiếp nhận.",
              "Trước khi mua, nên xác nhận ai tiếp nhận yêu cầu bảo hành, thời hạn tính từ thời điểm nào và những bộ phận nào nằm trong phạm vi áp dụng. Việc thay pin, vệ sinh dây và kiểm tra gioăng có thể thuộc nhóm dịch vụ khác.",
            ],
          },
          {
            id: "mo-ta",
            title: "Mô tả tình trạng đồng hồ",
            paragraphs: [
              "Ghi rõ đồng hồ chạy chậm, dừng, đọng hơi hay gặp lỗi ở núm chỉnh. Nêu thời điểm xuất hiện, tần suất và điều kiện sử dụng trước đó. Một đoạn video ngắn có thể hữu ích với lỗi xuất hiện không liên tục.",
              "Khi thấy hơi nước dưới mặt kính hoặc đồng hồ vừa chịu va đập, nên ngừng thao tác với núm chỉnh và chuẩn bị thông tin để bộ phận kỹ thuật kiểm tra. Giữ lại giấy tờ mua hàng, mã mẫu và ảnh tình trạng hiện tại.",
            ],
          },
          {
            id: "gui-kiem-tra",
            title: "Trước khi gửi tới nơi tiếp nhận",
            bullets: [
              "Kiểm tra địa chỉ nhận, thời gian làm việc và việc có cần đặt lịch hay không.",
              "Hỏi giấy tờ cần gửi kèm, cách đóng gói và cách nhận lại sản phẩm.",
              "Xác nhận quy trình báo chi phí nếu kiểm tra cho thấy cần dịch vụ ngoài phạm vi bảo hành.",
            ],
          },
        ],
        links: [
          {
            to: storeInformationPath("huong-dan-su-dung"),
            label: "Đọc hướng dẫn sử dụng",
          },
          { to: storeInformationPath("lien-he"), label: "Thông tin liên hệ" },
        ],
      },
      {
        slug: "van-chuyen",
        title: "Chính sách vận chuyển",
        intro:
          "Kiểm tra địa chỉ giao, thông tin người nhận và phí vận chuyển trước khi xác nhận mua đồng hồ.",
        notice:
          "Khu vực phục vụ, thời gian giao dự kiến và biểu phí chính thức đang chờ công bố.",
        sections: [
          {
            id: "dia-chi",
            title: "Điền thông tin nhận hàng",
            paragraphs: [
              "Ghi họ tên, số điện thoại, email và địa chỉ đủ chi tiết để nhận diện nơi giao. Nếu nhận ở chung cư hoặc văn phòng, thêm số căn, tầng, sảnh và tên tòa nhà khi cần.",
              "Ô ghi chú phù hợp với những chỉ dẫn ngắn như nhận tại lễ tân hoặc gọi trước khi giao. Kiểm tra lại số điện thoại để người giao có thể liên hệ trong khung giờ bạn nhận hàng.",
            ],
          },
          {
            id: "phi-va-cod",
            title: "Xem phí giao hàng và phương thức COD",
            paragraphs: [
              "Bước rà soát hiển thị riêng tiền hàng, phí giao hàng và tổng tiền. COD là thanh toán khi nhận hàng. Trên bản hiện tại, phí giao hàng ở tổng dự kiến đang hiển thị 0 ₫ và chức năng đặt hàng chưa mở.",
              "Khi có báo giá từ máy chủ, đối chiếu phí giao hàng và tổng tiền ở bước rà soát với thông tin xác nhận đơn. Kiểm tra lại các mục này nếu đổi địa chỉ hoặc số lượng.",
            ],
          },
          {
            id: "khi-nhan-hang",
            title: "Khi nhận kiện hàng",
            bullets: [
              "Kiểm tra tên người nhận và tình trạng bên ngoài của kiện.",
              "Đối chiếu số tiền COD với đơn đã được xác nhận trước khi thanh toán.",
              "Giữ nhãn vận chuyển và giấy tờ đi kèm nếu cần đối chiếu sai mẫu hoặc hư hại khi nhận.",
            ],
          },
        ],
        links: [
          { to: "/#purchase-info", label: "Xem thông tin mua hàng" },
          {
            to: storeInformationPath("doi-tra"),
            label: "Xem hướng dẫn đổi trả",
          },
        ],
      },
      {
        slug: "quyen-rieng-tu",
        title: "Chính sách quyền riêng tư",
        intro:
          "Trang này giải thích cách bản website hiện tại xử lý giỏ khách, phiên tài khoản và thông tin nhập ở bước rà soát.",
        notice:
          "Thông báo này mô tả bản website hiện tại. Chính sách áp dụng khi mở đặt hàng và giao hàng chính thức đang chờ công bố.",
        sections: [
          {
            id: "gio-khach",
            title: "Giỏ khách được lưu trên thiết bị",
            paragraphs: [
              "Trình duyệt lưu các món bạn thêm vào giỏ khách để có thể mở lại sau khi tải trang. Dữ liệu gồm mã sản phẩm, tên, số lượng và thông tin dùng để hiển thị giỏ. Giá được đối chiếu lại từ API khi rà soát đơn.",
              "Bạn có thể xóa từng món qua Giỏ hàng. Nếu muốn xóa toàn bộ dữ liệu của website trên máy đang dùng, có thể thực hiện trong phần cài đặt dữ liệu trang của trình duyệt. Thao tác này cũng có thể làm mất phiên đăng nhập trên máy đó.",
            ],
          },
          {
            id: "tai-khoan",
            title: "Phiên tài khoản",
            paragraphs: [
              "Khi máy chủ tài khoản được kết nối, website dùng cookie phiên để xác định tài khoản sau khi tải lại trang. Frontend dùng phiên này để tải giỏ thành viên. Nếu giỏ khách được gộp, yêu cầu chứa mã sản phẩm và số lượng cần gộp.",
              "Trên thiết bị dùng chung, hãy đăng xuất khi kết thúc và kiểm tra lại giỏ khách trước khi rời máy. Tránh gửi mật khẩu hoặc mã xác thực qua ghi chú mua hàng.",
            ],
          },
          {
            id: "nhan-hang",
            title: "Thông tin ở bước rà soát đơn",
            paragraphs: [
              "Form nhận hàng gồm họ tên, số điện thoại, email, địa chỉ và ghi chú tùy chọn. Bản hiện tại kiểm tra các trường này trong trang. Thông tin đã nhập được giữ khi kiểm tra lại giá và tồn kho trong cùng màn hình.",
              "Chức năng tạo đơn chưa kết nối, nên form hiện chưa gửi các chi tiết nhận hàng để tạo đơn. Hãy chỉ nhập thông tin cần thiết cho việc giao nhận khi luồng đặt hàng chính thức mở.",
            ],
          },
        ],
        links: [
          { to: "/cart", label: "Kiểm tra giỏ khách" },
          { to: storeInformationPath("lien-he"), label: "Thông tin liên hệ" },
        ],
      },
      {
        slug: "khach-hang-than-thiet",
        title: "Chính sách khách hàng thân thiết",
        intro:
          "Tra cứu tình trạng chương trình khách hàng thân thiết và các thông tin cần xem trước khi tham gia.",
        notice:
          "PHP Đồng Hồ chưa công bố chương trình tích điểm, xếp hạng hoặc đổi ưu đãi.",
        sections: [
          {
            id: "tai-khoan",
            title: "Tài khoản thành viên trên website",
            paragraphs: [
              "Tài khoản là nơi dùng để đăng nhập và mở giỏ thành viên khi dịch vụ tài khoản khả dụng. Việc đăng ký tạo thông tin đăng nhập cho website.",
              "Nếu bạn mua sắm khi chưa đăng nhập, giỏ khách được lưu trên trình duyệt. Khi dịch vụ gộp giỏ hoạt động, hãy kiểm tra lại số lượng sau khi đăng nhập, nhất là với mẫu gần hết hàng.",
            ],
          },
          {
            id: "chuong-trinh",
            title: "Thông tin cần có khi chương trình mở",
            paragraphs: [
              "Thông báo chính thức sẽ cần nêu đối tượng tham gia, giao dịch đủ điều kiện, cách ghi nhận quyền lợi và cách sử dụng. Nếu chương trình có hạng hoặc điểm, hãy kiểm tra thời hạn hiệu lực và quy tắc áp dụng khi đổi, trả hoặc hủy đơn.",
              "Với một ưu đãi cụ thể, nên đọc điều kiện trước khi tính vào ngân sách mua đồng hồ. Lưu ý các mục như thời gian áp dụng, nhóm sản phẩm liên quan và việc có thể dùng cùng ưu đãi khác hay không.",
            ],
          },
          {
            id: "quan-ly",
            title: "Cách theo dõi thông tin tài khoản",
            paragraphs: [
              "Dùng địa chỉ email bạn có thể truy cập để mở lại tài khoản khi cần. Nếu có thay đổi thông tin hoặc câu hỏi về quyền lợi, hãy chuẩn bị mã đơn và tên chương trình liên quan khi kênh hỗ trợ được công bố.",
            ],
          },
        ],
        links: [{ to: "/member", label: "Mở trang tài khoản" }],
      },
    ],
  },
  {
    title: "Tiện ích",
    pages: [
      {
        slug: "tin-tuc-kien-thuc",
        title: "Tin tức & Kiến thức",
        intro:
          "Bắt đầu với một bài đọc thực tế về cách chọn đồng hồ theo cổ tay, nhu cầu sử dụng và ngân sách.",
        sections: [
          {
            id: "kich-thuoc",
            title: "Đọc kích thước theo cổ tay của bạn",
            paragraphs: [
              "Đường kính vỏ giúp hình dung độ lớn của mặt. Nếu có chiếc đồng hồ đang đeo vừa, hãy dùng nó làm mốc khi so sánh. Độ dày và chiều dài giữa hai đầu càng dây cũng ảnh hưởng đến cảm giác đeo nếu nhà sản xuất công bố.",
              "Đừng chỉ nhìn ảnh cận cảnh để đoán độ lớn. Xem số đo cụ thể và đối chiếu với cách bạn thường đeo, chẳng hạn sát cổ tay hay có khoảng hở.",
            ],
          },
          {
            id: "bo-may",
            title: "So sánh bộ máy và loại dây",
            paragraphs: [
              "Quartz thường dùng nguồn điện, trong khi máy cơ dùng năng lượng từ dây cót. Khi xem đồng hồ cơ tự động hoặc lên cót tay, hãy kiểm tra hướng dẫn của bộ máy để biết cách dùng khi bạn thay đổi đồng hồ thường xuyên.",
              "Chọn dây theo môi trường sử dụng và cảm giác đeo. Nếu bạn ưu tiên thay dây sau này, hãy tra chiều rộng càng và cách gắn dây của đúng mẫu.",
            ],
          },
          {
            id: "khang-nuoc",
            title: "Hiểu mức kháng nước trước khi sử dụng",
            paragraphs: [
              "Khi chọn đồng hồ để đeo hằng ngày, hãy nghĩ tới tình huống bạn thường gặp, chẳng hạn đi mưa, rửa tay hoặc chơi thể thao. Ghi lại mức kháng nước ở mục Thông số đồng hồ và đối chiếu với điều kiện sử dụng ghi kèm mẫu bạn đang xem.",
              "Ví dụ, nếu đang so sánh một mẫu đeo văn phòng với một mẫu dùng ngoài trời, hãy lập bảng ngắn gồm loại dây, mức kháng nước và giá. Mẫu phù hợp là mẫu đáp ứng nhu cầu thường gặp nhất trong ngân sách của bạn.",
            ],
          },
          {
            id: "ngan-sach",
            title: "Chọn theo ngân sách trên trang Shop",
            bullets: [
              "Lọc khoảng giá để chỉ xem các mẫu trong ngân sách.",
              "Dùng sắp xếp theo giá để so sánh các lựa chọn tương đương.",
              "Mở chi tiết các mẫu phù hợp, đối chiếu loại máy, kích thước và giá đang hiển thị.",
            ],
          },
        ],
        links: [
          { to: "/shop", label: "So sánh các mẫu đồng hồ" },
          {
            to: storeInformationPath("huong-dan-su-dung"),
            label: "Đọc hướng dẫn sử dụng",
          },
        ],
      },
      {
        slug: "huong-dan-su-dung",
        title: "Hướng dẫn sử dụng đồng hồ",
        intro:
          "Cách tra tài liệu đúng mẫu, chuẩn bị trước khi chỉnh giờ và chăm sóc đồng hồ sau khi đeo.",
        sections: [
          {
            id: "tra-tai-lieu",
            title: "Ghi lại mã mẫu trước khi sử dụng",
            paragraphs: [
              "Sau khi mở hộp, đối chiếu tên và mã mẫu trên giấy tờ với mã SKU trong phần thông số của PHP Đồng Hồ. Nếu mẫu có kèm sách hướng dẫn, hãy để chung với hộp và giấy mua hàng để dễ tìm khi cần chỉnh giờ, chỉnh lịch hoặc thay dây.",
              "Với chiếc đồng hồ đầu tiên, hãy dành vài phút nhận diện núm chỉnh, nút bấm và khóa dây trước khi đeo. Nếu có nhiều đồng hồ, ghi tên và mã của từng chiếc ở mặt ngoài hộp để tìm đúng phụ kiện khi cần.",
            ],
          },
          {
            id: "chinh-gio-lich",
            title: "Trước khi chỉnh giờ và lịch",
            paragraphs: [
              "Đặt đồng hồ ở nơi khô ráo và xem hình minh họa trong tài liệu để xác định đúng núm chỉnh hoặc nút điều khiển. Nếu mẫu dùng núm vặn khóa, đọc hướng dẫn mở và khóa núm của hãng.",
              "Với chức năng lịch, tra mục chỉnh ngày trước khi thao tác vì trình tự và khung giờ cần lưu ý tùy theo bộ máy. Nếu núm hoặc nút có cảm giác kẹt, dừng lại để kiểm tra hướng dẫn.",
            ],
          },
          {
            id: "ve-sinh",
            title: "Vệ sinh và bảo quản hằng ngày",
            paragraphs: [
              "Sau khi đeo, dùng khăn mềm và khô để lau mồ hôi trên vỏ và dây. Tránh hóa chất mạnh và để đồng hồ ở nơi khô. Với dây da hay dây vật liệu đặc biệt, xem hướng dẫn riêng trước khi vệ sinh.",
              "Hạn chế thao tác với núm chỉnh khi đồng hồ đang ướt. Trước khi bơi hoặc tiếp xúc nhiều với nước, đối chiếu mức kháng nước và điều kiện dùng trong tài liệu của đúng mẫu.",
            ],
          },
          {
            id: "dau-hieu",
            title: "Khi đồng hồ cần được kiểm tra",
            bullets: [
              "Có hơi ẩm đọng dưới mặt kính hoặc vết va đập rõ.",
              "Núm chỉnh khó xoay, không khớp ở vị trí thường dùng hoặc bị lỏng.",
              "Đồng hồ dừng lặp lại hoặc hoạt động bất thường dù đã thực hiện theo hướng dẫn của hãng.",
            ],
          },
        ],
        links: [
          {
            to: storeInformationPath("bao-hanh"),
            label: "Chuẩn bị thông tin kiểm tra và bảo hành",
          },
        ],
      },
    ],
  },
];
