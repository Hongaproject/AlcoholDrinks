import React, { useState } from "react";
import styled from "styled-components";
import emailjs from "emailjs-com";

const Background = styled.div`
    width: 100%;
    height: 100vh;
    background-color: #d7ebfa;
    display: flex;
    justify-content: center;
    align-items: center;
`;

const Container = styled.div`
    width: 100%;
    max-width: 800px;
    margin: 0 16px;
    box-sizing: border-box;
    padding: 20px;
    background-color: white;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    border-radius: 8px;
    z-index: 1000;
`;

const Form = styled.form`
    display: flex;
    flex-direction: column;
`;

const Input = styled.input`
    width: 100%;
    margin-bottom: 10px;
    padding: 10px;
    border: 1px solid #ccc;
    border-radius: 4px;
    box-sizing: border-box;
    font-size: 16px;
`;

const TextArea = styled.textarea`
    width: 100%;
    height: 200px;
    margin-bottom: 10px;
    padding: 10px;
    border: 1px solid #ccc;
    border-radius: 4px;
    box-sizing: border-box;
    overflow: auto;
    resize: none;
    font-size: 16px;
`;

const Button = styled.button`
    padding: 10px 20px;
    border: none;
    border-radius: 4px;
    background-color: #007bff;
    color: white;
    cursor: pointer;

    &:hover {
        background-color: #0056b3;
    }
`;

const Title = styled.h2`
    margin-bottom: 20px;
`;

const COOLDOWN = 60 * 1000; // 연속 전송 방지 시간

export default function ServiceMail() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        message: "",
    });

    const [isSending, setIsSending] = useState(false);

    const onChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value,
        });
    };

    const onSubmit = (e) => {
        e.preventDefault();
        if (isSending) return;

        // 사람에게 보이지 않는 칸이 채워져 있으면 봇으로 판단
        if (e.target.website.value) return;

        const lastSent = Number(localStorage.getItem("mailSentAt")) || 0;
        if (Date.now() - lastSent < COOLDOWN) {
            alert("메일은 1분에 한 번만 보낼 수 있습니다.");
            return;
        }

        setIsSending(true);
        emailjs
            .sendForm(
                process.env.REACT_APP_EMAILJS_SERVICE_ID,
                process.env.REACT_APP_EMAILJS_TEMPLATE_ID,
                e.target,
                process.env.REACT_APP_EMAILJS_USER_ID,
            )
            .then(
                () => {
                    localStorage.setItem("mailSentAt", String(Date.now()));
                    alert("이메일 전송에 성공했습니다.");
                    setFormData({
                        name: "",
                        email: "",
                        phone: "",
                        message: "",
                    });
                },
                () => {
                    alert("이메일 전송에 실패했습니다.");
                },
            )
            .finally(() => setIsSending(false));
    };

    return (
        <Background>
            <Container>
                <Title>문의하기</Title>
                <Form onSubmit={onSubmit} aria-label="이메일 작성 폼">
                    <Input
                        type="text"
                        name="name"
                        maxLength={50}
                        placeholder="이름을 입력해주세요."
                        value={formData.name}
                        onChange={onChange}
                        aria-label="이름 입력"
                        required
                    />
                    <Input
                        type="email"
                        name="email"
                        placeholder="이메일을 입력해주세요."
                        value={formData.email}
                        onChange={onChange}
                        aria-label="이메일 입력"
                        required
                    />
                    <Input
                        type="tel"
                        name="phone"
                        placeholder="폰 번호를 입력해주세요. 필수는 아닙니다."
                        value={formData.phone}
                        onChange={onChange}
                        aria-describedby="선택 사항입니다"
                    />
                    <TextArea
                        name="message"
                        maxLength={2000}
                        placeholder="메세지를 입력해주세요."
                        value={formData.message}
                        onChange={onChange}
                        aria-label="이메일 입력"
                        required
                    />
                    <input
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        aria-hidden="true"
                        style={{ position: "absolute", left: "-9999px" }}
                    />
                    <Button type="submit" disabled={isSending}>
                        {isSending ? "보내는 중" : "보내기"}
                    </Button>
                </Form>
            </Container>
        </Background>
    );
}
