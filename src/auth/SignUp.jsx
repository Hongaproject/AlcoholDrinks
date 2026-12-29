import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Button,
    Field,
    Form,
    FormPage,
    Message,
    Or,
    Switcher,
} from "../Layout/FormParts";
import { NICKNAME_ERROR, NICKNAME_RULE } from "./account";
import KakaoButton from "./KakaoButton";
import { kakaoEnabled } from "./kakao";
import { useUserContext } from "./Context/UserContext";

export default function SignUp() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const navigate = useNavigate();
    const { submitSignUp, err, isLoading, setErr } = useUserContext(); // Context에서 회원가입 함수 가져옴

    // 다른 화면에서 남은 오류 문구를 지움
    useEffect(() => setErr(""), [setErr]);

    const onChange = (e) => {
        const { name, value } = e.target;
        if (name === "name") {
            setName(value);
        } else if (name === "email") {
            setEmail(value);
        } else if (name === "password") {
            setPassword(value);
        } else if (name === "confirmPassword") {
            setConfirmPassword(value);
        }
    };

    // 회원가입 폼 제출 시 호출되는 함수
    const onSubmit = async (e) => {
        e.preventDefault();
        setErr("");

        if (
            isLoading ||
            name === "" ||
            email === "" ||
            password === "" ||
            confirmPassword === ""
        )
            return;

        const nickname = name.trim();

        if (password !== confirmPassword) {
            setErr("비밀번호가 일치하지 않습니다.");
            return;
        }

        if (!NICKNAME_RULE.test(nickname)) {
            setErr(NICKNAME_ERROR);
            return;
        }

        if (
            password.length < 8 ||
            !/[a-zA-Z]/.test(password) ||
            !/[0-9]/.test(password)
        ) {
            setErr("비밀번호는 영문과 숫자를 포함해 8자 이상이어야 합니다.");
            return;
        }

        try {
            const user = await submitSignUp(nickname, email, password);
            if (user) {
                alert("가입이 완료되었습니다. 인증 메일을 확인해주세요.");
                navigate("/");
            }
        } catch (error) {
            setErr("회원가입 중 오류가 발생했습니다.");
        }
    };

    return (
        <FormPage
            title="회원가입"
            description="이메일로 1분이면 가입할 수 있습니다."
        >
            <Form onSubmit={onSubmit} aria-label="회원가입">
                <Field
                    label="이메일"
                    hint="인증 메일을 받을 주소입니다."
                    type="email"
                    name="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={onChange}
                    required
                    autoComplete="email"
                />
                <Field
                    label="비밀번호"
                    hint="영문과 숫자를 포함해 8자 이상"
                    type="password"
                    name="password"
                    value={password}
                    onChange={onChange}
                    required
                    autoComplete="new-password"
                />
                <Field
                    label="비밀번호 확인"
                    type="password"
                    name="confirmPassword"
                    placeholder="한 번 더 입력"
                    value={confirmPassword}
                    onChange={onChange}
                    required
                    autoComplete="new-password"
                />
                <Field
                    label="닉네임"
                    hint="한글, 영문, 숫자, _로 2~12자. 상품평에 이 이름이 보입니다."
                    type="text"
                    name="name"
                    value={name}
                    onChange={onChange}
                    required
                    maxLength={12}
                    autoComplete="nickname"
                />
                <Message error>{err}</Message>
                <Button type="submit" disabled={isLoading}>
                    {isLoading ? "가입하는 중" : "회원가입"}
                </Button>
            </Form>
            {kakaoEnabled && <Or>또는</Or>}
            <KakaoButton />
            <Switcher>
                이미 계정이 있으신가요? <Link to="/login">로그인</Link>
            </Switcher>
        </FormPage>
    );
}
