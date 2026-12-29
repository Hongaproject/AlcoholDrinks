import { Link } from "react-router-dom";
import styled from "styled-components";
import {
    Body,
    CardGrid,
    Page,
    PageTop,
    TabLink,
    Tabs,
} from "../Layout/PageParts";
import { color } from "../styles/theme";
import { bottleImage, showFallbackImage } from "../utils/cloudinary";
import Distill from "./Distill";
import { STORIES } from "./storyData";

const Era = styled.article`
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-radius: 8px;
    background: ${color.white};
`;

const EraTop = styled.div`
    height: 220px;
    box-sizing: border-box;
    padding: 20px 24px 0;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px;

    h2 {
        align-self: flex-start;
        font-size: 30px;
        font-weight: 700;
        line-height: 1.2;
        letter-spacing: -0.03em;
    }
    img {
        max-width: 45%;
        height: 188px;
        object-fit: contain;
        object-position: bottom;
        mix-blend-mode: multiply;
    }
`;

const EraText = styled.div`
    padding: 22px 24px 28px;

    h3 {
        margin-bottom: 8px;
        font-size: 21px;
        font-weight: 600;
        line-height: 1.4;
    }
    p {
        color: ${color.sub};
        font-size: 16px;
        line-height: 1.75;
    }
`;

const ListLink = styled(Link)`
    min-height: 54px;
    margin-top: 28px;
    padding: 0 26px;
    display: inline-flex;
    align-items: center;
    border-radius: 8px;
    color: ${color.white};
    background: ${color.navy};
    font-size: 17px;
    font-weight: 600;
    text-decoration: none;

    &:hover {
        background: ${color.ink};
    }
`;

const Why = styled.section`
    background: ${color.white};

    & > div {
        max-width: 1280px;
        margin: 0 auto;
        padding: 52px 24px;
        display: flex;
        flex-wrap: wrap;
        gap: 14px 64px;
    }
    h2 {
        flex: 1 1 260px;
        font-size: 26px;
        font-weight: 700;
        line-height: 1.35;
    }
    p {
        flex: 2 1 480px;
        font-size: 17px;
        line-height: 1.8;
    }

    @media (max-width: 640px) {
        h2,
        p {
            flex-basis: 100%;
        }
    }
`;

export default function Story({ category }) {
    const { label, intro, eras } = STORIES[category];

    return (
        <Page>
            <PageTop title={`${label}가 걸어온 길`} description={intro}>
                <Tabs aria-label="술 종류">
                    {Object.entries(STORIES).map(([id, story]) => (
                        <TabLink
                            key={id}
                            to={`/story/${id}`}
                            className={id === category ? "active" : ""}
                            aria-current={id === category ? "page" : undefined}
                        >
                            {story.label}
                        </TabLink>
                    ))}
                </Tabs>
            </PageTop>

            <Body>
                <CardGrid>
                    {eras.map(({ year, title, text, image, tint }) => (
                        <Era key={year}>
                            <EraTop style={{ backgroundColor: tint }}>
                                <h2>{year}</h2>
                                <img
                                    src={bottleImage(image, 480)}
                                    alt=""
                                    loading="lazy"
                                    onError={showFallbackImage}
                                />
                            </EraTop>
                            <EraText>
                                <h3>{title}</h3>
                                <p>{text}</p>
                            </EraText>
                        </Era>
                    ))}
                </CardGrid>
                {category === "liquor" && <Distill />}
                <ListLink to={`/brand/${category}`}>{label} 도감 보기</ListLink>
            </Body>

            <Why>
                <div>
                    <h2>이 사이트를 만든 이유</h2>
                    <p>
                        새로운 술은 계속 나오는데 도수도 맛도 모른 채 고르는
                        일이 불편했습니다. 한국 술을 한눈에 보고 고를 수 있도록,
                        그리고 외국인에게도 알리고 싶어 이 사이트를
                        만들었습니다.
                    </p>
                </div>
            </Why>
        </Page>
    );
}
