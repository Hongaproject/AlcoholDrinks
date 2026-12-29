import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import styled from "styled-components";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { useUserContext } from "../auth/Context/UserContext";
import useDrinks, { CATEGORY_LABEL } from "../hooks/useDrinks";
import { color } from "../styles/theme";
import { AwardBadge, hasAward } from "./awards";
import { bottleImage, showFallbackImage } from "../utils/cloudinary";

const PAGE_SIZE = 12; // 한 번에 보여줄 제품 수

const BANDS = [
    { id: "all", label: "전체 도수", min: 0, max: Infinity },
    { id: "low", label: "10% 미만", min: 0, max: 10 },
    { id: "mid", label: "10~20%", min: 10, max: 20 },
    { id: "high", label: "20% 이상", min: 20, max: Infinity },
];

// "17, 25, 41%" 처럼 도수가 여러 개인 상품이 있어 숫자를 모두 꺼냄
const parseAlcohol = (alcohol) =>
    (String(alcohol ?? "").match(/\d+(\.\d+)?/g) || []).map(Number);

const Top = styled.section`
    color: ${color.white};
    background: ${color.navy};

    & > div {
        max-width: 1280px;
        margin: 0 auto;
        padding: 36px 24px 52px;
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        gap: 28px 64px;
    }

    @media (max-width: 768px) {
        & > div {
            padding: 20px 24px 32px;
        }
    }
`;

const Title = styled.h1`
    flex: 1 1 400px;
    font-size: clamp(32px, 4vw, 44px);
    font-weight: 700;
    line-height: 1.25;
    letter-spacing: -0.02em;
    word-break: keep-all;

    @media (max-width: 768px) {
        flex-basis: 100%;
    }
`;

const Search = styled.div`
    flex: 1 1 280px;

    label {
        display: block;
        margin-bottom: 10px;
        color: #d5d9ec;
        font-size: 15px;
    }
    input {
        width: 100%;
        height: 60px;
        box-sizing: border-box;
        padding: 0 20px;
        border: 0;
        border-radius: 8px;
        color: ${color.ink};
        background: ${color.white};
        font: inherit;
        font-size: 18px;
    }
`;

const Body = styled.main`
    max-width: 1280px;
    min-height: 600px;
    margin: 0 auto;
    padding: 36px 24px 88px;
    display: grid;
    grid-template-columns: 210px minmax(0, 1fr);
    gap: 40px;
    align-items: start;

    @media (max-width: 860px) {
        padding-top: 24px;
        grid-template-columns: minmax(0, 1fr);
        gap: 28px;
    }
`;

const Filters = styled.aside`
    display: flex;
    flex-direction: column;
    gap: 32px;

    h2 {
        margin-bottom: 12px;
        font-size: 17px;
        font-weight: 600;
    }

    @media (max-width: 860px) {
        gap: 20px;
    }
`;

const Options = styled.div`
    display: flex;
    flex-direction: column;
    gap: 4px;

    @media (max-width: 860px) {
        flex-direction: row;
        flex-wrap: wrap;
        gap: 8px;
    }
`;

const option = `
    min-height: 44px;
    box-sizing: border-box;
    padding: 0 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    border: 0;
    border-radius: 8px;
    font-family: inherit;
    font-size: 16px;
    text-align: left;
    text-decoration: none;
    cursor: pointer;

    span {
        font-size: 14px;
    }
`;

const optionColor = ({ $active }) => `
    color: ${$active ? color.white : color.ink};
    background: ${$active ? color.navy : "transparent"};

    &:hover {
        background: ${$active ? color.navy : "#e6e9f2"};
    }

    @media (max-width: 860px) {
        background: ${$active ? color.navy : color.white};
    }
`;

const KindLink = styled(Link)`
    ${option}
    ${optionColor}
`;

const BandButton = styled.button`
    ${option}
    ${optionColor}
`;

const Notice = styled.p`
    color: ${color.sub};
    font-size: 14px;
    line-height: 1.6;
    word-break: keep-all;
`;

const ListHead = styled.div`
    min-height: 44px;
    margin-bottom: 16px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;

    p {
        font-size: 18px;
        font-weight: 600;
    }
`;

const ListActions = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
`;

const OutlineButton = styled.button`
    min-height: 44px;
    padding: 0 16px;
    border: 1px solid ${({ $active }) => ($active ? color.navy : color.border)};
    border-radius: 8px;
    color: ${({ $active }) => ($active ? color.white : color.ink)};
    background: ${({ $active }) => ($active ? color.navy : color.white)};
    font-family: inherit;
    font-size: 15px;
    cursor: pointer;
`;

const Grid = styled.ul`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
    gap: 16px;

    @media (max-width: 520px) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
    }
`;

const Card = styled.li`
    position: relative;
    display: flex;
    border-radius: 8px;
    background: ${color.white};
`;

const CardLink = styled(Link)`
    flex: 1;
    min-width: 0;
    padding: 20px;
    display: flex;
    flex-direction: column;
    border-radius: 8px;
    color: ${color.ink};
    text-decoration: none;
    word-break: keep-all;

    img {
        width: 100%;
        height: 210px;
        margin-top: 24px;
        object-fit: contain;
    }
    h2 {
        margin-top: 20px;
        font-size: 18px;
        font-weight: 600;
        line-height: 1.35;
    }
    &:hover h2 {
        text-decoration: underline;
        text-underline-offset: 3px;
    }

    @media (max-width: 520px) {
        padding: 14px;
        img {
            height: 150px;
        }
        h2 {
            font-size: 16px;
        }
    }
`;

const Maker = styled.p`
    margin: 4px 0 14px;
    color: ${color.sub};
    font-size: 14px;
    line-height: 1.4;
`;

const Spec = styled.div`
    margin-top: auto;
    padding-top: 12px;
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 4px 8px;
    border-top: 1px solid ${color.line};
    color: ${color.sub};
    font-size: 14px;
    line-height: 1.4;

    strong {
        color: ${color.navy};
        font-size: 20px;
        font-weight: 700;
    }
`;

const Favorite = styled.button`
    position: absolute;
    top: 4px;
    right: 4px;
    min-width: 44px;
    height: 44px;
    padding: 0 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    border: 0;
    border-radius: 8px;
    color: ${({ $active }) => ($active ? color.danger : color.sub)};
    background: none;
    font-family: inherit;
    font-size: 14px;
    cursor: pointer;

    svg {
        font-size: 18px;
    }
    &:disabled {
        cursor: progress;
    }
`;

const Status = styled.div`
    padding: 56px 24px;
    border-radius: 8px;
    background: ${color.white};
    text-align: center;
    line-height: 1.5;

    p {
        margin-bottom: 16px;
        font-size: 18px;
    }
`;

const Skeleton = styled.li`
    height: 346px;
    border-radius: 8px;
    background: #eaedf4;
`;

const Toast = styled.div`
    position: fixed;
    left: 50%;
    bottom: 32px;
    z-index: 1000;
    padding: 14px 22px;
    transform: translateX(-50%);
    border-radius: 8px;
    color: ${color.white};
    background: ${color.ink};
    white-space: nowrap;
`;

export default function BrandList({ category }) {
    const {
        user,
        savedItems,
        favoriteCounts,
        loadFavoriteCounts,
        toggleFavorite,
    } = useUserContext();
    const { drinks, loading, error, retry } = useDrinks();
    const navigate = useNavigate();

    // 제조사 페이지에서 넘어온 검색어(?q=)가 있으면 바로 적용
    const [searchParams] = useSearchParams();
    const linkedQuery = (searchParams.get("q") || "").slice(0, 50);
    const [query, setQuery] = useState(linkedQuery);
    const [bandId, setBandId] = useState("all");
    const [sorted, setSorted] = useState(false);
    const [awardOnly, setAwardOnly] = useState(false); // 수상작만 보기
    const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
    const [pendingKey, setPendingKey] = useState(""); // 저장 처리 중인 상품
    const [toast, setToast] = useState("");
    const loader = useRef(null);

    useEffect(() => {
        if (linkedQuery) setQuery(linkedQuery);
    }, [linkedQuery]);

    useEffect(() => {
        loadFavoriteCounts();
    }, [loadFavoriteCounts]);

    // 신제품은 다른 카테고리와 겹치므로 전체에서는 제외
    const counts = useMemo(() => {
        const result = { all: 0 };
        drinks.forEach((item) => {
            result[item.category] = (result[item.category] || 0) + 1;
            if (item.category !== "new") result.all += 1;
        });
        return result;
    }, [drinks]);

    const filtered = useMemo(() => {
        const band = BANDS.find(({ id }) => id === bandId);
        const keyword = query.trim().toLowerCase();

        const result = drinks.filter((item) => {
            const inCategory =
                category === "all"
                    ? item.category !== "new"
                    : item.category === category;
            const inBand =
                bandId === "all" ||
                parseAlcohol(item.alcohol).some(
                    (value) => value >= band.min && value < band.max,
                );
            const inQuery = `${item.name} ${item.company}`
                .toLowerCase()
                .includes(keyword);
            const inAward = !awardOnly || hasAward(item);
            return inCategory && inBand && inQuery && inAward;
        });

        if (!sorted) return result;
        const lowest = (item) =>
            Math.min(...parseAlcohol(item.alcohol), Infinity);
        return result.sort((a, b) => lowest(a) - lowest(b));
    }, [drinks, category, bandId, query, sorted, awardOnly]);

    const products = filtered.slice(0, visibleCount);
    const hasMore = visibleCount < filtered.length;

    // 조건이 바뀌면 처음부터 다시 보여줌
    useEffect(() => {
        setVisibleCount(PAGE_SIZE);
    }, [category, bandId, query, sorted, awardOnly]);

    // 목록 끝이 가까워지면 제품을 추가로 보여줌
    useEffect(() => {
        const target = loader.current;
        if (!target || !hasMore) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setVisibleCount((prev) => prev + PAGE_SIZE);
                }
            },
            { rootMargin: "300px" },
        );
        observer.observe(target);
        return () => observer.disconnect();
    }, [hasMore, visibleCount]);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(""), 2000);
        return () => clearTimeout(timer);
    }, [toast]);

    const isSaved = (item) =>
        savedItems.some(
            (saved) => saved.id === item.id && saved.category === item.category,
        );

    const resetFilters = () => {
        setAwardOnly(false);
        setQuery("");
        setBandId("all");
    };

    const handleHeart = async (item) => {
        if (!user) {
            alert("로그인 후 이용하실 수 있습니다.");
            navigate("/login");
            return;
        }
        if (pendingKey) return; // 연속 클릭으로 숫자가 어긋나는 것 방지

        setPendingKey(`${item.category}-${item.id}`);
        const { ok, saved, needsVerification } = await toggleFavorite(item);
        setPendingKey("");

        if (needsVerification) {
            alert(
                "이메일 인증 후 좋아요를 누를 수 있습니다. 메일함에서 인증 링크를 확인해주세요.",
            );
        } else if (!ok) {
            setToast("처리하지 못했습니다. 다시 시도해주세요.");
        } else {
            setToast(
                saved ? "상품이 저장되었습니다." : "상품이 삭제되었습니다.",
            );
        }
    };

    return (
        <div style={{ background: color.bg, color: color.ink }}>
            <Top>
                <div>
                    <Title>
                        이름과 도수로
                        <br />
                        한국 술을 찾아보세요
                    </Title>
                    <Search>
                        <label htmlFor="drink-search">술 이름이나 제조사</label>
                        <input
                            id="drink-search"
                            type="search"
                            placeholder="예: 화요, 하이트진로"
                            maxLength={50}
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </Search>
                </div>
            </Top>

            <Body>
                <Filters aria-label="필터">
                    <div>
                        <h2>종류</h2>
                        <Options>
                            {Object.entries(CATEGORY_LABEL).map(
                                ([id, label]) => (
                                    <KindLink
                                        key={id}
                                        to={`/brand/${id}`}
                                        $active={id === category}
                                        aria-current={
                                            id === category ? "page" : undefined
                                        }
                                    >
                                        {label}
                                        <span>{counts[id] ?? ""}</span>
                                    </KindLink>
                                ),
                            )}
                        </Options>
                    </div>
                    <div>
                        <h2>도수</h2>
                        <Options>
                            {BANDS.map(({ id, label }) => (
                                <BandButton
                                    key={id}
                                    type="button"
                                    onClick={() => setBandId(id)}
                                    $active={id === bandId}
                                    aria-pressed={id === bandId}
                                >
                                    {label}
                                </BandButton>
                            ))}
                        </Options>
                    </div>
                    <Notice>
                        전통주를 제외한 주류는 관련 법령에 따라 인터넷
                        쇼핑몰에서 판매할 수 없습니다.
                    </Notice>
                </Filters>

                <section aria-label="상품 목록">
                    <ListHead>
                        <p role="status">
                            {loading
                                ? "불러오는 중입니다"
                                : `${CATEGORY_LABEL[category]} ${filtered.length}종`}
                        </p>
                        <ListActions>
                            <OutlineButton
                                type="button"
                                onClick={() => setAwardOnly((prev) => !prev)}
                                aria-pressed={awardOnly}
                                $active={awardOnly}
                            >
                                수상작만 보기
                            </OutlineButton>
                            <OutlineButton
                                type="button"
                                onClick={() => setSorted((prev) => !prev)}
                                aria-pressed={sorted}
                                $active={sorted}
                            >
                                도수 낮은 순
                            </OutlineButton>
                        </ListActions>
                    </ListHead>

                    {error && (
                        <Status role="alert">
                            <p>상품을 불러오지 못했습니다.</p>
                            <OutlineButton type="button" onClick={retry}>
                                다시 시도
                            </OutlineButton>
                        </Status>
                    )}

                    {!loading && !error && filtered.length === 0 && (
                        <Status>
                            <p>조건에 맞는 술이 없습니다.</p>
                            <OutlineButton type="button" onClick={resetFilters}>
                                조건 초기화
                            </OutlineButton>
                        </Status>
                    )}

                    <Grid>
                        {loading &&
                            Array.from({ length: 8 }, (_, i) => (
                                <Skeleton key={i} aria-hidden="true" />
                            ))}
                        {products.map((item) => {
                            const key = `${item.category}-${item.id}`;
                            const saved = isSaved(item);
                            return (
                                <Card key={key}>
                                    <AwardBadge awards={item.awards} />
                                    <CardLink
                                        to={`/brand/detail/${item.category}/${item.id}`}
                                    >
                                        <img
                                            src={bottleImage(item.url, 480)}
                                            alt=""
                                            loading="lazy"
                                            onError={showFallbackImage}
                                        />
                                        <h2>{item.name}</h2>
                                        <Maker>{item.company}</Maker>
                                        <Spec>
                                            <strong>{item.alcohol}</strong>
                                            <span>
                                                {[item.style, item.netw]
                                                    .filter(Boolean)
                                                    .join(", ")}
                                            </span>
                                        </Spec>
                                    </CardLink>
                                    <Favorite
                                        type="button"
                                        onClick={() => handleHeart(item)}
                                        disabled={pendingKey === key}
                                        $active={saved}
                                        aria-pressed={saved}
                                        aria-label={`${item.name} 좋아요`}
                                    >
                                        {saved ? <FaHeart /> : <FaRegHeart />}
                                        {favoriteCounts[item.category]?.[
                                            item.id
                                        ] || 0}
                                    </Favorite>
                                </Card>
                            );
                        })}
                    </Grid>
                    <div ref={loader} />
                </section>
            </Body>

            {toast && <Toast role="status">{toast}</Toast>}
        </div>
    );
}
