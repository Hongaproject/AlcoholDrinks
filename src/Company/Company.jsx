import { useState } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import useDrinks from "../hooks/useDrinks";
import {
    Body,
    CardGrid,
    Page,
    PageTop,
    TabButton,
    Tabs,
} from "../Layout/PageParts";
import { color } from "../styles/theme";
import { bottleImage, showFallbackImage } from "../utils/cloudinary";
import { COMPANIES } from "./companies";

const AREAS = ["전체", "서울", "경기·강원", "충청", "경상", "전라", "제주"];

const Card = styled.article`
    padding: 22px;
    display: flex;
    flex-direction: column;
    border-radius: 8px;
    background: ${color.white};

    h2 {
        margin-top: 18px;
        font-size: 22px;
        font-weight: 600;
        line-height: 1.35;
    }
`;

const Picture = styled.div`
    height: 200px;
    display: flex;
    align-items: center;
    justify-content: center;

    img {
        max-width: 100%;
        height: 100%;
        object-fit: contain;
    }
`;

const Region = styled.p`
    min-height: 22px;
    margin-top: 2px;
    color: ${color.sub};
    font-size: 15px;
    line-height: 1.5;
`;

const Products = styled.p`
    margin: 10px 0 16px;
    font-size: 16px;
    line-height: 1.6;
`;

const Links = styled.div`
    margin-top: auto;
    padding-top: 6px;
    display: flex;
    justify-content: space-between;
    border-top: 1px solid ${color.line};

    a {
        padding: 12px 0;
        color: ${color.navy};
        font-size: 16px;
        font-weight: 600;
        text-decoration: none;
    }
    a:hover {
        text-decoration: underline;
        text-underline-offset: 4px;
    }
`;

export default function Company() {
    const [area, setArea] = useState("전체");
    const { drinks } = useDrinks();

    const companies = COMPANIES.filter(
        (item) => area === "전체" || item.area === area,
    );

    return (
        <Page>
            <PageTop
                title="우리 술을 만드는 회사"
                description="지역별로 보고, 회사가 만드는 술을 도감에서 바로 찾아보세요."
            >
                <Tabs as="div" role="group" aria-label="지역">
                    {AREAS.map((name) => (
                        <TabButton
                            key={name}
                            type="button"
                            onClick={() => setArea(name)}
                            aria-pressed={name === area}
                        >
                            {name}
                        </TabButton>
                    ))}
                </Tabs>
            </PageTop>
            <Body>
                <CardGrid $min={270}>
                    {companies.map((item) => {
                        const products = drinks.filter(
                            ({ category, company }) =>
                                category !== "new" && company === item.maker,
                        );
                        return (
                            <Card key={item.name}>
                                <Picture>
                                    {products[0] && (
                                        <img
                                            src={bottleImage(
                                                products[0].url,
                                                480,
                                            )}
                                            alt=""
                                            loading="lazy"
                                            onError={showFallbackImage}
                                        />
                                    )}
                                </Picture>
                                <h2>{item.name}</h2>
                                <Region>{item.region}</Region>
                                <Products>
                                    {products
                                        .slice(0, 3)
                                        .map(({ name }) => name)
                                        .join(", ")}
                                </Products>
                                <Links>
                                    <Link
                                        to={`/brand/all?q=${encodeURIComponent(item.maker)}`}
                                        aria-label={`${item.name} 술 보기`}
                                    >
                                        술 {products.length || ""}종 보기
                                    </Link>
                                    {item.homepage && (
                                        <a
                                            href={item.homepage}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={`${item.name} 홈페이지`}
                                        >
                                            홈페이지
                                        </a>
                                    )}
                                </Links>
                            </Card>
                        );
                    })}
                </CardGrid>
            </Body>
        </Page>
    );
}
