import { signInWithCustomToken } from "firebase/auth";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import { FormPage, Message, Switcher } from "../Layout/FormParts";
import { deleteAccount } from "./account";
import { finishKakao } from "./kakao";

// 카카오에서 돌아오는 화면. 로그인 또는 탈퇴를 마무리함
export default function KakaoCallback() {
    const { search } = useLocation();
    const navigate = useNavigate();
    const started = useRef(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (started.current) return; // 인가 코드는 한 번만 쓸 수 있음
        started.current = true;

        const finish = async () => {
            const { token, withdraw } = await finishKakao(search);
            const { user } = await signInWithCustomToken(auth, token);
            if (withdraw) {
                await deleteAccount(user);
                navigate("/withdraw/done", { replace: true });
                return;
            }
            navigate(user.displayName ? "/" : "/nickname", { replace: true });
        };

        finish().catch((e) => {
            console.error("카카오 로그인 오류:", e.code || e.message);
            setError(
                e.code
                    ? "처리하지 못했습니다. 잠시 후 다시 시도해주세요."
                    : e.message,
            );
        });
    }, [search, navigate]);

    return (
        <FormPage title="카카오 로그인" description="카카오 계정을 확인합니다.">
            {error ? (
                <>
                    <Message error>{error}</Message>
                    <Switcher>
                        <Link to="/login">로그인으로 돌아가기</Link>
                    </Switcher>
                </>
            ) : (
                <Switcher role="status">잠시만 기다려 주세요.</Switcher>
            )}
        </FormPage>
    );
}
