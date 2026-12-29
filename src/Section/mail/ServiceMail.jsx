import { useState } from "react";
import styled from "styled-components";
import emailjs from "emailjs-com";
import { Button, Field, Form, FormPage, Message } from "../../Layout/FormParts";
import { color } from "../../styles/theme";

const COOLDOWN = 60 * 1000; // 1분

const KINDS = {
    "정보가 틀려요": "틀린 술 이름과 맞는 정보를 적어 주세요.",
    "술 추가 요청": "추가할 술 이름과 만든 회사를 적어 주세요.",
    기타: "궁금한 점이나 제안을 적어 주세요.",
};

const Kinds = styled.fieldset`
    border: none;

    legend {
        margin-bottom: 8px;
        font-size: 16px;
        font-weight: 600;
    }
    div {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
    }
    button {
        min-height: 46px;
        padding: 0 16px;
        border: 1px solid ${color.border};
        border-radius: 8px;
        color: ${color.ink};
        background: ${color.white};
        font-family: inherit;
        font-size: 16px;
        font-weight: 600;
        cursor: pointer;
    }
    button[aria-pressed="true"] {
        border-color: ${color.navy};
        color: ${color.white};
        background: ${color.navy};
    }
`;

const EMPTY = { name: "", email: "", message: "" };

export default function ServiceMail() {
    const [kind, setKind] = useState("정보가 틀려요");
    const [formData, setFormData] = useState(EMPTY);
    const [isSending, setIsSending] = useState(false);
    const [result, setResult] = useState(null); // { error, text }

    const onChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        if (isSending) return;

        // 사람에게 보이지 않는 칸이 채워져 있으면 봇으로 판단
        if (e.target.website.value) return;

        const lastSent = Number(localStorage.getItem("mailSentAt")) || 0;
        if (Date.now() - lastSent < COOLDOWN) {
            setResult({
                error: true,
                text: "문의는 1분에 한 번만 보낼 수 있습니다.",
            });
            return;
        }

        setIsSending(true);
        setResult(null);
        try {
            await emailjs.send(
                process.env.REACT_APP_EMAILJS_SERVICE_ID,
                process.env.REACT_APP_EMAILJS_TEMPLATE_ID,
                {
                    ...formData,
                    phone: "",
                    message: `[${kind}]\n${formData.message}`,
                },
                process.env.REACT_APP_EMAILJS_USER_ID,
            );
            localStorage.setItem("mailSentAt", String(Date.now()));
            setFormData(EMPTY);
            setResult({ text: "문의를 보냈습니다. 확인 후 답변드리겠습니다." });
        } catch {
            setResult({
                error: true,
                text: "문의를 보내지 못했습니다. 잠시 후 다시 시도해주세요.",
            });
        } finally {
            setIsSending(false);
        }
    };

    return (
        <FormPage
            title="문의하기"
            description="틀린 정보나 빠진 술을 알려주시면 확인하고 고치겠습니다."
            width={620}
        >
            <Form onSubmit={onSubmit} aria-label="문의">
                <Kinds>
                    <legend>어떤 문의인가요?</legend>
                    <div>
                        {Object.keys(KINDS).map((name) => (
                            <button
                                key={name}
                                type="button"
                                aria-pressed={name === kind}
                                onClick={() => setKind(name)}
                            >
                                {name}
                            </button>
                        ))}
                    </div>
                </Kinds>
                <Field
                    label="이름"
                    type="text"
                    name="name"
                    maxLength={50}
                    value={formData.name}
                    onChange={onChange}
                    autoComplete="name"
                    required
                />
                <Field
                    label="답변받을 이메일"
                    type="email"
                    name="email"
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={onChange}
                    autoComplete="email"
                    required
                />
                <Field
                    as="textarea"
                    label="내용"
                    name="message"
                    maxLength={2000}
                    placeholder={KINDS[kind]}
                    value={formData.message}
                    onChange={onChange}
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
                <Message error={result?.error}>{result?.text}</Message>
                <Button type="submit" disabled={isSending}>
                    {isSending ? "보내는 중" : "보내기"}
                </Button>
            </Form>
        </FormPage>
    );
}
