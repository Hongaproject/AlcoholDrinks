import { Link, Navigate, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { auth } from "../firebase";
import { Button, FormPage, Switcher } from "../Layout/FormParts";
import { color } from "../styles/theme";
import { bottleImage, showFallbackImage } from "../utils/cloudinary";
import { useUserContext } from "./Context/UserContext";

const Heading = styled.h2`
    font-size: 22px;
    font-weight: 600;
    line-height: 1.4;
`;

const Items = styled.ul`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(150px, 100%), 1fr));
    gap: 12px;
    list-style: none;

    a {
        height: 100%;
        box-sizing: border-box;
        padding: 16px 12px;
        display: block;
        border: 1px solid ${color.line};
        border-radius: 8px;
        color: ${color.ink};
        font-size: 16px;
        line-height: 1.4;
        text-align: center;
        text-decoration: none;
    }
    a:hover {
        border-color: ${color.navy};
    }
    img {
        width: 100%;
        height: 130px;
        margin-bottom: 12px;
        object-fit: contain;
    }
    strong {
        display: block;
        font-weight: 600;
    }
    span {
        color: ${color.sub};
        font-size: 15px;
    }
`;

const Empty = styled.p`
    padding: 28px 0;
    color: ${color.sub};
    font-size: 17px;
    line-height: 1.7;
    text-align: center;

    a {
        color: ${color.navy};
        font-weight: 600;
        text-underline-offset: 4px;
    }
`;

export default function Profile() {
    const { user, authReady, savedItems } = useUserContext();
    const navigate = useNavigate();

    const onLogout = async () => {
        if (!window.confirm("로그아웃 하시겠습니까?")) return;
        navigate("/"); // 먼저 홈으로 옮겨 로그인 화면으로 넘어가지 않게 함
        await auth.signOut();
    };

    // 내 정보는 로그인한 본인에게만 보여줌
    if (!authReady) {
        return (
            <FormPage title="내 정보" description="불러오는 중입니다.">
                <Empty role="status">잠시만 기다려 주세요.</Empty>
            </FormPage>
        );
    }
    if (!user) return <Navigate to="/login" replace />;

    return (
        <FormPage
            title={`${user.name || "회원"}님`}
            description={
                auth.currentUser?.email || "카카오 계정으로 로그인했습니다."
            }
            width={820}
        >
            <Heading>좋아요한 술 {savedItems.length}종</Heading>
            {savedItems.length > 0 ? (
                <Items>
                    {savedItems.map((item) => (
                        <li key={`${item.category}-${item.id}`}>
                            <Link
                                to={`/brand/detail/${item.category}/${item.id}`}
                            >
                                <img
                                    src={bottleImage(item.url, 480)}
                                    alt=""
                                    loading="lazy"
                                    onError={showFallbackImage}
                                />
                                <strong>{item.name}</strong>
                                <span>{item.company}</span>
                            </Link>
                        </li>
                    ))}
                </Items>
            ) : (
                <Empty>
                    아직 좋아요한 술이 없습니다.
                    <br />
                    <Link to="/brand/all">술 둘러보기</Link>
                </Empty>
            )}
            <Button $plain type="button" onClick={onLogout}>
                로그아웃
            </Button>
            <Switcher>
                {!user.name && <Link to="/nickname">닉네임 정하기</Link>}
                <Link to="/withdraw">회원 탈퇴</Link>
            </Switcher>
        </FormPage>
    );
}
