import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { useUserContext } from "./Context/UserContext";

const Container = styled.div`
    min-height: 100vh;
    width: 100%;
    box-sizing: border-box;
    padding: 0 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #e3f2fd;
`;

const SignupModal = styled.div`
    width: 100%;
    max-width: 450px;
    padding: 50px 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background-color: #f3f3f3;
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
    border-radius: 10px;
    box-sizing: border-box;
`;

const Title = styled.h1`
    font-size: 48px;
`;

const Form = styled.form`
    margin-top: 50px;
    margin-bottom: 10px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: 100%;
    align-items: center;
`;

const Input = styled.input`
    padding: 10px 20px;
    border-radius: 50px;
    border: none;
    width: 80%;
    font-size: 16px;
    box-sizing: border-box;

    &[type="submit"] {
        cursor: pointer;
        background-color: #aab4c3;
        &:hover {
            opacity: 0.8;
        }
    }
`;

const Error = styled.span`
    font-weight: 600;
    color: tomato;
    margin-top: 10px;
`;

export default function SignUp() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const navigate = useNavigate();
    const { submitSignUp, err, isLoading, setErr } = useUserContext(); // Context에서 회원가입 함수 가져옴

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

        if (!/^[가-힣a-zA-Z0-9_]{2,12}$/.test(nickname)) {
            setErr("닉네임은 한글, 영문, 숫자, _로 2~12자까지 쓸 수 있습니다.");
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
        <Container>
            <SignupModal>
                <Title>회원가입</Title>
                <Form onSubmit={onSubmit} aria-label="회원가입 작성 폼">
                    <Input
                        type="email"
                        placeholder="이메일을 입력해주세요."
                        name="email"
                        value={email}
                        onChange={onChange}
                        required
                        autoComplete="email"
                        aria-label="이메일 입력"
                    />
                    <Input
                        type="password"
                        placeholder="영문, 숫자 포함 8자 이상"
                        name="password"
                        value={password}
                        onChange={onChange}
                        required
                        autoComplete="new-password"
                        aria-label="비밀번호 입력"
                    />
                    <Input
                        type="password"
                        placeholder="비밀번호 확인"
                        name="confirmPassword"
                        value={confirmPassword}
                        onChange={onChange}
                        required
                        autoComplete="new-password"
                        aria-label="비밀번호 확인"
                    />
                    <Input
                        type="text"
                        placeholder="닉네임을 입력해주세요."
                        name="name"
                        value={name}
                        onChange={onChange}
                        required
                        maxLength={12}
                        aria-label="닉네임 입력"
                    />
                    <Input
                        type="submit"
                        value={isLoading ? "Loading..." : "회원가입"}
                        aria-label={isLoading ? "회원가입 진행 중" : "회원가입"}
                    />
                </Form>
                {err !== "" ? (
                    <Error role="alert" aria-label="assertive">
                        {err}
                    </Error>
                ) : null}
            </SignupModal>
        </Container>
    );
}
