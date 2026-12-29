import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Button, Field, Form, FormPage, Message } from "../Layout/FormParts";
import { NICKNAME_ERROR, NICKNAME_RULE } from "./account";
import { useUserContext } from "./Context/UserContext";

// 카카오로 처음 로그인한 회원이 상품평에 보일 이름을 정하는 화면
export default function Nickname() {
    const { user, authReady, submitNickname, err, setErr, isLoading } =
        useUserContext();
    const [name, setName] = useState("");
    const navigate = useNavigate();

    useEffect(() => setErr(""), [setErr]);

    if (authReady && !user) return <Navigate to="/login" replace />;
    if (user?.name) return <Navigate to="/" replace />;

    const onSubmit = async (e) => {
        e.preventDefault();
        const nickname = name.trim();
        if (!NICKNAME_RULE.test(nickname)) {
            setErr(NICKNAME_ERROR);
            return;
        }
        if (await submitNickname(nickname)) navigate("/", { replace: true });
    };

    return (
        <FormPage
            title="닉네임 정하기"
            description="상품평에 보일 이름을 정해 주세요."
        >
            <Form onSubmit={onSubmit} aria-label="닉네임">
                <Field
                    label="닉네임"
                    hint="한글, 영문, 숫자, _로 2~12자"
                    type="text"
                    name="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    maxLength={12}
                    autoComplete="nickname"
                />
                <Message error>{err}</Message>
                <Button type="submit" disabled={isLoading || !user}>
                    {isLoading ? "저장하는 중" : "시작하기"}
                </Button>
            </Form>
        </FormPage>
    );
}
