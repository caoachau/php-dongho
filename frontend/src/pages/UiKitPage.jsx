import { useState } from "react";
import PageIntro from "../components/PageIntro.jsx";
import Button from "../components/ui/Button.jsx";
import Input from "../components/ui/Input.jsx";
import Select from "../components/ui/Select.jsx";

export default function UiKitPage() {
  const [state, setState] = useState("default");
  const loading = state === "loading";
  const failed = state === "error";
  const disabled = state === "disabled";

  return (
    <PageIntro
      title="Thử trạng thái UI kit"
      description="Chọn trạng thái để kiểm tra Button, Input và Select trên cùng một biểu mẫu."
    >
      <div className="mt-6 max-w-xs">
        <Select
          label="Trạng thái mẫu"
          value={state}
          onChange={(event) => setState(event.target.value)}
        >
          <option value="default">Mặc định</option>
          <option value="loading">Đang tải</option>
          <option value="error">Lỗi</option>
          <option value="disabled">Vô hiệu hóa</option>
        </Select>
      </div>

      <form
        key={state}
        onSubmit={(event) => event.preventDefault()}
        onReset={() => {
          if (failed) setState("default");
        }}
        className="mt-6 border-t border-ink/10 pt-6"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label="Tên đồng hồ"
            loading={loading}
            disabled={disabled}
            error={failed ? "Vui lòng nhập tên đồng hồ." : undefined}
          />
          <Select
            label="Thương hiệu"
            defaultValue=""
            loading={loading}
            disabled={disabled}
            error={failed ? "Vui lòng chọn thương hiệu." : undefined}
          >
            <option value="">Chọn thương hiệu</option>
            <option value="casio">Casio</option>
            <option value="seiko">Seiko</option>
          </Select>
        </div>

        <Button
          type="reset"
          className="mt-4"
          loading={loading}
          error={failed}
          disabled={disabled}
        >
          {failed ? "Thử lại" : "Đặt lại"}
        </Button>
      </form>
    </PageIntro>
  );
}
