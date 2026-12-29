// 상압식·감압식 비교. id는 증류주 도감의 상품 번호
export const METHODS = [
    {
        name: "상압식",
        summary: "평소 압력에서 그대로 끓입니다",
        temperature: "80~100도",
        aroma: "재료와 누룩의 향이 진합니다",
        taste: "묵직하고 개성이 강합니다",
        recommend: "위스키처럼 향이 진한 술을 좋아하는 분",
        tint: "#f6e3b0",
        examples: [
            {
                id: 1,
                name: "안동소주",
                image: "https://res.cloudinary.com/dxlgauxql/image/upload/v1751333677/andong_qgsfrq.webp",
                alcohol: "45%",
                text: "직접 만든 누룩으로 빚어 구수하고 힘 있는 전통의 맛",
            },
            {
                id: 30,
                name: "가무치 소주",
                image: "/img/liquor/gamuchi.webp",
                alcohol: "25, 43%",
                text: "향이 화려하고 끝맛은 쌀의 은은한 단맛",
            },
            {
                id: 24,
                name: "추사 40",
                image: "/img/liquor/chusa40.webp",
                alcohol: "40%",
                text: "사과로 빚어 오크통에 숙성해 사과와 바닐라 향이 풍부함",
            },
        ],
    },
    {
        name: "감압식",
        summary: "압력을 낮춰 살살 끓입니다",
        temperature: "40도 안팎",
        aroma: "은은하고 깨끗합니다",
        taste: "부드럽고 깔끔합니다",
        recommend: "증류주를 처음 마시는 분",
        tint: "#dde1f1",
        examples: [
            {
                id: 10,
                name: "화요",
                image: "https://res.cloudinary.com/dxlgauxql/image/upload/v1751333679/hwayo_hei0rt.webp",
                alcohol: "17, 25, 41%",
                text: "누룩 냄새 없이 깔끔해 입문용으로 좋은 술",
            },
            {
                id: 5,
                name: "문배술 헤리티지",
                image: "https://res.cloudinary.com/dxlgauxql/image/upload/v1751333680/munbae_odd0fh.webp",
                alcohol: "23, 25, 40%",
                text: "메조와 찰수수로 빚어 달콤한 향에 깔끔한 맛",
            },
            {
                id: 31,
                name: "명인 안동소주",
                image: "/img/liquor/myeongin_andong.webp",
                alcohol: "45%",
                text: "쌀로만 빚어 누룩 향이 적은 현대적인 안동소주",
            },
        ],
    },
];
