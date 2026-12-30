import {
    collection,
    getDocs,
    limit,
    orderBy,
    query,
    where,
    startAfter,
} from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import { db } from "../../firebase";
import styled from "styled-components";
import Text from "./Text";

const Container = styled.div`
    display: flex;
    gap: 10px;
    flex-direction: column;
`;

const PaginationControls = styled.div`
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 12px;
`;

const PaginationButton = styled.button`
    min-height: 44px;
    padding: 0 20px;
    border: 1px solid #bfc5da;
    border-radius: 8px;
    color: #1b2038;
    background: #fff;
    font-family: inherit;
    font-size: 16px;
    margin: 0 5px;
    cursor: pointer;
    &:disabled {
        cursor: not-allowed;
        opacity: 0.5;
    }
`;

const PageNumber = styled.span`
    font-size: 16px;
    margin: 0 10px;
`;

const Message = styled.p`
    padding: 20px;
    text-align: center;
    color: #565d7a;
`;

const PAGE_SIZE = 10;

// newText: 방금 등록한 상품평. DB를 다시 읽지 않고 화면에 바로 추가
export default function Comments({ category, productId, newText }) {
    const [texts, setTexts] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [hasNext, setHasNext] = useState(false);
    const [failed, setFailed] = useState(false);
    const [loading, setLoading] = useState(true);
    const pages = useRef({}); // 한 번 읽은 페이지는 다시 읽지 않음

    useEffect(() => {
        let ignore = false;

        const load = async () => {
            const saved = pages.current[currentPage];
            if (saved) {
                setTexts(saved.texts);
                setHasNext(saved.hasNext);
                return;
            }

            setLoading(true);
            try {
                const cursor = pages.current[currentPage - 1]?.last;
                // 다음 페이지가 있는지 알기 위해 하나만 더 읽음
                const snapshot = await getDocs(
                    query(
                        collection(db, "texts"),
                        where("productId", "==", productId),
                        where("category", "==", category),
                        orderBy("createdAT", "asc"),
                        ...(cursor ? [startAfter(cursor)] : []),
                        limit(PAGE_SIZE + 1),
                    ),
                );
                if (ignore) return;

                const docs = snapshot.docs.slice(0, PAGE_SIZE);
                const page = {
                    texts: docs.map((item) => ({
                        ...item.data(),
                        id: item.id,
                    })),
                    hasNext: snapshot.docs.length > PAGE_SIZE,
                    last: docs[docs.length - 1],
                };
                // 방금 써서 앞 페이지에 붙여 둔 글이 두 번 보이지 않게 뺌
                const ids = new Set(docs.map((item) => item.id));
                Object.values(pages.current).forEach((other) => {
                    other.texts = other.texts.filter(({ id }) => !ids.has(id));
                });
                pages.current[currentPage] = page;
                setTexts(page.texts);
                setHasNext(page.hasNext);
                setFailed(false);
            } catch (error) {
                console.error("상품평을 불러오지 못했습니다:", error.code);
                if (!ignore) setFailed(true);
            } finally {
                if (!ignore) setLoading(false);
            }
        };

        load();
        return () => {
            ignore = true;
        };
    }, [category, productId, currentPage]);

    // 화면과 보관해 둔 페이지를 함께 변경
    const updateTexts = (change) => {
        setTexts((prev) => {
            const next = change(prev);
            const page = pages.current[currentPage];
            if (page) page.texts = next;
            return next;
        });
    };

    const handleEdited = (id, text) =>
        updateTexts((prev) =>
            prev.map((item) => (item.id === id ? { ...item, text } : item)),
        );

    const handleDeleted = (id) =>
        updateTexts((prev) => prev.filter((item) => item.id !== id));

    useEffect(() => {
        if (newText) updateTexts((prev) => [...prev, newText]);
        // 새 글이 등록됐을 때만 실행
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [newText]);

    return (
        <Container>
            {failed && (
                <Message role="alert">상품평을 불러오지 못했습니다.</Message>
            )}
            {!failed && !loading && texts.length === 0 && (
                <Message>아직 상품평이 없습니다.</Message>
            )}
            {texts.map((text) => (
                <Text
                    key={text.id}
                    {...text}
                    onEdited={handleEdited}
                    onDeleted={handleDeleted}
                />
            ))}
            {(currentPage > 1 || hasNext) && (
                <PaginationControls role="navigation" aria-label="페이지네이션">
                    <PaginationButton
                        onClick={() => setCurrentPage((prev) => prev - 1)}
                        disabled={currentPage === 1 || loading}
                        aria-label="이전 페이지 이동"
                    >
                        이전
                    </PaginationButton>
                    <PageNumber aria-live="polite">
                        {currentPage}페이지
                    </PageNumber>
                    <PaginationButton
                        onClick={() => setCurrentPage((prev) => prev + 1)}
                        disabled={!hasNext || loading}
                        aria-label="다음 페이지 이동"
                    >
                        다음
                    </PaginationButton>
                </PaginationControls>
            )}
        </Container>
    );
}
