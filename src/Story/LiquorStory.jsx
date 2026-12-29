import { Link } from "react-router-dom";
import styled from "styled-components";
import { device } from "../breakpoints";
import StoryNav from "./StoryNav";

const Container = styled.div`
    width: 100%;
    height: 100%;
    box-sizing: border-box;

    @media ${device.desktop} {
        padding: 0 20px;
    }
    @media ${device.laptop} {
        padding: 0 20px;
    }
    @media ${device.tablet} {
        padding: 0 20px;
    }
    @media ${device.mobile} {
        padding: 0 20px;
    }
`;

const TitleMain = styled.div`
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    margin-top: 250px;
    margin-bottom: 150px;
    height: auto;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;

    @media ${device.laptop} {
        margin-top: 150px;
    }
    @media ${device.tablet} {
        margin-top: 150px;
    }
    @media ${device.mobile} {
        margin-top: 150px;
    }
`;
const Title = styled.h1`
    font-size: 48px;
    text-align: center;
`;
const TitleSub = styled.h2`
    font-size: 40px;
    text-align: center;
    margin-top: 150px;
    color: #6b3fa0;
`;

const TitleDes = styled.p`
    font-size: 20px;
    text-align: center;
    margin-top: 70px;
    line-height: 2;

    @media ${device.laptop} {
        font-size: 24px;
    }
`;

const LiquorButton = styled.button`
    width: 100%;
    max-width: 400px;
    padding: 0 24px;
    height: 85px;
    background-color: #e0d3f0;
    color: #000;
    font-size: 24px;
    cursor: pointer;
    margin: 0 auto;
    margin-top: 70px;
    border-radius: 204px;
    border: none;
`;

const PARAGRAPHS = [
    `증류주는 발효한 술을 끓여 나온 증기를 다시 모아 만든 술입니다. 물보다 알코올이 먼저 끓는 성질을 이용하기 때문에 도수가 높고 향이 진합니다.
증류 기술은 중세 페르시아에서 발달해 몽골을 거쳐 고려 후기에 전해진 것으로 알려져 있습니다. 몽골군이 머물던 개성, 안동, 제주에서 소주 빚는 법이 발달했고, 개성에서는 아라비아 말 '아락'에서 온 '아락주'라는 이름도 쓰였습니다.`,
    `조선 시대에는 집집마다 소줏고리로 술을 내렸고, 쌀이 많이 들어가는 귀한 술로 여겨졌습니다. 이때 약재와 과일을 더한 술도 발달했는데, 감홍로, 이강주, 죽력고는 조선의 3대 명주로 꼽힙니다.`,
    `일제강점기에 주세법이 시행되면서 집에서 빚던 술이 크게 줄었습니다. 1965년부터는 식량을 아끼기 위해 곡물로 증류식 소주를 만드는 것이 금지되어, 주정에 물을 섞는 희석식 소주가 그 자리를 대신했습니다.`,
    `1990년대 초 쌀로 술을 빚는 것이 다시 허용되면서 증류식 소주도 돌아왔습니다. 문배주, 안동소주, 진도홍주 같은 전통주는 무형문화재로 지정되어 맥을 잇고 있습니다.
요즘은 오크통에서 숙성한 소주나 사과, 오미자로 만든 증류주처럼 새로운 술도 늘고 있습니다.`,
];

export default function LiquorStory() {
    return (
        <Container>
            <TitleMain>
                <Title>주류의 역사</Title>
                <StoryNav current="liquor" />
                <TitleSub>증류주</TitleSub>
                {PARAGRAPHS.map((text) => (
                    <TitleDes key={text} style={{ whiteSpace: "pre-line" }}>
                        {text}
                    </TitleDes>
                ))}
                <LiquorButton
                    as={Link}
                    to="/brand/liquor"
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxSizing: "border-box",
                        textDecoration: "none",
                    }}
                >
                    증류주 도감 보기
                </LiquorButton>
            </TitleMain>
        </Container>
    );
}
