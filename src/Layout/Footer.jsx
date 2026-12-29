import { Link } from "react-router-dom";
import styled from "styled-components";
import { color } from "../styles/theme";

const Container = styled.footer`
    color: #d5d9ec;
    background: ${color.ink};
    font-size: 15px;
    line-height: 1.6;
`;

const Inner = styled.div`
    max-width: 1280px;
    margin: 0 auto;
    padding: 44px 24px;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 28px 64px;
`;

const Logo = styled(Link)`
    display: block;
    margin-bottom: 10px;
    color: ${color.white};
    font-size: 20px;
    font-weight: 700;
    text-decoration: none;
`;

const Notice = styled.div`
    flex: 1 1 360px;
    word-break: keep-all;
`;

const Links = styled.nav`
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;
    gap: 0 24px;

    a {
        padding: 10px 0;
        color: ${color.white};
        text-decoration: none;
    }

    a:hover {
        text-decoration: underline;
    }
`;

export default function Footer() {
    return (
        <Container>
            <Inner>
                <Notice>
                    <Logo to="/">대한민국 모든 주류</Logo>
                    <p>
                        전통주를 제외한 주류는 관련 법령에 따라 인터넷
                        쇼핑몰에서 판매할 수 없습니다.
                    </p>
                    <p>제품 사진과 상표의 권리는 각 제조사에 있습니다.</p>
                    <p>© 2024–{new Date().getFullYear()} 홍성원</p>
                </Notice>
                <Links aria-label="문의">
                    <Link to="/mail">문의하기</Link>
                </Links>
            </Inner>
        </Container>
    );
}
