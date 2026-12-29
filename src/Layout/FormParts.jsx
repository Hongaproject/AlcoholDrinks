import { useId } from "react";
import styled from "styled-components";
import { color } from "../styles/theme";
import { Page } from "./PageParts";

// 로그인·회원가입·문의·프로필이 함께 쓰는 화면 조각
const Top = styled.section`
    padding: 44px 24px 132px;
    color: ${color.white};
    background: ${color.navy};
    text-align: center;

    h1 {
        font-size: clamp(32px, 4vw, 42px);
        font-weight: 700;
        line-height: 1.25;
        letter-spacing: -0.03em;
    }
    p {
        margin-top: 10px;
        color: #d5d9ec;
        font-size: 18px;
        line-height: 1.6;
    }

    @media (max-width: 768px) {
        padding: 24px 24px 116px;

        p {
            font-size: 16px;
        }
    }
`;

const Card = styled.div`
    width: calc(100% - 40px);
    max-width: ${({ $width }) => $width}px;
    margin: -88px auto 0;
    box-sizing: border-box;
    padding: 36px;
    display: grid;
    gap: 18px;
    border-radius: 8px;
    background: ${color.white};

    @media (max-width: 520px) {
        padding: 24px 20px;
    }
`;

const Space = styled.div`
    padding-bottom: 72px;
`;

export function FormPage({ title, description, width = 480, children }) {
    return (
        <Page>
            <Space>
                <Top>
                    <h1>{title}</h1>
                    <p>{description}</p>
                </Top>
                <Card $width={width}>{children}</Card>
            </Space>
        </Page>
    );
}

export const Form = styled.form`
    display: grid;
    gap: 18px;
`;

const FieldBox = styled.div`
    label {
        display: block;
        margin-bottom: 6px;
        font-size: 16px;
        font-weight: 600;
    }
    input,
    textarea {
        width: 100%;
        min-height: 52px;
        box-sizing: border-box;
        padding: 0 16px;
        border: 1px solid ${color.border};
        border-radius: 8px;
        color: ${color.ink};
        background: ${color.white};
        font-family: inherit;
        font-size: 17px;
    }
    textarea {
        height: 170px;
        padding: 14px 16px;
        line-height: 1.6;
        resize: vertical;
    }
    input:focus,
    textarea:focus {
        outline: 2px solid ${color.navy};
        outline-offset: -1px;
    }
    p {
        margin-top: 6px;
        color: ${color.sub};
        font-size: 15px;
        line-height: 1.5;
    }
`;

export function Field({ label, hint, as: Tag = "input", ...props }) {
    const id = useId();
    return (
        <FieldBox>
            <label htmlFor={id}>{label}</label>
            <Tag
                id={id}
                aria-describedby={hint ? `${id}-hint` : undefined}
                {...props}
            />
            {hint && <p id={`${id}-hint`}>{hint}</p>}
        </FieldBox>
    );
}

export const Button = styled.button`
    width: 100%;
    min-height: 54px;
    padding: 0 20px;
    border: 1px solid ${({ $plain }) => ($plain ? color.border : color.navy)};
    border-radius: 8px;
    color: ${({ $plain }) => ($plain ? color.ink : color.white)};
    background: ${({ $plain }) => ($plain ? color.white : color.navy)};
    font-family: inherit;
    font-size: 17px;
    font-weight: 600;
    cursor: pointer;

    &:hover {
        ${({ $plain }) =>
            $plain
                ? `border-color: ${color.navy};`
                : `background: ${color.ink};`}
    }
    &:disabled {
        opacity: 0.6;
        cursor: default;
    }
`;

export const TextButton = styled.button`
    min-height: 44px;
    justify-self: center;
    padding: 0 12px;
    border: none;
    color: ${color.navy};
    background: none;
    font-family: inherit;
    font-size: 16px;
    cursor: pointer;

    &:hover {
        text-decoration: underline;
        text-underline-offset: 4px;
    }
`;

export const Or = styled.div`
    display: flex;
    align-items: center;
    gap: 14px;
    color: ${color.sub};
    font-size: 15px;

    &::before,
    &::after {
        content: "";
        flex: 1;
        height: 1px;
        background: ${color.line};
    }
`;

export const Switcher = styled.p`
    font-size: 16px;
    line-height: 1.5;
    text-align: center;

    a {
        padding: 10px 4px;
        color: ${color.navy};
        font-weight: 600;
        text-underline-offset: 4px;
    }
`;

const MessageBox = styled.p`
    padding: 13px 16px;
    border-radius: 8px;
    color: ${({ $error }) => ($error ? color.danger : "#1c5b34")};
    background: ${({ $error }) => ($error ? "#fdeeef" : "#e6f4ea")};
    font-size: 16px;
    line-height: 1.5;
    word-break: keep-all;
`;

export function Message({ error, children }) {
    if (!children) return null;
    return (
        <MessageBox $error={error} role={error ? "alert" : "status"}>
            {children}
        </MessageBox>
    );
}
