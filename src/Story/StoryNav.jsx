import { Link } from "react-router-dom";
import styled from "styled-components";

const STORIES = [
    { id: "soju", label: "소주", color: "#008810" },
    { id: "beer", label: "맥주", color: "#a8700f" },
    { id: "makgeolli", label: "막걸리", color: "#0066d3" },
    { id: "liquor", label: "증류주", color: "#6b3fa0" },
];

const Nav = styled.nav`
    width: 100%;
    max-width: 800px;
    margin-top: 120px;
    display: flex;
    justify-content: center;
    gap: clamp(16px, 7vw, 80px);
    border-bottom: 2px solid #000;
`;

const NavLink = styled(Link)`
    padding: 10px 4px 20px;
    color: ${({ $color }) => $color || "#000"};
    font-size: 22px;
    text-decoration: none;
    white-space: nowrap;

    @media (max-width: 480px) {
        font-size: 18px;
    }
`;

// 역사 페이지 사이를 이동하는 메뉴
export default function StoryNav({ current }) {
    return (
        <Nav aria-label="주류의 역사">
            {STORIES.map(({ id, label, color }) => (
                <NavLink
                    key={id}
                    to={`/story/${id}`}
                    $color={id === current && color}
                    aria-current={id === current ? "page" : undefined}
                >
                    {label}
                </NavLink>
            ))}
        </Nav>
    );
}
