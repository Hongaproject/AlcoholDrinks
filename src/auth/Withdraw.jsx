import {
    EmailAuthProvider,
    reauthenticateWithCredential,
    reauthenticateWithPopup,
} from "firebase/auth";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { auth, githubProvider, googleProvider } from "../firebase";
import {
    Button,
    Field,
    Form,
    FormPage,
    Message,
    Switcher,
} from "../Layout/FormParts";
import { color } from "../styles/theme";
import { deleteAccount, isKakaoUser } from "./account";
import { useUserContext } from "./Context/UserContext";
import { startKakao } from "./kakao";

const List = styled.ul`
    padding-left: 20px;
    font-size: 17px;
    line-height: 1.8;
`;

const Agree = styled.label`
    min-height: 44px;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 17px;
    line-height: 1.5;
    cursor: pointer;

    input {
        flex: none;
        width: 22px;
        height: 22px;
        accent-color: ${color.navy};
    }
`;

const DeleteButton = styled(Button)`
    border-color: ${color.danger};
    background: ${color.danger};

    &:hover:not(:disabled) {
        background: #a8242f;
    }
`;

export default function Withdraw() {
    const { user, authReady } = useUserContext();
    const navigate = useNavigate();
    const [agreed, setAgreed] = useState(false);
    const [password, setPassword] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);
    const [error, setError] = useState("");

    if (!authReady) {
        return <FormPage title="회원 탈퇴" description="불러오는 중입니다." />;
    }
    const currentUser = auth.currentUser;
    if ((!user || !currentUser) && !isDeleting) {
        return <Navigate to="/login" replace />;
    }

    const providers = (currentUser?.providerData || []).map(
        ({ providerId }) => providerId,
    );
    const usesPassword = providers.includes("password");

    const onSubmit = async (e) => {
        e.preventDefault();
        if (!agreed || isDeleting) return;
        setError("");

        // 카카오 회원은 카카오에서 본인 확인을 한 뒤 KakaoCallback에서 탈퇴 처리
        if (isKakaoUser(currentUser)) {
            startKakao(currentUser.uid);
            return;
        }

        setIsDeleting(true);
        try {
            // 켜 둔 화면으로 다른 사람이 탈퇴하지 못하게 본인 확인
            if (usesPassword) {
                await reauthenticateWithCredential(
                    currentUser,
                    EmailAuthProvider.credential(currentUser.email, password),
                );
            } else {
                await reauthenticateWithPopup(
                    currentUser,
                    providers.includes("github.com")
                        ? githubProvider
                        : googleProvider,
                );
            }
            await deleteAccount(currentUser);
            navigate("/withdraw/done", { replace: true });
        } catch (err) {
            console.error("탈퇴 오류:", err.code);
            const messages = {
                "auth/wrong-password": "비밀번호가 올바르지 않습니다.",
                "auth/invalid-credential": "비밀번호가 올바르지 않습니다.",
                "auth/user-mismatch":
                    "지금 로그인한 계정과 다른 계정입니다. 탈퇴하지 않았습니다.",
                "auth/popup-closed-by-user": "본인 확인을 취소했습니다.",
                "auth/too-many-requests":
                    "시도가 너무 많습니다. 잠시 후 다시 시도해주세요.",
            };
            setError(
                messages[err.code] ||
                    "탈퇴를 마치지 못했습니다. 다시 시도해주세요.",
            );
            setIsDeleting(false);
        }
    };

    return (
        <FormPage
            title="회원 탈퇴"
            description="탈퇴하면 아래 정보가 바로 지워지고 되돌릴 수 없습니다."
        >
            <List>
                <li>계정과 로그인 정보</li>
                <li>닉네임</li>
                <li>좋아요한 술</li>
                <li>내가 쓴 상품평</li>
            </List>
            <Form onSubmit={onSubmit} aria-label="회원 탈퇴">
                {usesPassword && (
                    <Field
                        label="비밀번호 확인"
                        type="password"
                        name="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        autoComplete="current-password"
                    />
                )}
                <Agree>
                    <input
                        type="checkbox"
                        checked={agreed}
                        onChange={(e) => setAgreed(e.target.checked)}
                    />
                    모두 지워지는 것을 확인했습니다.
                </Agree>
                <Message error>{error}</Message>
                <DeleteButton type="submit" disabled={!agreed || isDeleting}>
                    {isDeleting
                        ? "탈퇴 처리 중"
                        : usesPassword
                          ? "탈퇴하기"
                          : "본인 확인하고 탈퇴하기"}
                </DeleteButton>
            </Form>
            <Switcher>
                <Link to="/profile">취소하고 돌아가기</Link>
            </Switcher>
        </FormPage>
    );
}

export function WithdrawDone() {
    return (
        <FormPage
            title="탈퇴가 끝났습니다"
            description="계정과 남긴 정보를 모두 지웠습니다."
        >
            <Switcher>
                그동안 이용해 주셔서 감사합니다.
                <br />
                <Link to="/">메인으로 가기</Link>
            </Switcher>
        </FormPage>
    );
}
