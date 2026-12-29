import { NavLink } from "react-router-dom";
import styled from "styled-components";
import { color } from "../styles/theme";

// 이야기·제조사·상식 페이지가 함께 쓰는 화면 조각
export const Page = styled.main`
    min-height: 600px;
    color: ${color.ink};
    background: ${color.bg};
    word-break: keep-all;
`;

const Top = styled.section`
    color: ${color.white};
    background: ${color.navy};

    & > div {
        max-width: 1280px;
        margin: 0 auto;
        padding: 32px 24px 48px;
    }
    h1 {
        font-size: clamp(32px, 4vw, 44px);
        font-weight: 700;
        line-height: 1.25;
        letter-spacing: -0.03em;
    }
    p {
        max-width: 720px;
        margin-top: 10px;
        color: #d5d9ec;
        font-size: 18px;
        line-height: 1.6;
    }

    @media (max-width: 768px) {
        & > div {
            padding: 20px 24px 32px;
        }
        p {
            font-size: 16px;
        }
    }
`;

export function PageTop({ title, description, children }) {
    return (
        <Top>
            <div>
                <h1>{title}</h1>
                <p>{description}</p>
                {children}
            </div>
        </Top>
    );
}

export const Tabs = styled.nav`
    margin-top: 24px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
`;

const tabStyle = `
    min-height: 46px;
    box-sizing: border-box;
    padding: 0 20px;
    display: inline-flex;
    align-items: center;
    border: 1px solid #8d95bc;
    border-radius: 8px;
    color: ${color.white};
    background: transparent;
    font-family: inherit;
    font-size: 17px;
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;

    &:hover {
        border-color: ${color.white};
    }
    &.active,
    &[aria-pressed="true"] {
        border-color: ${color.white};
        color: ${color.ink};
        background: ${color.white};
    }

    @media (max-width: 520px) {
        padding: 0 15px;
        font-size: 16px;
    }
`;

export const TabLink = styled(NavLink)`
    ${tabStyle}
`;

export const TabButton = styled.button`
    ${tabStyle}
`;

export const Body = styled.div`
    max-width: 1280px;
    margin: 0 auto;
    padding: 36px 24px 72px;

    @media (max-width: 768px) {
        padding: 24px 24px 48px;
    }
`;

export const CardGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(
        auto-fill,
        minmax(min(${({ $min }) => $min || 340}px, 100%), 1fr)
    );
    gap: 16px;
`;
