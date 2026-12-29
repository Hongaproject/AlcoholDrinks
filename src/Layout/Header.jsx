import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import styled from "styled-components";
import { FaBars, FaSearch, FaTimes, FaUser } from "react-icons/fa";
import { useUserContext } from "../auth/Context/UserContext";
import useDrinks from "../hooks/useDrinks";
import { color } from "../styles/theme";
import { bottleImage, showFallbackImage } from "../utils/cloudinary";

// 메인에서는 배경색이 병마다 바뀌므로 헤더를 투명하게 겹쳐 놓음
const Container = styled.header`
    position: ${({ $home }) => ($home ? "absolute" : "relative")};
    top: 0;
    left: 0;
    z-index: 10;
    width: 100%;
    color: ${({ $home }) => ($home ? color.ink : color.white)};
    background: ${({ $home }) => ($home ? "transparent" : color.navy)};
`;

const Bar = styled.div`
    max-width: 1280px;
    margin: 0 auto;
    padding: 0 24px;
    height: 76px;
    display: flex;
    align-items: center;
    gap: 28px;

    @media (max-width: 768px) {
        height: 64px;
        gap: 4px;
    }
`;

const Logo = styled(Link)`
    margin-right: auto;
    color: inherit;
    font-size: 22px;
    font-weight: 700;
    text-decoration: none;
    white-space: nowrap;

    @media (max-width: 768px) {
        font-size: 19px;
    }
`;

const Menu = styled.nav`
    display: flex;
    gap: 28px;

    @media (max-width: 768px) {
        display: ${({ $open }) => ($open ? "flex" : "none")};
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        flex-direction: column;
        gap: 0;
        padding: 8px 24px 16px;
        color: ${color.ink};
        background: ${color.white};
        box-shadow: 0 12px 24px rgba(27, 32, 56, 0.14);
    }
`;

const MenuLink = styled(NavLink)`
    padding: 12px 0;
    color: inherit;
    font-size: 16px;
    font-weight: 500;
    text-decoration: none;
    border-bottom: 2px solid transparent;

    &:hover,
    &.active {
        border-bottom-color: currentColor;
    }

    @media (max-width: 768px) {
        padding: 14px 0;
        font-size: 18px;
    }
`;

const IconButton = styled.button`
    width: 44px;
    height: 44px;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 0;
    border-radius: 8px;
    color: inherit;
    background: none;
    font-size: 19px;
    cursor: pointer;
`;

const HamburgerButton = styled(IconButton)`
    display: none;

    @media (max-width: 768px) {
        display: flex;
    }
`;

const Icons = styled.div`
    display: flex;
    align-items: center;
`;

const Avatar = styled.img`
    width: 32px;
    height: 32px;
    border-radius: 50%;
    object-fit: cover;
`;

const Backdrop = styled.div`
    position: fixed;
    inset: 0;
    z-index: 1000;
    padding: 80px 20px 20px;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    background: rgba(27, 32, 56, 0.6);

    @media (max-width: 768px) {
        padding-top: 20px;
    }
`;

const Dialog = styled.div`
    width: 100%;
    max-width: 640px;
    max-height: 100%;
    box-sizing: border-box;
    padding: 20px;
    display: flex;
    flex-direction: column;
    border-radius: 12px;
    color: ${color.ink};
    background: ${color.white};
`;

const SearchRow = styled.div`
    display: flex;
    gap: 8px;
`;

const SearchInput = styled.input`
    flex: 1;
    min-width: 0;
    height: 52px;
    box-sizing: border-box;
    padding: 0 16px;
    border: 1px solid ${color.border};
    border-radius: 8px;
    color: ${color.ink};
    font: inherit;
    font-size: 18px;
`;

const Results = styled.ul`
    margin-top: 12px;
    overflow-y: auto;
`;

const ResultLink = styled(Link)`
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 10px 8px;
    border-radius: 8px;
    color: ${color.ink};
    text-decoration: none;

    &:hover,
    &:focus-visible {
        background: ${color.bg};
    }

    img {
        width: 44px;
        height: 60px;
        object-fit: contain;
    }

    strong {
        display: block;
        font-size: 17px;
        font-weight: 600;
        line-height: 1.4;
    }

    span {
        font-size: 14px;
        line-height: 1.4;
        color: ${color.sub};
    }
`;

const Message = styled.p`
    padding: 24px 8px 12px;
    color: ${color.sub};
    line-height: 1.5;
`;

const MENU = [
    { to: "/brand/all", match: "/brand", label: "도감" },
    { to: "/story", match: "/story", label: "이야기" },
    { to: "/company", match: "/company", label: "제조사" },
    { to: "/guide", match: "/guide", label: "상식" },
];

function SearchDialog({ onClose }) {
    const [search, setSearch] = useState("");
    const { drinks, loading, error } = useDrinks();
    const dialogRef = useRef(null);

    // Esc로 닫기, 뒤쪽 화면 스크롤 막기, 닫힌 뒤 원래 위치로 포커스 복귀
    useEffect(() => {
        const opener = document.activeElement;
        const { overflow } = document.body.style;
        const onKeyDown = (e) => {
            if (e.key === "Escape") onClose();
            if (e.key !== "Tab") return;

            const targets = dialogRef.current.querySelectorAll(
                "input, button, a[href]",
            );
            const first = targets[0];
            const last = targets[targets.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        };

        document.body.style.overflow = "hidden";
        dialogRef.current.querySelector("input").focus();
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.body.style.overflow = overflow;
            document.removeEventListener("keydown", onKeyDown);
            opener?.focus?.();
        };
    }, [onClose]);

    const keyword = search.trim().toLowerCase();
    // 신제품은 다른 카테고리에도 있으므로 검색 결과에서 제외
    const results = keyword
        ? drinks.filter(
              ({ category, name = "", company = "" }) =>
                  category !== "new" &&
                  `${name} ${company}`.toLowerCase().includes(keyword),
          )
        : [];

    let message = "";
    if (error)
        message = "상품을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.";
    else if (keyword && loading) message = "불러오는 중입니다.";
    else if (keyword && results.length === 0)
        message = "검색 결과가 없습니다. 다른 이름으로 찾아보세요.";

    return (
        <Backdrop
            onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
            <Dialog
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-label="상품 검색"
            >
                <SearchRow>
                    <SearchInput
                        type="search"
                        placeholder="술 이름이나 제조사"
                        maxLength={50}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        aria-label="술 이름이나 제조사"
                    />
                    <IconButton
                        type="button"
                        onClick={onClose}
                        aria-label="검색 닫기"
                        style={{ height: 52 }}
                    >
                        <FaTimes />
                    </IconButton>
                </SearchRow>
                {message && <Message role="status">{message}</Message>}
                <Results>
                    {results.map((item) => (
                        <li key={`${item.category}-${item.id}`}>
                            <ResultLink
                                to={`/brand/detail/${item.category}/${item.id}`}
                                onClick={onClose}
                            >
                                <img
                                    src={bottleImage(item.url, 160)}
                                    alt=""
                                    onError={showFallbackImage}
                                />
                                <div>
                                    <strong>{item.name}</strong>
                                    <span>
                                        {item.company}, {item.alcohol}
                                    </span>
                                </div>
                            </ResultLink>
                        </li>
                    ))}
                </Results>
            </Dialog>
        </Backdrop>
    );
}

export default function Header() {
    const { user } = useUserContext();
    const { pathname } = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const closeSearch = useRef(() => setSearchOpen(false)).current;

    useEffect(() => setMenuOpen(false), [pathname]);

    return (
        <Container $home={pathname === "/"}>
            <Bar>
                <Logo to="/">대한민국 모든 주류</Logo>
                <Menu id="main-menu" $open={menuOpen} aria-label="주요 메뉴">
                    {MENU.map(({ to, match, label }) => (
                        <MenuLink
                            key={to}
                            to={to}
                            className={
                                pathname.startsWith(match) ? "active" : ""
                            }
                        >
                            {label}
                        </MenuLink>
                    ))}
                </Menu>
                <Icons>
                    <IconButton
                        type="button"
                        onClick={() => setSearchOpen(true)}
                        aria-label="상품 검색 열기"
                    >
                        <FaSearch />
                    </IconButton>
                    <IconButton
                        as={Link}
                        to={user ? "/profile" : "/login"}
                        aria-label={user ? "프로필" : "로그인"}
                    >
                        {user?.photoURL ? (
                            <Avatar
                                src={user.photoURL}
                                alt=""
                                referrerPolicy="no-referrer"
                            />
                        ) : (
                            <FaUser />
                        )}
                    </IconButton>
                    <HamburgerButton
                        type="button"
                        onClick={() => setMenuOpen((prev) => !prev)}
                        aria-label={menuOpen ? "메뉴 닫기" : "메뉴 열기"}
                        aria-expanded={menuOpen}
                        aria-controls="main-menu"
                    >
                        {menuOpen ? <FaTimes /> : <FaBars />}
                    </HamburgerButton>
                </Icons>
            </Bar>
            {searchOpen && <SearchDialog onClose={closeSearch} />}
        </Container>
    );
}
