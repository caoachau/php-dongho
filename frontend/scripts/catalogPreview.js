import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

const seederDirectory = "backend/database/seeders";
const sampleRow =
  /^\s*'([\w-]+)'\s*=>\s*\['([^']+)',\s*'([^']+)',\s*'[^']+',\s*'[^']+',\s*'[^']+',\s*([\d_]+),\s*([\d_]+),/gm;

export function catalogPreview(gitDirectory = ".") {
  const runGit = (...args) =>
    execFileSync("git", ["-C", resolve(gitDirectory), ...args]);

  return {
    name: "catalog-preview",
    apply: "serve",
    configureServer(server) {
      let revision;
      try {
        revision = runGit("rev-parse", "--verify", "origin/database")
          .toString()
          .trim();
      } catch (cause) {
        throw new Error(
          "Cần ref origin/database hoặc CATALOG_GIT_DIR trỏ tới bản clone có nhánh này.",
          { cause },
        );
      }

      const readSeedFile = (file) =>
        runGit("show", `${revision}:${seederDirectory}/${file}`);
      const seeder = readSeedFile("ProductSeeder.php").toString();
      const images = new Map();
      const products = Array.from(seeder.matchAll(sampleRow), (match) => {
        const [, key, brand, line, price, stock] = match;
        const file = `${key}.webp`;
        const imagePath = `products/demo/${file}`;
        images.set(
          `/storage/${imagePath}`,
          readSeedFile(`assets/watches/${file}`),
        );

        return {
          id: `demo-${key}`,
          name: `${brand} ${line} (mẫu)`,
          price: Number(price.replaceAll("_", "")).toFixed(2),
          stock: Number(stock.replaceAll("_", "")),
          images: [{ image_path: imagePath, is_primary: true, sort_order: 0 }],
        };
      });

      if (products.length === 0 || products.length !== images.size) {
        throw new Error("Không đọc được danh mục mẫu từ ProductSeeder.php.");
      }

      const payload = JSON.stringify({ data: products });
      server.middlewares.use((req, res, next) => {
        const path = req.url?.split("?")[0];
        if (req.method !== "GET") return next();

        if (path === "/api/products") {
          res.writeHead(200, {
            "Content-Type": "application/json; charset=utf-8",
          });
          return res.end(payload);
        }

        const image = images.get(path);
        if (image) {
          res.writeHead(200, { "Content-Type": "image/webp" });
          return res.end(image);
        }

        next();
      });
    },
  };
}
