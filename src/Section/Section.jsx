import { useState } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { color } from "../styles/theme";
import { bottleImage, showFallbackImage } from "../utils/cloudinary";
import { FEATURED } from "./featured";

const Hero = styled.section`
    padding-top: 76px;
    transition: background-color 0.35s ease;

    @media (max-width: 768px) {
        padding-top: 64px;
    }
    @media (prefers-reduced-motion: reduce) {
        transition: none;
    }
`;

const HeroInner = styled.div`
    max-width: 1280px;
    min-height: 640px;
    margin: 0 auto;
    padding: 0 24px;
    display: grid;
    grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr) 170px;
    gap: 40px;
    align-items: center;

    @media (max-width: 1024px) {
        min-height: 0;
        grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
        padding-bottom: 32px;
    }
    @media (max-width: 640px) {
        grid-template-columns: minmax(0, 1fr);
        gap: 28px;
        padding-top: 24px;
    }
`;

const Company = styled.p`
    margin-bottom: 12px;
    font-size: 18px;
    font-weight: 500;
`;

const Name = styled.h1`
    font-size: clamp(44px, 5.4vw, 76px);
    font-weight: 700;
    line-height: 1.12;
    letter-spacing: -0.04em;
    word-break: keep-all;
`;

const Text = styled.p`
    max-width: 430px;
    min-height: 92px;
    margin: 24px 0 28px;
    font-size: 18px;
    line-height: 1.7;
    word-break: keep-all;
`;

const Actions = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
`;

const action = `
    min-height: 56px;
    box-sizing: border-box;
    padding: 0 26px;
    display: inline-flex;
    align-items: center;
    border-radius: 8px;
    font-family: inherit;
    font-size: 17px;
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;

    @media (max-width: 640px) {
        padding: 0 20px;
        font-size: 16px;
    }
`;

const PrimaryLink = styled(Link)`
    ${action}
    color: ${color.white};
    background: ${color.navy};

    &:hover {
        background: ${color.ink};
    }
`;

const NextButton = styled.button`
    ${action}
    border: 1px solid ${color.ink};
    color: ${color.ink};
    background: transparent;

    &:hover {
        background: rgba(255, 255, 255, 0.45);
    }
`;

const BottleLink = styled(Link)`
    height: 600px;
    display: flex;
    justify-content: center;
    align-items: flex-end;

    img {
        max-width: 100%;
        height: 570px;
        object-fit: contain;
        object-position: bottom;
        mix-blend-mode: multiply;
    }

    @media (max-width: 1024px) {
        height: 480px;
        img {
            height: 450px;
        }
    }
    @media (max-width: 640px) {
        height: 380px;
        img {
            height: 380px;
        }
    }
`;

const Specs = styled.dl`
    display: flex;
    flex-direction: column;
    gap: 22px;

    dt {
        margin-bottom: 4px;
        font-size: 15px;
    }
    dd {
        font-size: 22px;
        font-weight: 600;
        line-height: 1.3;
    }
    div:first-child dd {
        font-size: 44px;
        font-weight: 700;
        letter-spacing: -0.03em;
    }

    @media (max-width: 1024px) {
        grid-column: 1 / -1;
        flex-direction: row;
        justify-content: space-between;
        align-items: flex-end;
        div:first-child dd {
            font-size: 32px;
        }
    }
`;

const Picker = styled.div`
    background: ${color.white};

    & > div {
        max-width: 1280px;
        margin: 0 auto;
        padding: 20px 24px;
        display: grid;
        grid-template-columns: repeat(6, minmax(0, 1fr));
        gap: 12px;
    }

    @media (max-width: 1024px) {
        & > div {
            grid-template-columns: repeat(3, minmax(0, 1fr));
        }
    }
`;

const PickButton = styled.button`
    height: 154px;
    padding: 14px 6px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    border: 0;
    border-radius: 8px;
    color: ${color.ink};
    font-family: inherit;
    font-size: 15px;
    font-weight: 600;
    word-break: keep-all;
    cursor: pointer;

    img {
        height: 92px;
        max-width: 100%;
        object-fit: contain;
        mix-blend-mode: multiply;
    }

    @media (max-width: 640px) {
        font-size: 14px;
    }
`;

const More = styled.section`
    background: ${color.bg};

    & > div {
        max-width: 1280px;
        margin: 0 auto;
        padding: 72px 24px;
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 20px;
    }

    @media (max-width: 860px) {
        & > div {
            padding: 40px 24px;
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

const MoreLink = styled(Link)`
    min-height: 200px;
    box-sizing: border-box;
    padding: 32px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    border-radius: 8px;
    color: ${({ $main }) => ($main ? color.white : color.ink)};
    background: ${({ $main }) => ($main ? color.navy : color.white)};
    text-decoration: none;
    word-break: keep-all;

    strong {
        font-size: 28px;
        font-weight: 700;
        line-height: 1.35;
        letter-spacing: -0.02em;
    }
    &:hover strong {
        text-decoration: underline;
        text-decoration-thickness: 2px;
        text-underline-offset: 5px;
    }

    @media (max-width: 860px) {
        min-height: 160px;
        padding: 26px;
        strong {
            font-size: 24px;
        }
    }
`;

export default function Section() {
    const [index, setIndex] = useState(0);
    const drink = FEATURED[index];

    return (
        <main>
            <Hero style={{ backgroundColor: drink.tint }}>
                <HeroInner>
                    <div aria-live="polite">
                        <Company>{drink.company}</Company>
                        <Name>{drink.name}</Name>
                        <Text>{drink.text}</Text>
                        <Actions>
                            <PrimaryLink to="/brand/all">
                                전체 술 보기
                            </PrimaryLink>
                            <NextButton
                                type="button"
                                onClick={() =>
                                    setIndex(
                                        (prev) => (prev + 1) % FEATURED.length,
                                    )
                                }
                            >
                                다음 병 보기
                            </NextButton>
                        </Actions>
                    </div>
                    <BottleLink
                        to={`/brand/detail/${drink.category}/${drink.id}`}
                        aria-label={`${drink.name} 자세히 보기`}
                    >
                        <img
                            key={drink.name}
                            src={bottleImage(drink.url, 1200)}
                            alt=""
                            onError={showFallbackImage}
                        />
                    </BottleLink>
                    <Specs>
                        <div>
                            <dt>도수</dt>
                            <dd>{drink.alcohol}</dd>
                        </div>
                        <div>
                            <dt>스타일</dt>
                            <dd>{drink.style}</dd>
                        </div>
                        <div>
                            <dt>용량</dt>
                            <dd>{drink.volume}</dd>
                        </div>
                    </Specs>
                </HeroInner>
            </Hero>

            <Picker>
                <div role="group" aria-label="소개할 술 고르기">
                    {FEATURED.map((item, i) => (
                        <PickButton
                            key={item.name}
                            type="button"
                            onClick={() => setIndex(i)}
                            aria-pressed={i === index}
                            style={{
                                backgroundColor:
                                    i === index ? item.tint : color.bg,
                            }}
                        >
                            <img
                                src={bottleImage(item.url, 480)}
                                alt=""
                                onError={showFallbackImage}
                            />
                            {item.name}
                        </PickButton>
                    ))}
                </div>
            </Picker>

            <More aria-label="더 둘러보기">
                <div>
                    <MoreLink to="/brand/all" $main>
                        <strong>
                            한국 술을
                            <br />
                            도감에서 찾기
                        </strong>
                        <span>소주, 맥주, 막걸리, 증류주</span>
                    </MoreLink>
                    <MoreLink to="/story">
                        <strong>
                            소주, 맥주, 막걸리가
                            <br />
                            걸어온 길
                        </strong>
                        <span>주류의 역사</span>
                    </MoreLink>
                    <MoreLink to="/guide">
                        <strong>
                            알고 마시면
                            <br />더 재밌는 이야기
                        </strong>
                        <span>주류 상식 가이드</span>
                    </MoreLink>
                </div>
            </More>
        </main>
    );
}
