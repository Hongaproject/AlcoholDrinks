import {
    collection,
    getDocs,
    limit,
    orderBy,
    query,
    where,
    startAfter,
    getCountFromServer,
} from "firebase/firestore";
import { useCallback, useEffect, useRef, useState } from "react";
import { db } from "../../firebase";
import styled from "styled-components";
import Text from "./Text";

const Container = styled.div`
    display: flex;
    gap: 10px;
    flex-direction: column;
    margin-top: 80px;
`;

const PaginationControls = styled.div`
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 20px;

    @media (max-width: 768px) {
        margin-top: 80px;
    }
`;

const PaginationButton = styled.button`
    background-color: #fff;
    border: 1px solid #ddd;
    padding: 10px 20px;
    margin: 0 5px;
    cursor: pointer;
    &:disabled {
        cursor: not-allowed;
        opacity: 0.5;
    }
`;

const PageNumber = styled.span`
    font-size: 18px;
    margin: 0 10px;
`;

const Message = styled.p`
    padding: 20px;
    text-align: center;
    color: #565d7a;
`;

const PAGE_SIZE = 10;

// postedCount: 상품평을 새로 등록할 때마다 1씩 커지는 값
export default function Comments({ category, productId, postedCount }) {
    const [texts, setTexts] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [version, setVersion] = useState(0); // 수정·삭제 후 다시 읽기
    const [failed, setFailed] = useState(false);
    const handledPost = useRef(0);

    // 원하는 페이지까지 순서대로 이동하며 상품평을 읽는 함수
    const fetchPage = useCallback(
        async (page) => {
            const base = query(
                collection(db, "texts"),
                where("productId", "==", productId),
                where("category", "==", category),
                orderBy("createdAT", "asc"),
            );
            let snapshot = null;
            for (let i = 1; i <= page; i += 1) {
                const last = snapshot?.docs[snapshot.docs.length - 1];
                if (i > 1 && !last) break;
                snapshot = await getDocs(
                    last
                        ? query(base, startAfter(last), limit(PAGE_SIZE))
                        : query(base, limit(PAGE_SIZE)),
                );
            }
            return snapshot.docs.map((item) => ({
                ...item.data(),
                id: item.id,
            }));
        },
        [category, productId],
    );

    useEffect(() => {
        let ignore = false;

        const load = async () => {
            try {
                const countSnapshot = await getCountFromServer(
                    query(
                        collection(db, "texts"),
                        where("productId", "==", productId),
                        where("category", "==", category),
                    ),
                );
                const pages = Math.max(
                    1,
                    Math.ceil(countSnapshot.data().count / PAGE_SIZE),
                );
                // 새 글을 등록했으면 그 글이 있는 마지막 페이지로 이동
                const isNewPost = handledPost.current !== postedCount;
                const page = isNewPost ? pages : Math.min(currentPage, pages);
                const nextTexts = await fetchPage(page);
                if (ignore) return;

                handledPost.current = postedCount;
                setTotalPages(pages);
                setCurrentPage(page);
                setTexts(nextTexts);
                setFailed(false);
            } catch (error) {
                console.error("상품평을 불러오지 못했습니다:", error.code);
                if (!ignore) setFailed(true);
            }
        };

        load();
        return () => {
            ignore = true;
        };
    }, [category, productId, currentPage, version, postedCount, fetchPage]);

    // 이전 페이지로 이동하는 함수
    const handlePrevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    // 다음 페이지로 이동하는 함수
    const handleNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    return (
        <Container>
            {failed && (
                <Message role="alert">상품평을 불러오지 못했습니다.</Message>
            )}
            {!failed && texts.length === 0 && (
                <Message>아직 상품평이 없습니다.</Message>
            )}
            {texts.map((text) => (
                <Text
                    key={text.id}
                    {...text}
                    onChanged={() => setVersion((prev) => prev + 1)}
                />
            ))}
            <PaginationControls role="navigation" aria-label="페이지네이션">
                <PaginationButton
                    onClick={handlePrevPage}
                    disabled={currentPage === 1}
                    aria-label="이전 페이지 이동"
                >
                    이전
                </PaginationButton>
                <PageNumber aria-live="polite">
                    {currentPage} / {totalPages}
                </PageNumber>
                <PaginationButton
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages || totalPages === 0}
                    aria-label="다음 페이지 이동"
                >
                    다음
                </PaginationButton>
            </PaginationControls>
        </Container>
    );
}
