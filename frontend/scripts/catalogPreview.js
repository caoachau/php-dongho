import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { filterProducts } from "../src/utils/filterProducts.js";

const seederDirectory = "backend/database/seeders";
const sampleRow =
  /^\s*'([\w-]+)'\s*=>\s*\['([^']+)',\s*'([^']+)',\s*'([\w-]+)',\s*'[^']+',\s*'([^']+)',\s*([\d_]+),\s*([\d_]+),\s*(\d+),\s*(\d+),\s*'([^']+)'\],/gm;
const categoryRow = /^\s*'([\w-]+)'\s*=>\s*'([^']+)',\s*$/gm;

function paginateProducts(products, params, categoryIds) {
  const page = Math.max(1, Number.parseInt(params.get("page"), 10) || 1);
  const perPage = Math.max(
    1,
    Number.parseInt(params.get("per_page"), 10) || 12,
  );
  const categorySlug = params.get("category");
  const categoryId = params.get("category_id") ?? categoryIds.get(categorySlug);
  const order = { asc: "ascending", desc: "descending" }[
    params.get("direction")
  ];
  const matches = filterProducts(products, {
    query: params.get("q") ?? "",
    categorySlug,
    categoryId,
    order,
  });

  return JSON.stringify({
    data: matches.slice((page - 1) * perPage, page * perPage),
    meta: {
      current_page: page,
      last_page: Math.max(1, Math.ceil(matches.length / perPage)),
      per_page: perPage,
      total: matches.length,
    },
  });
}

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
      const categorySeeder = readSeedFile("CategorySeeder.php").toString();
      const categories = Array.from(
        categorySeeder.matchAll(categoryRow),
        (row, index) => {
          const [, slug, name] = row;
          return { id: index + 1, slug, name };
        },
      );
      const categoryIds = new Map(categories.map(({ slug, id }) => [slug, id]));
      const seeder = readSeedFile("ProductSeeder.php").toString();
      const images = new Map();
      const products = Array.from(seeder.matchAll(sampleRow), (match) => {
        const [
          ,
          key,
          brand,
          line,
          categorySlug,
          movement,
          price,
          stock,
          caseSize,
          waterResistance,
          strapMaterial,
        ] = match;
        const categoryId = categoryIds.get(categorySlug);
        if (categoryId === undefined) {
          throw new Error(
            `Không tìm thấy danh mục ${categorySlug} trong CategorySeeder.php.`,
          );
        }
        const file = `${key}.webp`;
        const imagePath = `products/demo/${file}`;
        images.set(
          `/storage/${imagePath}`,
          readSeedFile(`assets/watches/${file}`),
        );

        return {
          id: `demo-${key}`,
          name: `${brand} ${line} (mẫu)`,
          category_id: categoryId,
          brand,
          movement,
          case_size: Number(caseSize),
          water_resistance: Number(waterResistance),
          strap_material: strapMaterial,
          price: Number(price.replaceAll("_", "")).toFixed(2),
          stock: Number(stock.replaceAll("_", "")),
          images: [{ image_path: imagePath, is_primary: true, sort_order: 0 }],
        };
      });

      if (products.length === 0 || products.length !== images.size) {
        throw new Error("Không đọc được danh mục mẫu từ ProductSeeder.php.");
      }

      const payloads = new Map([
        ["/api/products", JSON.stringify({ data: products })],
        ["/api/categories", JSON.stringify({ data: categories })],
      ]);
      server.middlewares.use((req, res, next) => {
        if (req.method !== "GET") return next();
        const { pathname: path, searchParams } = new URL(
          req.url ?? "/",
          "http://localhost",
        );

        const payload =
          path === "/api/products" && searchParams.has("page")
            ? paginateProducts(products, searchParams, categoryIds)
            : payloads.get(path);
        if (payload) {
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
