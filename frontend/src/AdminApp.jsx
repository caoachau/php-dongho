import { useCallback, useEffect, useState } from "react";
import "./admin.css";

const csrf = () =>
  decodeURIComponent(
    document.cookie
      .split("; ")
      .find((item) => item.startsWith("XSRF-TOKEN="))
      ?.split("=")
      .slice(1)
      .join("=") || "",
  );
async function request(path, options = {}) {
  const response = await fetch(path, {
    credentials: "include",
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body
        ? { "Content-Type": "application/json", "X-XSRF-TOKEN": csrf() }
        : {}),
      ...options.headers,
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.message || "Không thể kết nối máy chủ.");
    error.status = response.status;
    error.errors = body.errors || {};
    throw error;
  }
  return body;
}
async function startSession() {
  await request("/sanctum/csrf-cookie");
}

export default function AdminApp() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [login, setLogin] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState([]);
  const [loadingRows, setLoadingRows] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", slug: "", status: "active" });
  const [errors, setErrors] = useState({});
  const [pending, setPending] = useState(null);
  const categoriesPage = location.pathname === "/admin/categories";
  const refresh = useCallback(async () => {
    setLoadingRows(true);
    try {
      setRows((await request("/api/admin/categories")).data);
      setNotice("");
    } catch (error) {
      if (error.status === 401) setUser(null);
      setNotice(
        error.status === 403 ? "Bạn không có quyền quản trị." : error.message,
      );
    } finally {
      setLoadingRows(false);
    }
  }, []);
  useEffect(() => {
    let mounted = true;
    request("/api/me")
      .then(({ data }) => {
        if (mounted) setUser(data);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);
  useEffect(() => {
    if (user?.role === "admin" && categoriesPage) refresh();
  }, [user, categoriesPage, refresh]);
  async function signIn(event) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      await startSession();
      await request("/api/login", {
        method: "POST",
        body: JSON.stringify(login),
      });
      const { data } = await request("/api/me");
      setUser(data);
      setLogin({ email: "", password: "" });
    } catch (error) {
      setNotice(error.errors?.email?.[0] || error.message);
    } finally {
      setBusy(false);
    }
  }
  async function signOut() {
    setBusy(true);
    try {
      await request("/api/logout", { method: "POST", body: "{}" });
      setUser(null);
      setNotice("");
    } catch (error) {
      if ([401, 419].includes(error.status)) setUser(null);
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }
  function openForm(row) {
    setEditing(row || {});
    setForm(
      row
        ? { name: row.name, slug: row.slug, status: row.status }
        : { name: "", slug: "", status: "active" },
    );
    setErrors({});
    setNotice("");
  }
  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const id = editing.id;
      await request(
        id ? `/api/admin/categories/${id}` : "/api/admin/categories",
        { method: id ? "PATCH" : "POST", body: JSON.stringify(form) },
      );
      setEditing(null);
      await refresh();
      setNotice(id ? "Đã cập nhật danh mục." : "Đã thêm danh mục.");
    } catch (error) {
      setErrors(error.errors);
      setNotice(
        error.status === 401 ? "Phiên đăng nhập đã hết hạn." : error.message,
      );
      if (error.status === 401) setUser(null);
    } finally {
      setBusy(false);
    }
  }
  async function changeStatus() {
    setBusy(true);
    try {
      await request(`/api/admin/categories/${pending.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: pending.status === "active" ? "inactive" : "active",
        }),
      });
      setPending(null);
      await refresh();
      setNotice("Đã cập nhật trạng thái.");
    } catch (error) {
      setNotice(error.message);
      if (error.status === 401) setUser(null);
    } finally {
      setBusy(false);
    }
  }
  const visible = rows.filter(
    (row) =>
      (filter === "all" || row.status === filter) &&
      `${row.name} ${row.slug}`
        .toLocaleLowerCase()
        .includes(search.toLocaleLowerCase().trim()),
  );
  if (loading)
    return <div className="admin-gate">Đang kiểm tra phiên đăng nhập…</div>;
  if (!user)
    return (
      <div className="admin-auth">
        <form onSubmit={signIn}>
          <span className="admin-eyebrow">WATCH STORE / ADMIN</span>
          <h1>Đăng nhập quản trị</h1>
          <p>Sử dụng tài khoản của cửa hàng để tiếp tục.</p>
          {notice && (
            <div className="admin-alert" role="alert">
              {notice}
            </div>
          )}
          <label>
            Email
            <input
              type="email"
              required
              value={login.email}
              onChange={(e) => setLogin({ ...login, email: e.target.value })}
            />
          </label>
          <label>
            Mật khẩu
            <input
              type="password"
              required
              value={login.password}
              onChange={(e) => setLogin({ ...login, password: e.target.value })}
            />
          </label>
          <button disabled={busy}>
            {busy ? "Đang đăng nhập…" : "Đăng nhập"}
          </button>
          <a href="/">← Về cửa hàng</a>
        </form>
      </div>
    );
  if (user.role !== "admin")
    return (
      <div className="admin-auth">
        <div className="admin-denied">
          <span className="admin-eyebrow">TRUY CẬP BỊ TỪ CHỐI</span>
          <h1>Trang dành cho quản trị viên</h1>
          <p>Tài khoản {user.name} không có quyền truy cập khu vực này.</p>
          <button onClick={signOut} disabled={busy}>
            Đăng xuất
          </button>
          <a href="/">← Về cửa hàng</a>
        </div>
      </div>
    );
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/admin">
          <span className="admin-mark">W</span>
          <span>
            WATCH STORE<small>ADMIN WORKSPACE</small>
          </span>
        </a>
        <p className="admin-nav-label">QUẢN TRỊ</p>
        <nav>
          <a className={!categoriesPage ? "selected" : ""} href="/admin">
            <span>▦</span> Tổng quan
          </a>
          <a
            className={categoriesPage ? "selected" : ""}
            href="/admin/categories"
          >
            <span>▤</span> Danh mục
          </a>
        </nav>
        <div className="admin-sidebar-foot">
          KHU VỰC NỘI BỘ
          <br />
          <small>Quản lý cửa hàng</small>
        </div>
      </aside>
      <div className="admin-content">
        <header className="admin-header">
          <div>
            <span className="admin-breadcrumb">
              Quản trị <b>/</b> {categoriesPage ? "Danh mục" : "Tổng quan"}
            </span>
          </div>
          <div className="admin-account">
            <span className="admin-avatar">
              {user.name?.charAt(0).toUpperCase()}
            </span>
            <span>
              <strong>{user.name}</strong>
              <small>Quản trị viên</small>
            </span>
            <button onClick={signOut} disabled={busy}>
              Đăng xuất
            </button>
          </div>
        </header>
        <main className="admin-main">
          {notice && (
            <div className="admin-alert" role="status">
              {notice}
            </div>
          )}
          {categoriesPage ? (
            <>
              <div className="admin-title">
                <div>
                  <span className="admin-eyebrow">QUẢN LÝ CATALOG</span>
                  <h1>Danh mục</h1>
                  <p>Theo dõi và cập nhật các danh mục trong cửa hàng.</p>
                </div>
                <button onClick={() => openForm(null)}>＋ Thêm danh mục</button>
              </div>
              <section className="admin-card">
                <div className="admin-toolbar">
                  <div>
                    <h2>Danh sách danh mục</h2>
                    <p>{visible.length} danh mục hiển thị</p>
                  </div>
                  <div className="admin-filters">
                    <input
                      aria-label="Tìm danh mục"
                      placeholder="Tìm theo tên hoặc slug"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    <select
                      aria-label="Lọc trạng thái"
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                    >
                      <option value="all">Tất cả trạng thái</option>
                      <option value="active">Đang hoạt động</option>
                      <option value="inactive">Đã ẩn</option>
                    </select>
                  </div>
                </div>
                <div className="admin-table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>STT</th>
                        <th>ID</th>
                        <th>TÊN DANH MỤC</th>
                        <th>SLUG</th>
                        <th>TRẠNG THÁI</th>
                        <th>THAO TÁC</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visible.map((row, index) => (
                        <tr key={row.id}>
                          <td>{index + 1}</td>
                          <td>#{row.id}</td>
                          <td>
                            <strong>{row.name}</strong>
                          </td>
                          <td>{row.slug}</td>
                          <td>
                            <span className={`admin-badge ${row.status}`}>
                              {row.status === "active"
                                ? "Đang hoạt động"
                                : "Đã ẩn"}
                            </span>
                          </td>
                          <td>
                            <button
                              className="admin-link"
                              onClick={() => openForm(row)}
                            >
                              Chỉnh sửa
                            </button>
                            <button
                              className="admin-link"
                              onClick={() => setPending(row)}
                            >
                              {row.status === "active" ? "Ẩn" : "Kích hoạt"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {loadingRows ? (
                    <div className="admin-empty">Đang tải danh mục…</div>
                  ) : (
                    visible.length === 0 && (
                      <div className="admin-empty">
                        Không có danh mục phù hợp.
                      </div>
                    )
                  )}
                </div>
              </section>
            </>
          ) : (
            <>
              <div className="admin-title">
                <div>
                  <span className="admin-eyebrow">WATCH STORE</span>
                  <h1>Xin chào, {user.name}</h1>
                  <p>Chào mừng bạn trở lại không gian quản trị cửa hàng.</p>
                </div>
              </div>
              <section className="admin-welcome">
                <span className="admin-eyebrow">QUẢN LÝ CỬA HÀNG</span>
                <h2>Danh mục sản phẩm</h2>
                <p>
                  Sắp xếp danh mục, cập nhật thông tin và kiểm soát trạng thái
                  hiển thị.
                </p>
                <a href="/admin/categories">Mở danh mục →</a>
              </section>
            </>
          )}
        </main>
      </div>
      {editing && (
        <div className="admin-overlay" role="presentation">
          <form className="admin-dialog" onSubmit={save}>
            <span className="admin-eyebrow">DANH MỤC</span>
            <h2>{editing.id ? "Chỉnh sửa danh mục" : "Thêm danh mục"}</h2>
            {notice && (
              <div className="admin-alert" role="alert">
                {notice}
              </div>
            )}
            <label>
              Tên danh mục
              <input
                required
                maxLength="100"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              {errors.name && <small>{errors.name[0]}</small>}
            </label>
            <label>
              Slug
              <input
                required
                maxLength="150"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
              />
              {errors.slug && <small>{errors.slug[0]}</small>}
            </label>
            <label>
              Trạng thái
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="active">Đang hoạt động</option>
                <option value="inactive">Đã ẩn</option>
              </select>
              {errors.status && <small>{errors.status[0]}</small>}
            </label>
            <div className="admin-actions">
              <button
                type="button"
                className="secondary"
                onClick={() => setEditing(null)}
              >
                Hủy
              </button>
              <button disabled={busy}>
                {busy ? "Đang lưu…" : "Lưu danh mục"}
              </button>
            </div>
          </form>
        </div>
      )}
      {pending && (
        <div className="admin-overlay">
          <div className="admin-dialog" role="dialog" aria-modal="true">
            <h2>
              {pending.status === "active"
                ? "Ẩn danh mục?"
                : "Kích hoạt danh mục?"}
            </h2>
            <p>
              {pending.name}. Việc ẩn danh mục không xóa sản phẩm liên quan.
            </p>
            <div className="admin-actions">
              <button className="secondary" onClick={() => setPending(null)}>
                Hủy
              </button>
              <button onClick={changeStatus} disabled={busy}>
                Xác nhận
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
