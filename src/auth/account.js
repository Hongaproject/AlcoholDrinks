import { deleteUser } from "firebase/auth";
import {
    collection,
    deleteDoc,
    doc,
    FieldPath,
    getDoc,
    getDocs,
    limit,
    query,
    runTransaction,
    where,
    writeBatch,
} from "firebase/firestore";
import { db } from "../firebase";

export const NICKNAME_RULE = /^[가-힣a-zA-Z0-9_]{2,12}$/;
export const NICKNAME_ERROR =
    "닉네임은 한글, 영문, 숫자, _로 2~12자까지 쓸 수 있습니다.";

export const isKakaoUser = (user) => user.uid.startsWith("kakao:");

// 내가 쓴 상품평 삭제. 한 번에 11개까지만 읽을 수 있어 나눠서 처리
async function deleteTexts(uid) {
    const mine = query(
        collection(db, "texts"),
        where("userId", "==", uid),
        limit(11),
    );
    for (;;) {
        const { docs } = await getDocs(mine);
        if (docs.length === 0) return;
        const batch = writeBatch(db);
        docs.forEach((item) => batch.delete(item.ref));
        await batch.commit();
    }
}

// 좋아요 기록을 지우고 전체 좋아요 수도 함께 줄임
async function deleteLikes(uid) {
    const countsRef = doc(db, "favoriteCounts", "global");
    const { docs } = await getDocs(collection(db, "users", uid, "likes"));
    for (const { ref } of docs) {
        await runTransaction(db, async (transaction) => {
            const like = await transaction.get(ref);
            const counts = await transaction.get(countsRef);
            if (!like.exists()) return;
            const { category, itemId } = like.data();
            const count = counts.data()?.[category]?.[itemId] || 0;
            transaction.delete(ref);
            transaction.update(
                countsRef,
                new FieldPath(category, itemId),
                count - 1,
                "last",
                { category, itemId },
            );
        });
    }
}

async function deleteNickname(user) {
    if (!NICKNAME_RULE.test(user.displayName || "")) return;
    const ref = doc(db, "nicknames", user.displayName);
    const nickname = await getDoc(ref);
    if (nickname.data()?.uid === user.uid) await deleteDoc(ref);
}

// 회원 탈퇴. 중간에 실패해도 다시 시도할 수 있도록 계정은 마지막에 삭제
export async function deleteAccount(user) {
    await deleteTexts(user.uid);
    await deleteLikes(user.uid);
    await deleteNickname(user);
    await deleteDoc(doc(db, "users", user.uid));
    await deleteUser(user);
    localStorage.removeItem("favorite-counts-v1");
}
