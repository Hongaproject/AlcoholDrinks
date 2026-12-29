import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";
import { auth, db } from "../../firebase";
import { addDoc, collection } from "firebase/firestore";
import Comments from "../comment/Comments";
import { AwardTable } from "../awards";
import { Page } from "../../Layout/PageParts";
import { color } from "../../styles/theme";
import { firstSentence, productSeo } from "../../seo/product";
import { useSeo } from "../../seo/useSeo";
import useDrinks, { CATEGORY_LABEL } from "../../hooks/useDrinks";
import { bottleImage, showFallbackImage } from "../../utils/cloudinary";

const Inner = styled.div`
    max-width: 1080px;
    margin: 0 auto;
    padding: 24px 24px 72px;
`;

const Back = styled(Link)`
    min-height: 44px;
    margin-bottom: 8px;
    display: inline-flex;
    align-items: center;
    color: ${color.navy};
    font-size: 16px;
    font-weight: 600;
    text-decoration: none;

    &:hover {
        text-decoration: underline;
        text-underline-offset: 4px;
    }
`;

const Card = styled.section`
    margin-bottom: 16px;
    padding: 32px;
    border-radius: 8px;
    background: ${color.white};

    & > h2 {
        margin-bottom: 14px;
        font-size: 22px;
        font-weight: 600;
        line-height: 1.4;
    }

    @media (max-width: 640px) {
        padding: 24px 20px;
    }
`;

const Product = styled(Card)`
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    gap: 48px;
    align-items: center;

    img {
        width: 100%;
        height: 400px;
        object-fit: contain;
    }
    h1 {
        margin: 6px 0 4px;
        font-size: clamp(30px, 4vw, 44px);
        font-weight: 700;
        line-height: 1.25;
        letter-spacing: -0.03em;
    }

    @media (max-width: 640px) {
        grid-template-columns: minmax(0, 1fr);
        gap: 24px;

        img {
            height: 280px;
        }
    }
`;

const Label = styled.p`
    color: ${color.navy};
    font-size: 16px;
    font-weight: 600;
`;

const Maker = styled.p`
    color: ${color.sub};
    font-size: 18px;
    line-height: 1.5;
`;

const Facts = styled.dl`
    margin-top: 24px;

    div {
        padding: 13px 0;
        display: grid;
        grid-template-columns: 80px minmax(0, 1fr);
        gap: 12px;
        border-top: 1px solid ${color.line};
        font-size: 17px;
        line-height: 1.5;
    }
    dt {
        color: ${color.sub};
    }
    dd {
        font-weight: 600;
    }
`;

const Description = styled.p`
    max-width: 760px;
    font-size: 17px;
    line-height: 1.8;
    white-space: pre-line;
`;

const Form = styled.form`
    margin-top: 24px;
    display: flex;
    flex-direction: column;
    gap: 10px;
`;

const TextArea = styled.textarea`
    height: 104px;
    box-sizing: border-box;
    padding: 14px 16px;
    border: 1px solid ${color.border};
    border-radius: 8px;
    color: ${color.ink};
    font-family: inherit;
    font-size: 16px;
    line-height: 1.5;
    resize: none;

    &:focus {
        outline: 2px solid ${color.navy};
        outline-offset: -1px;
    }
`;

const SubmitBtn = styled.button`
    min-height: 48px;
    padding: 0 28px;
    align-self: flex-end;
    border: none;
    border-radius: 8px;
    color: ${color.white};
    background: ${color.navy};
    font-family: inherit;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;

    &:hover {
        background: ${color.ink};
    }
    &:disabled {
        opacity: 0.6;
        cursor: default;
    }
`;

const NotFound = styled.div`
    min-height: 480px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 20px;
    font-size: 20px;
`;

export default function DrinksDetail() {
    const { category, id } = useParams(); // URL 매개변수에서 category, id 가져오기
    const { drinks, loading, error } = useDrinks();
    const alcoholItem = drinks.find(
        (item) => item.category === category && String(item.id) === id,
    );
    const [newText, setNewText] = useState(null); // 방금 등록한 상품평
    const [text, setText] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    // 신제품에 있는 술이 원래 종류에도 있으면 그쪽을 대표 주소로 사용
    const original =
        category === "new" &&
        drinks.find(
            (item) =>
                item.category !== "new" && item.name === alcoholItem?.name,
        );
    const notFound = !loading && !error && !alcoholItem;
    useSeo(
        alcoholItem
            ? {
                  ...productSeo({
                      ...alcoholItem,
                      intro: firstSentence(alcoholItem.discription),
                  }),
                  canonical: original
                      ? `/brand/detail/${original.category}/${original.id}`
                      : `/brand/detail/${category}/${id}`,
              }
            : notFound
              ? { title: "없는 상품 | 대한민국 모든 주류", noindex: true }
              : undefined,
    );

    // ✅ 상품평 텍스트 변경
    const onTextChange = (e) => {
        setText(e.target.value);
    };

    // ✅ 상품평 등록
    const onSubmit = async (e) => {
        e.preventDefault();
        const user = auth.currentUser;

        if (!user) {
            alert("로그인 후 이용하실 수 있습니다.");
            navigate("/login");
            return;
        }

        if (isLoading || text.trim() === "" || text.length > 100) return;

        try {
            setIsLoading(true);
            const data = {
                text: text.trim(),
                createdAT: Date.now(),
                username: user.displayName || "Anonymous",
                userId: user.uid,
                productId: id,
                category,
            };
            const created = await addDoc(collection(db, "texts"), data);
            setText(""); // 입력창 초기화
            setNewText({ ...data, id: created.id });
        } catch (err) {
            console.error("상품평 저장 오류:", err.code);
            alert("상품평을 등록하지 못했습니다. 다시 시도해주세요.");
        } finally {
            setIsLoading(false);
        }
    };

    if (!alcoholItem) {
        return (
            <NotFound role="status">
                {loading ? (
                    <p>불러오는 중입니다.</p>
                ) : (
                    <>
                        <p>
                            {error
                                ? "상품을 불러오지 못했습니다."
                                : "찾으시는 상품이 없습니다."}
                        </p>
                        <Link to="/brand/all">전체 술 보기</Link>
                    </>
                )}
            </NotFound>
        );
    }

    const { name, company, country, style, alcohol, netw, url, awards } =
        alcoholItem;
    const facts = [
        ["도수", alcohol],
        ["용량", netw || "정보 없음"],
        ["지역", country],
        ["종류", style],
    ];

    return (
        <Page>
            <Inner>
                <Back to={`/brand/${category}`}>
                    {CATEGORY_LABEL[category]} 목록으로
                </Back>

                <Product aria-labelledby="product-name">
                    <img
                        src={bottleImage(url, 1200)}
                        alt={`${name} 이미지`}
                        onError={showFallbackImage}
                    />
                    <div>
                        <Label>{CATEGORY_LABEL[category]}</Label>
                        <h1 id="product-name">{name}</h1>
                        <Maker>{company}</Maker>
                        <Facts>
                            {facts.map(([label, value]) => (
                                <div key={label}>
                                    <dt>{label}</dt>
                                    <dd>{value}</dd>
                                </div>
                            ))}
                        </Facts>
                    </div>
                </Product>

                {awards?.length > 0 && (
                    <Card as="div">
                        <AwardTable awards={awards} />
                    </Card>
                )}

                <Card aria-labelledby="description-title">
                    <h2 id="description-title">상품 설명</h2>
                    <Description>{alcoholItem.discription?.trim()}</Description>
                </Card>

                <Card aria-labelledby="review-title">
                    <h2 id="review-title">상품평</h2>
                    <Comments
                        key={`${category}-${id}`}
                        category={category}
                        productId={id}
                        newText={newText}
                    />
                    <Form onSubmit={onSubmit} aria-label="상품평 작성 폼">
                        <TextArea
                            placeholder="100자 이내로 적어 주세요."
                            maxLength={100}
                            value={text}
                            onChange={onTextChange}
                            required
                            aria-label="상품평 작성"
                        />
                        <SubmitBtn type="submit" disabled={isLoading}>
                            {isLoading ? "등록 중" : "등록"}
                        </SubmitBtn>
                    </Form>
                </Card>
            </Inner>
        </Page>
    );
}
