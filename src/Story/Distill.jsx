import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import styled from "styled-components";
import { CardGrid } from "../Layout/PageParts";
import { color } from "../styles/theme";
import { bottleImage, showFallbackImage } from "../utils/cloudinary";
import { METHODS } from "./distillData";

const Box = styled.section`
    margin-top: 64px;
    scroll-margin-top: 24px;
`;

const Heading = styled.div`
    max-width: 760px;
    margin-bottom: 24px;

    h2 {
        font-size: clamp(26px, 3.4vw, 34px);
        font-weight: 700;
        line-height: 1.3;
        letter-spacing: -0.03em;
    }
    p {
        margin-top: 10px;
        font-size: 17px;
        line-height: 1.75;
    }
`;

const Method = styled.article`
    overflow: hidden;
    border-radius: 8px;
    background: ${color.white};
`;

const MethodTop = styled.div`
    padding: 24px;

    h3 {
        font-size: 32px;
        font-weight: 700;
        line-height: 1.2;
        letter-spacing: -0.03em;
    }
    p {
        margin-top: 6px;
        font-size: 17px;
        line-height: 1.5;
    }
`;

const Facts = styled.dl`
    padding: 8px 24px;

    div {
        padding: 13px 0;
        display: grid;
        grid-template-columns: 96px minmax(0, 1fr);
        gap: 12px;
        border-bottom: 1px solid ${color.line};
        font-size: 16px;
        line-height: 1.5;
    }
    dt {
        color: ${color.sub};
    }
    dd {
        font-weight: 600;
    }
`;

const Examples = styled.div`
    padding: 16px 24px 24px;

    h4 {
        margin-bottom: 6px;
        font-size: 17px;
        font-weight: 600;
    }
`;

const Example = styled(Link)`
    margin: 0 -10px;
    padding: 10px;
    display: flex;
    align-items: center;
    gap: 16px;
    border-radius: 8px;
    color: ${color.ink};
    text-decoration: none;

    &:hover {
        background: ${color.bg};
    }
    img {
        flex: none;
        width: 56px;
        height: 84px;
        object-fit: contain;
    }
    strong {
        font-size: 17px;
        font-weight: 600;
        line-height: 1.4;
    }
    span {
        margin-left: 10px;
        font-size: 15px;
    }
    p {
        margin-top: 2px;
        color: ${color.sub};
        font-size: 15px;
        line-height: 1.5;
    }
`;

const Tip = styled.p`
    margin-top: 16px;
    padding: 20px 24px;
    border-radius: 8px;
    color: ${color.white};
    background: ${color.navy};
    font-size: 17px;
    line-height: 1.7;
`;

// 증류주 입문자를 위한 상압식·감압식 비교
export default function Distill() {
    const { hash } = useLocation();
    const box = useRef(null);

    // 상식 페이지에서 넘어오면 비교 내용으로 바로 이동
    useEffect(() => {
        if (hash === "#distill") box.current.scrollIntoView();
    }, [hash]);

    return (
        <Box id="distill" ref={box} aria-labelledby="distill-title">
            <Heading>
                <h2 id="distill-title">
                    같은 증류주인데 맛이 다른 이유, 상압식과 감압식
                </h2>
                <p>
                    술을 끓일 때 압력을 낮추느냐에 따라 나뉩니다. 높은 산에서
                    물이 더 낮은 온도에 끓는 것처럼, 압력을 낮추면 술도 낮은
                    온도에서 끓습니다. 뜨겁게 끓일수록 향이 진해지고, 낮은
                    온도로 끓이면 맛이 깨끗해집니다.
                </p>
            </Heading>

            <CardGrid $min={480}>
                {METHODS.map((method) => (
                    <Method key={method.name}>
                        <MethodTop style={{ backgroundColor: method.tint }}>
                            <h3>{method.name}</h3>
                            <p>{method.summary}</p>
                        </MethodTop>
                        <Facts>
                            <div>
                                <dt>끓는 온도</dt>
                                <dd>{method.temperature}</dd>
                            </div>
                            <div>
                                <dt>향</dt>
                                <dd>{method.aroma}</dd>
                            </div>
                            <div>
                                <dt>맛</dt>
                                <dd>{method.taste}</dd>
                            </div>
                            <div>
                                <dt>추천</dt>
                                <dd>{method.recommend}</dd>
                            </div>
                        </Facts>
                        <Examples>
                            <h4>대표 술</h4>
                            {method.examples.map((item) => (
                                <Example
                                    key={item.id}
                                    to={`/brand/detail/liquor/${item.id}`}
                                >
                                    <img
                                        src={bottleImage(item.image, 480)}
                                        alt=""
                                        loading="lazy"
                                        onError={showFallbackImage}
                                    />
                                    <div>
                                        <strong>{item.name}</strong>
                                        <span>도수 {item.alcohol}</span>
                                        <p>{item.text}</p>
                                    </div>
                                </Example>
                            ))}
                        </Examples>
                    </Method>
                ))}
            </CardGrid>

            <Tip>
                처음이라면 감압식인 화요부터 마셔 보세요. 그다음 상압식인
                안동소주와 감압식인 명인 안동소주를 나란히 맛보면, 이름은
                비슷해도 방식에 따라 맛이 얼마나 다른지 알 수 있습니다.
            </Tip>
        </Box>
    );
}
