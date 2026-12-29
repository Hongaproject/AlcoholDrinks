// 상품 JSON에서 검색·미리보기에 쓸 내용만 뽑아 products.json으로 저장
const fs = require("fs");
const path = require("path");

const CATEGORIES = ["soju", "beer", "makgeolli", "liquor", "new"];

const dataDir = path.join(__dirname, "../../public/db");

async function updateProducts() {
    // 배포 서버에는 원본 JSON이 없으므로 저장해 둔 products.json을 그대로 사용
    if (!fs.existsSync(dataDir)) return;

    const { firstSentence } = await import("../../src/seo/product.js");
    const read = (category) =>
        JSON.parse(
            fs.readFileSync(
                path.join(dataDir, `brand${category}.json`),
                "utf8",
            ),
        )[category];

    const products = CATEGORIES.flatMap((category) =>
        read(category).map((item) => ({
            category,
            id: item.id,
            name: item.name,
            company: item.company,
            alcohol: item.alcohol,
            netw: item.netw || "",
            intro: firstSentence(item.discription),
        })),
    );
    fs.writeFileSync(
        path.join(__dirname, "products.json"),
        `${JSON.stringify(products, null, 1)}\n`,
    );
    console.log(`검색용 상품 정보 ${products.length}개 저장`);
}

module.exports = updateProducts;
if (require.main === module) updateProducts();
