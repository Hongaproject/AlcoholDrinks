import { Link } from "react-router-dom";
import styled from "styled-components";
import { CATEGORY_LABEL } from "../hooks/useDrinks";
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
import { QUESTIONS } from "./guideData";

const TABS = ["all", "soju", "beer", "makgeolli", "liquor"];

const Card = styled.article`
    padding: 26px;
    display: flex;
    align-items: center;
    gap: 20px;
    border-radius: 8px;
    background: ${color.white};

    & > div {
        flex: 1;
        min-width: 0;
    }
    span {
        color: ${color.navy};
        font-size: 15px;
        font-weight: 600;
    }
    h2 {
        margin: 6px 0 10px;
        font-size: 21px;
        font-weight: 600;
        line-height: 1.4;
    }
    p {
        color: ${color.sub};
        font-size: 16px;
        line-height: 1.7;
    }
    a {
        margin-top: 8px;
        padding: 6px 0;
        display: inline-block;
        color: ${color.navy};
        font-weight: 600;
        text-underline-offset: 4px;
    }
    img {
        flex: none;
        width: 76px;
        height: 160px;
        object-fit: contain;
    }
`;

const Bottles = styled.section`
    margin-top: 16px;
    padding: 28px 32px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 48px;
    border-radius: 8px;
    color: ${color.white};
    background: ${color.navy};

    h2 {
        font-size: 24px;
        font-weight: 700;
        line-height: 1.4;
    }
    p {
        flex: 1 1 300px;
        font-size: 17px;
        line-height: 1.7;
    }
`;

export default function Guide({ category }) {
    const questions = QUESTIONS.filter(
        (item) => category === "all" || item.category === category,
    );

    return (
        <Page>
            <PageTop
                title="알고 마시면 더 재밌는 상식"
                description="자주 묻는 질문만 짧게 모았습니다."
            >
                <Tabs aria-label="술 종류">
                    {TABS.map((id) => (
                        <TabLink
                            key={id}
                            to={id === "all" ? "/guide" : `/guide/${id}`}
                            end
                        >
                            {CATEGORY_LABEL[id]}
                        </TabLink>
                    ))}
                </Tabs>
            </PageTop>
            <Body>
                <CardGrid>
                    {questions.map((item) => (
                        <Card key={item.question}>
                            <div>
                                <span>{CATEGORY_LABEL[item.category]}</span>
                                <h2>{item.question}</h2>
                                <p>{item.answer}</p>
                                {item.link && (
                                    <Link to={item.link.to}>
                                        {item.link.label}
                                    </Link>
                                )}
                            </div>
                            <img
                                src={bottleImage(item.image, 480)}
                                alt=""
                                loading="lazy"
                                onError={showFallbackImage}
                            />
                        </Card>
                    ))}
                </CardGrid>
                <Bottles>
                    <h2>빈 병 돌려주기</h2>
                    <p>
                        빈 병은 속을 비우고 뚜껑을 씌워 돌려주세요. 담배꽁초나
                        기름이 들어가면 다시 쓸 수 없습니다.
                    </p>
                </Bottles>
            </Body>
        </Page>
    );
}
