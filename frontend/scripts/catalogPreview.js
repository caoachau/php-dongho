import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import {
  catalogGenders,
  catalogSorts,
  validatePriceRange,
} from "../src/utils/catalogFilters.js";
import { filterProducts } from "../src/utils/filterProducts.js";

const seederDirectory = "backend/database/seeders";
const sampleRow =
  /^\s*'([\w-]+)'\s*=>\s*\['([^']+)',\s*'([^']+)',\s*'([\w-]+)',\s*'([^']+)',\s*'([^']+)',\s*([\d_]+),\s*([\d_]+),\s*(\d+),\s*(\d+),\s*'([^']+)'\],/gm;
const categoryRow = /^\s*'([\w-]+)'\s*=>\s*'([^']+)',\s*$/gm;
const jsonHeaders = { "Content-Type": "application/json; charset=utf-8" };

function getPreviewProduct(productsBySlug, encodedSlug) {
  try {
    return productsBySlug.get(decodeURIComponent(encodedSlug));
  } catch {
    return undefined;
  }
}

function paginateProducts(products, params, categoryIds, brandIds) {
  const gender = params.get("gender");
  const priceRange = validatePriceRange(
    params.get("min_price"),
    params.get("max_price"),
  );
  if (
    !priceRange.valid ||
    (gender && !catalogGenders.some(({ value }) => value === gender))
  ) {
    return {
      status: 422,
      body: JSON.stringify({
        message:
          priceRange.minError ??
          priceRange.maxError ??
          "Giới tính không hợp lệ.",
      }),
    };
  }

  const page = Math.max(1, Number.parseInt(params.get("page"), 10) || 1);
  const perPage = Math.max(
    1,
    Number.parseInt(params.get("per_page"), 10) || 12,
  );
  const categorySlug = params.get("category");
  const categoryId = params.get("category_id") ?? categoryIds.get(categorySlug);
  const brandSlug = params.get("brand");
  const brandId = params.get("brand_id") ?? brandIds.get(brandSlug);
  const order = catalogSorts.find(
    ({ field, direction }) =>
      field === params.get("sort") && direction === params.get("direction"),
  )?.value;
  const matches = filterProducts(products, {
    query: params.get("q") ?? "",
    categorySlug,
    categoryId,
    brandSlug,
    brandId,
    minPrice: priceRange.minPrice,
    maxPrice: priceRange.maxPrice,
    gender,
    order,
  });

  return {
    status: 200,
    body: JSON.stringify({
      data: matches.slice((page - 1) * perPage, page * perPage),
      meta: {
        current_page: page,
        last_page: Math.max(1, Math.ceil(matches.length / perPage)),
        per_page: perPage,
        total: matches.length,
      },
    }),
  };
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
      const brandSeeder = readSeedFile("BrandSeeder.php").toString();
      const brandList =
        brandSeeder.match(/foreach\s*\(\s*\[([^\]]*)\]\s+as\s+\$name\b/)?.[1] ??
        "";
      const brands = Array.from(
        brandList.matchAll(/'([^']+)'/g),
        (row, index) => {
          const [, name] = row;
          return {
            id: index + 1,
            name,
            slug: name.toLowerCase().replace(/\s+/g, "-"),
          };
        },
      );
      const brandIds = new Map(brands.map(({ slug, id }) => [slug, id]));
      const brandIdsByName = new Map(brands.map(({ name, id }) => [name, id]));
      const seeder = readSeedFile("ProductSeeder.php").toString();
      const [, digitalCaseMaterial, standardCaseMaterial] =
        seeder.match(
          /'case_material'\s*=>\s*\$movement\s*===\s*'digital'\s*\?\s*'([^']+)'\s*:\s*'([^']+)'/,
        ) ?? [];
      const [, inactiveProductKey] =
        seeder.match(
          /'status'\s*=>\s*\$key\s*===\s*'([^']+)'\s*\?\s*'inactive'\s*:\s*'active'/,
        ) ?? [];
      const seedTime =
        Number(
          runGit("show", "-s", "--format=%ct", revision).toString().trim(),
        ) * 1000;
      const images = new Map();
      const products = Array.from(
        seeder.matchAll(sampleRow),
        (match, index) => {
          const [
            ,
            key,
            brand,
            line,
            categorySlug,
            gender,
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
          const brandId = brandIdsByName.get(brand);
          if (brandId === undefined) {
            throw new Error(
              `Không tìm thấy thương hiệu ${brand} trong BrandSeeder.php.`,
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
            slug: `demo-${key}`,
            name: `${brand} ${line} (mẫu)`,
            sku: `DEMO-${key.toUpperCase()}`,
            category_id: categoryId,
            brand_id: brandId,
            brand,
            gender,
            movement,
            case_material:
              movement === "digital"
                ? digitalCaseMaterial
                : standardCaseMaterial,
            case_size: Number(caseSize),
            water_resistance: Number(waterResistance),
            strap_material: strapMaterial,
            price: Number(price.replaceAll("_", "")).toFixed(2),
            stock: Number(stock.replaceAll("_", "")),
            status: key === inactiveProductKey ? "inactive" : "active",
            created_at: new Date(seedTime + index).toISOString(),
            images: [
              { image_path: imagePath, is_primary: true, sort_order: 0 },
            ],
          };
        },
      );

      if (products.length === 0 || products.length !== images.size) {
        throw new Error("Không đọc được danh mục mẫu từ ProductSeeder.php.");
      }

      const productsBySlug = new Map(
        products.map((product) => [product.slug, product]),
      );
      const payloads = new Map([
        ["/api/products", JSON.stringify({ data: products })],
        ["/api/categories", JSON.stringify({ data: categories })],
        ["/api/brands", JSON.stringify({ data: brands })],
      ]);
      server.middlewares.use((req, res, next) => {
        if (req.method !== "GET") return next();
        const { pathname: path, searchParams } = new URL(
          req.url ?? "/",
          "http://localhost",
        );
        const detailPath = path.match(/^\/api\/products\/([^/]+)$/);
        if (detailPath) {
          const product = getPreviewProduct(productsBySlug, detailPath[1]);
          res.writeHead(product ? 200 : 404, jsonHeaders);
          return res.end(
            JSON.stringify(
              product
                ? { data: product }
                : { message: "Không tìm thấy sản phẩm." },
            ),
          );
        }

        const productPage =
          path === "/api/products" &&
          [
            "page",
            "q",
            "category",
            "category_id",
            "brand",
            "brand_id",
            "min_price",
            "max_price",
            "gender",
            "sort",
          ].some((key) => searchParams.has(key))
            ? paginateProducts(products, searchParams, categoryIds, brandIds)
            : undefined;
        const payload = productPage?.body ?? payloads.get(path);
        if (payload) {
          res.writeHead(productPage?.status ?? 200, jsonHeaders);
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
