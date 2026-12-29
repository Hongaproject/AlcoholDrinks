import styled from "styled-components";
import { RiKakaoTalkFill } from "react-icons/ri";
import { Button } from "../Layout/FormParts";
import { kakaoEnabled, startKakao } from "./kakao";

const Kakao = styled(Button)`
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border-color: #fee500;
    color: rgba(0, 0, 0, 0.85);
    background: #fee500;

    &:hover {
        background: #f5dc00;
    }
    svg {
        font-size: 22px;
    }
`;

export default function KakaoButton() {
    if (!kakaoEnabled) return null;
    return (
        <Kakao type="button" onClick={() => startKakao()}>
            <RiKakaoTalkFill aria-hidden="true" />
            카카오 로그인
        </Kakao>
    );
}
