// 상품 페이지의 제목과 소개. 화면과 배포용 HTML(scripts/seo)이 함께 사용
const LABEL = {
    soju: "소주",
    beer: "맥주",
    makgeolli: "막걸리",
    liquor: "증류주",
    new: "신제품",
};

export function productSeo({ category, name, company, alcohol, netw, intro }) {
    const facts = [`도수 ${alcohol}`, netw && `용량 ${netw}`]
        .filter(Boolean)
        .join(", ");
    return {
        title: `${name} 도수와 정보 | 대한민국 모든 주류`,
        description: [`${company} ${LABEL[category]}. ${facts}.`, intro]
            .filter(Boolean)
            .join(" "),
    };
}

// 상품 설명의 첫 문장만 짧게 사용
export function firstSentence(text = "", max = 90) {
    const line = text.replace(/\s+/g, " ").trim();
    const end = line.search(/[다요][.!]( |$)/);
    const sentence = end > 0 ? line.slice(0, end + 2) : line;
    return sentence.length > max ? `${sentence.slice(0, max)}…` : sentence;
}
