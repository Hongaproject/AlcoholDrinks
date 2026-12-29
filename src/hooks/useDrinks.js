import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "../firebase";
import { DAY, readCache, writeCache } from "../utils/cache";

export const CATEGORIES = ["soju", "beer", "makgeolli", "liquor", "new"];

export const CATEGORY_LABEL = {
    all: "전체",
    soju: "소주",
    beer: "맥주",
    makgeolli: "막걸리",
    liquor: "증류주",
    new: "신제품",
};

const CACHE_KEY = "drinks-v3";
let cache = null; // 한 번 읽은 상품은 페이지를 옮겨도 다시 읽지 않음

const loadCategory = async (category) => {
    const snap = await getDoc(doc(db, "brandlistdata", `brand${category}`));
    const items = snap.exists() ? snap.data().data?.[category] || [] : [];
    return items.map((item) => ({ ...item, category }));
};

const loadDrinks = () => {
    if (!cache) {
        // 상품 정보는 하루에 한 번만 DB에서 읽음
        const saved = readCache(CACHE_KEY, DAY);
        if (saved) {
            cache = Promise.resolve(saved);
            return cache;
        }
        cache = Promise.all(CATEGORIES.map(loadCategory))
            .then((lists) => {
                const drinks = lists.flat();
                // 일부만 읽힌 결과는 하루 동안 남지 않도록 저장하지 않음
                if (lists.every((list) => list.length > 0)) {
                    writeCache(CACHE_KEY, drinks);
                }
                return drinks;
            })
            .catch((error) => {
                cache = null; // 실패하면 다음에 다시 시도
                throw error;
            });
    }
    return cache;
};

// 전체 상품 불러오기. enabled가 false면 필요할 때까지 읽지 않음
export default function useDrinks(enabled = true) {
    const [state, setState] = useState({
        drinks: [],
        loading: true,
        error: false,
    });
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (!enabled) return;
        let ignore = false;

        setState((prev) => ({ ...prev, loading: true, error: false }));
        loadDrinks()
            .then((drinks) => {
                if (!ignore) setState({ drinks, loading: false, error: false });
            })
            .catch((error) => {
                console.error("상품 데이터를 불러오지 못했습니다:", error.code);
                if (!ignore)
                    setState({ drinks: [], loading: false, error: true });
            });

        return () => {
            ignore = true;
        };
    }, [enabled, attempt]);

    return { ...state, retry: () => setAttempt((prev) => prev + 1) };
}
