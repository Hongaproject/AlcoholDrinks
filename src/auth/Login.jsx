import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { googleProvider } from "../firebase";
import {
    Button,
    Field,
    Form,
    FormPage,
    Message,
    Or,
    Switcher,
    TextButton,
} from "../Layout/FormParts";
import KakaoButton from "./KakaoButton";
import { useUserContext } from "./Context/UserContext";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [notice, setNotice] = useState("");
    const navigate = useNavigate();
    const { submitOauth, submitLogin, resetPassword, err, setErr, isLoading } =
        useUserContext(); // Context에서 로그인 및 OAuth 함수 가져오기

    // 다른 화면에서 남은 오류 문구를 지움
    useEffect(() => setErr(""), [setErr]);

    const onChange = (e) => {
        const { name, value } = e.target;
        if (name === "email") {
            setEmail(value);
        } else if (name === "password") {
            setPassword(value);
        }
    };

    // 로그인 폼 제출 시 호출되는 함수
    const onSubmit = async (e) => {
        e.preventDefault();
        setNotice("");
        const user = await submitLogin(email, password);
        if (user) {
            navigate("/");
        }
    };

    // 입력한 이메일로 비밀번호 재설정 메일 보내기
    const onReset = async () => {
        setNotice("");
        if (!email) {
            setErr("비밀번호를 재설정할 이메일을 먼저 입력해주세요.");
            return;
        }
        if (await resetPassword(email)) {
            setNotice("가입된 이메일이라면 재설정 메일이 도착합니다.");
        }
    };

    // OAuth 제공 로그인 시 호출되는 함수
    const onClick = async (provider) => {
        const user = await submitOauth(provider);
        if (user) {
            navigate("/");
        }
    };

    return (
        <FormPage
            title="로그인"
            description="좋아하는 술을 모으고 상품평을 남겨 보세요."
        >
            <Form onSubmit={onSubmit} aria-label="로그인">
                <Field
                    label="이메일"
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
                    type="password"
                    name="password"
                    value={password}
                    onChange={onChange}
                    required
                    autoComplete="current-password"
                />
                <Message error>{err}</Message>
                <Message>{notice}</Message>
                <Button type="submit" disabled={isLoading}>
                    {isLoading ? "로그인 중" : "로그인"}
                </Button>
            </Form>
            <TextButton type="button" onClick={onReset}>
                비밀번호를 잊으셨나요?
            </TextButton>
            <Or>또는</Or>
            <KakaoButton />
            <Button
                $plain
                type="button"
                onClick={() => onClick(googleProvider)}
            >
                구글로 계속하기
            </Button>
            <Switcher>
                계정이 없으신가요? <Link to="/signup">회원가입</Link>
            </Switcher>
        </FormPage>
    );
}
