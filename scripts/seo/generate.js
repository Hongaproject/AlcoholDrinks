// 카카오톡·네이버처럼 화면 코드를 실행하지 않는 곳을 위해
// 페이지마다 제목·소개·미리보기 이미지가 담긴 HTML과 sitemap.xml을 만듦
const fs = require("fs");
const path = require("path");
const pages = require("../../src/seo/pages.json");
const products = require("./products.json");

const SITE = "https://korea-alcohol-drinks.vercel.app";
const NAME = "대한민국 모든 주류";
const buildDir = path.resolve(process.env.BUILD_PATH || "build");
const CATEGORY_NAME = {
    soju: "소주",
    beer: "맥주",
    makgeolli: "막걸리",
    liquor: "증류주",
    new: "신제품",
};

const escapeHtml = (text) =>
    String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

// 스크립트 태그가 중간에 닫히지 않도록 < 를 바꿈
const jsonLd = (data) =>
    `<script type="application/ld+json">${JSON.stringify({
        "@context": "https://schema.org",
        ...data,
    }).replace(/</g, "\\u003c")}</script>`;

const breadcrumb = (items) =>
    jsonLd({
        "@type": "BreadcrumbList",
        itemListElement: items.map(([name, url], index) => ({
            "@type": "ListItem",
            position: index + 1,
            name,
            item: SITE + url,
        })),
    });

const headTags = (url, page) => {
    const title = escapeHtml(page.title);
    const description = escapeHtml(page.description);
    const canonical = escapeHtml(SITE + (page.canonical || url));
    const image = `${SITE}/img/share/${page.image}.png`;
    return [
        `<title>${title}</title>`,
        `<meta name="description" content="${description}" />`,
        `<meta name="robots" content="${page.noindex ? "noindex" : "index, follow"}" />`,
        `<link rel="canonical" href="${canonical}" />`,
        `<meta property="og:type" content="website" />`,
        `<meta property="og:site_name" content="${NAME}" />`,
        `<meta property="og:locale" content="ko_KR" />`,
        `<meta property="og:title" content="${title}" />`,
        `<meta property="og:description" content="${description}" />`,
        `<meta property="og:url" content="${canonical}" />`,
        `<meta property="og:image" content="${image}" />`,
        `<meta property="og:image:width" content="1200" />`,
        `<meta property="og:image:height" content="630" />`,
        `<meta property="og:image:alt" content="${NAME} 소개 이미지" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        page.structured,
    ]
        .filter(Boolean)
        .join("");
};

async function generate() {
    const { productSeo } = await import("../../src/seo/product.js");
    const template = fs.readFileSync(path.join(buildDir, "index.html"), "utf8");
    const marker = /<title>.*?<\/title>/s;
    if (!marker.test(template)) {
        throw new Error("index.html에 title 태그가 없습니다.");
    }

    const all = {};
    for (const [url, page] of Object.entries(pages)) {
        const name = page.title.split(" | ")[0];
        all[url] = {
            ...page,
            structured:
                url === "/"
                    ? jsonLd({
                          "@type": "WebSite",
                          name: NAME,
                          url: `${SITE}/`,
                          inLanguage: "ko",
                      })
                    : breadcrumb([
                          [NAME, "/"],
                          [name, page.canonical || url],
                      ]),
        };
    }
    for (const item of products) {
        const url = `/brand/detail/${item.category}/${item.id}`;
        // 신제품에 있는 술이 원래 종류에도 있으면 그쪽을 대표 주소로 사용
        const original =
            item.category === "new" &&
            products.find(
                ({ category, name }) =>
                    category !== "new" && name === item.name,
            );
        all[url] = {
            ...productSeo(item),
            image: item.category === "new" ? "home" : item.category,
            canonical:
                original && `/brand/detail/${original.category}/${original.id}`,
            structured: breadcrumb([
                [NAME, "/"],
                [CATEGORY_NAME[item.category], `/brand/${item.category}`],
                [item.name, url],
            ]),
        };
    }

    for (const [url, page] of Object.entries(all)) {
        const heading = escapeHtml(page.title.split(" | ")[0]);
        const html = template
            .replace(marker, () => headTags(url, page))
            .replace(
                /<noscript>.*?<\/noscript>/s,
                () =>
                    `<noscript><h1>${heading}</h1><p>${escapeHtml(page.description)}</p><p>이 사이트는 자바스크립트를 켜야 볼 수 있습니다.</p></noscript>`,
            );
        const dir = path.join(buildDir, url);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, "index.html"), html);
    }

    // 검색에 나올 대표 주소만 사이트맵에 넣음
    const urls = Object.entries(all)
        .filter(
            ([url, page]) =>
                !page.noindex && (!page.canonical || page.canonical === url),
        )
        .map(([url]) => `<url><loc>${escapeHtml(SITE + url)}</loc></url>`);
    fs.writeFileSync(
        path.join(buildDir, "sitemap.xml"),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
    );
    console.log(
        `검색용 페이지 ${Object.keys(all).length}개, 사이트맵 주소 ${urls.length}개 생성`,
    );
}

generate().catch((error) => {
    console.error("검색용 페이지 생성 실패:", error.message);
    process.exit(1);
});
