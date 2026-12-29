import styled from "styled-components";
import { auth, db } from "../../firebase";
import { deleteDoc, doc, updateDoc } from "firebase/firestore";
import { useState } from "react";
import { color } from "../../styles/theme";

const Container = styled.article`
    padding: 18px 0;
    border-bottom: 1px solid ${color.line};
`;

const Username = styled.span`
    font-size: 15px;
    font-weight: 600;
`;

const Payload = styled.div`
    margin: 6px 0;
    font-size: 17px;
    line-height: 1.6;
    overflow-wrap: anywhere;

    input {
        width: 100%;
        min-height: 46px;
        box-sizing: border-box;
        padding: 0 14px;
        border: 1px solid ${color.border};
        border-radius: 8px;
        font-family: inherit;
        font-size: 16px;
    }
`;

const Button = styled.button`
    min-height: 40px;
    margin-right: 8px;
    padding: 0 14px;
    border: 1px solid ${color.border};
    border-radius: 8px;
    color: ${color.ink};
    background: ${color.white};
    font-family: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
`;

const SaveButton = styled(Button)`
    border-color: ${color.navy};
    color: ${color.white};
    background: ${color.navy};
`;

export default function Text({
    username,
    text,
    userId,
    id,
    onEdited,
    onDeleted,
}) {
    const [isEditMod, setIsEditMod] = useState(false);
    const [editText, setEditText] = useState(text);

    const user = auth.currentUser; // 인증된 사용자 정보

    // 텍스트 삭제 함수
    const onDelete = async () => {
        const ok = window.confirm("삭제 하시겠습니까?");
        if (!ok || user?.uid !== userId) return;
        try {
            await deleteDoc(doc(db, "texts", id));
            onDeleted(id);
        } catch (err) {
            console.error("상품평 처리 오류:", err.code);
            alert("처리하지 못했습니다. 다시 시도해주세요.");
        }
    };

    // 텍스트 수정 함수
    const onEdit = async () => {
        if (user?.uid !== userId) return;
        setEditText(text);
        setIsEditMod(true);
    };

    // 텍스트 수정 취소 함수
    const onCancel = () => {
        setIsEditMod(false);
    };

    // 텍스트 저장 함수
    const onSave = async () => {
        const nextText = editText.trim();
        if (user?.uid !== userId || nextText === "" || nextText.length > 100)
            return;
        try {
            const docRef = doc(db, "texts", id);
            await updateDoc(docRef, { text: nextText });
            setIsEditMod(false);
            onEdited(id, nextText);
        } catch (err) {
            console.error("상품평 처리 오류:", err.code);
            alert("처리하지 못했습니다. 다시 시도해주세요.");
        }
    };

    return (
        <Container>
            <Username aria-label="작성자 이름">{username}</Username>
            <Payload>
                {isEditMod ? (
                    <>
                        <input
                            type="text"
                            maxLength={100}
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            aria-label="텍스트 편집"
                        />
                    </>
                ) : (
                    text
                )}
            </Payload>
            {user?.uid === userId ? (
                <>
                    <Button onClick={onDelete} aria-label="텍스트 삭제">
                        삭제
                    </Button>
                    {isEditMod ? (
                        <>
                            <Button onClick={onCancel} aria-label="수정 취소">
                                취소
                            </Button>
                            <SaveButton
                                onClick={onSave}
                                aria-label="수정 내용 저장"
                            >
                                저장
                            </SaveButton>
                        </>
                    ) : (
                        <Button onClick={onEdit} aria-label="댓글 수정">
                            수정
                        </Button>
                    )}
                </>
            ) : null}
        </Container>
    );
}
