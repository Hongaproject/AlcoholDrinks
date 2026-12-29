import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";
import { auth, db } from "../../firebase";
import {
    FieldPath,
    doc,
    getDoc,
    runTransaction,
    setDoc,
    writeBatch,
} from "firebase/firestore";
import {
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    sendEmailVerification,
    sendPasswordResetEmail,
    signInWithEmailAndPassword,
    signInWithPopup,
    updateProfile,
} from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { isKakaoUser } from "../account";
import { MINUTE, readCache, writeCache } from "../../utils/cache";

const COUNTS_KEY = "favorite-counts-v1";

// UserContext 생성
// 애플리케이션 전역 상태를 관리하는데 사용
const UserContext = createContext();

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [authReady, setAuthReady] = useState(false); // 로그인 여부 확인이 끝났는지
    const [savedItems, setSavedItems] = useState([]);
    const [favoriteCounts, setFavoriteCounts] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [err, setErr] = useState("");

    // 사용자 인증 상태 변화 감지 및 처리
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            try {
                if (currentUser) {
                    // 사용자 정보 업데이트
                    setUser({
                        name: currentUser.displayName,
                        photoURL: currentUser.photoURL,
                    });
                    setAuthReady(true);
                    const userDocRef = doc(db, "users", currentUser.uid);
                    const userDoc = await getDoc(userDocRef);
                    if (userDoc.exists()) {
                        setSavedItems(userDoc.data().savedItems || []);
                    } else {
                        await setDoc(
                            userDocRef,
                            { savedItems: [] },
                            { merge: true },
                        );
                    }
                } else {
                    setUser(null);
                    setSavedItems([]);
                    setAuthReady(true);
                }
            } catch (error) {
                console.error("Error in auth state change: ", error.code);
            }
        });
        return () => unsubscribe(); // 언마운트시 해제
    }, []);

    // 좋아요 수는 상품 목록에서만 필요하므로 그때 읽고 5분간 재사용
    const loadFavoriteCounts = useCallback(async () => {
        const saved = readCache(COUNTS_KEY, 5 * MINUTE);
        if (saved) {
            setFavoriteCounts(saved);
            return;
        }
        try {
            const countsDoc = await getDoc(doc(db, "favoriteCounts", "global"));
            if (countsDoc.exists()) {
                setFavoriteCounts(countsDoc.data());
                writeCache(COUNTS_KEY, countsDoc.data());
            }
        } catch (error) {
            console.error("좋아요 수를 불러오지 못했습니다:", error.code);
        }
    }, []);

    // 카카오 회원은 카카오에서 본인 확인을 마쳤으므로 이메일 인증이 필요 없음
    // 이메일 인증 여부 확인. 방금 인증했다면 로그인 정보를 새로 받아옴
    const checkVerified = async (currentUser) => {
        if (isKakaoUser(currentUser)) return true;
        const { claims } = await currentUser.getIdTokenResult();
        if (claims.email_verified) return true;
        await currentUser.reload();
        if (!currentUser.emailVerified) return false;
        await currentUser.getIdToken(true);
        return true;
    };

    // 좋아요 추가·취소
    // 내 좋아요 기록, 찜 목록, 전체 숫자를 한 번에 바꾸며
    // 하나라도 규칙에 어긋나면 DB가 전부 거부함 (firestore.rules)
    const toggleFavorite = async (item) => {
        const currentUser = auth.currentUser;
        if (!currentUser) return { ok: false };

        try {
            if (!(await checkVerified(currentUser))) {
                await sendEmailVerification(currentUser).catch(() => {});
                return { ok: false, needsVerification: true };
            }

            const itemId = String(item.id);
            const userRef = doc(db, "users", currentUser.uid);
            const likeRef = doc(userRef, "likes", `${item.category}_${itemId}`);
            const countsRef = doc(db, "favoriteCounts", "global");
            const isSame = (saved) =>
                saved.id === item.id && saved.category === item.category;

            const result = await runTransaction(db, async (transaction) => {
                const [userDoc, likeDoc, countsDoc] = await Promise.all([
                    transaction.get(userRef),
                    transaction.get(likeRef),
                    transaction.get(countsRef),
                ]);
                const items = userDoc.data()?.savedItems || [];
                const counts = countsDoc.data() || {};
                const count = counts[item.category]?.[itemId] || 0;
                const saved = !items.some(isSame);
                const nextItems = saved
                    ? [...items, item]
                    : items.filter((value) => !isSame(value));

                transaction.set(
                    userRef,
                    { savedItems: nextItems },
                    { merge: true },
                );

                // 구조를 바꾸기 전의 찜에는 좋아요 기록이 없어 숫자를 유지
                if (saved === likeDoc.exists()) {
                    return { saved, nextItems, counts };
                }

                const nextCount = saved ? count + 1 : count - 1;
                if (saved) {
                    transaction.set(likeRef, {
                        category: item.category,
                        itemId,
                    });
                } else {
                    transaction.delete(likeRef);
                }
                transaction.update(
                    countsRef,
                    new FieldPath(item.category, itemId),
                    nextCount,
                    "last",
                    { category: item.category, itemId },
                );
                return {
                    saved,
                    nextItems,
                    counts: {
                        ...counts,
                        [item.category]: {
                            ...counts[item.category],
                            [itemId]: nextCount,
                        },
                    },
                };
            });

            setSavedItems(result.nextItems);
            setFavoriteCounts(result.counts);
            writeCache(COUNTS_KEY, result.counts);
            return { ok: true, saved: result.saved };
        } catch (error) {
            console.error("좋아요 처리 오류:", error.code);
            return { ok: false };
        }
    };

    // 사용자 가입 함수
    const submitSignUp = async (name, email, password) => {
        setErr("");
        if (isLoading || name === "" || email === "" || password === "") return;
        try {
            setIsLoading(true);

            // 다른 회원의 정보를 읽지 않도록 닉네임만 따로 확인
            const nicknameRef = doc(db, "nicknames", name);
            if ((await getDoc(nicknameRef)).exists()) {
                setErr("이미 사용 중인 닉네임입니다.");
                return;
            }

            const { user: newUser } = await createUserWithEmailAndPassword(
                auth,
                email,
                password,
            );
            await updateProfile(newUser, { displayName: name });
            await newUser.getIdToken(true); // 가입 직후에도 상품평을 쓸 수 있게 이름 반영

            const batch = writeBatch(db);
            batch.set(nicknameRef, { uid: newUser.uid });
            batch.set(
                doc(db, "users", newUser.uid),
                { displayName: name, savedItems: [] },
                { merge: true },
            );
            // 계정은 이미 만들어졌으므로 닉네임 저장 실패로 가입을 되돌리지 않음
            await batch
                .commit()
                .catch((e) => console.error("닉네임 저장 오류:", e.code));

            setUser({ name });
            // 인증 메일을 못 보내도 가입은 완료된 상태로 유지
            sendEmailVerification(newUser).catch((e) =>
                console.error("인증 메일 발송 오류:", e.code),
            );
            return newUser;
        } catch (e) {
            if (e instanceof FirebaseError) {
                if (e.code === "auth/email-already-in-use") {
                    setErr("이미 사용 중인 이메일입니다.");
                } else if (e.code === "auth/invalid-email") {
                    setErr("올바른 이메일 형식을 입력해주세요.");
                } else if (
                    e.code === "auth/weak-password" ||
                    e.code === "auth/password-does-not-meet-requirements"
                ) {
                    setErr("더 안전한 비밀번호를 입력해주세요.");
                } else {
                    setErr(
                        "회원가입 중 오류가 발생했습니다. 다시 시도해주세요.",
                    );
                }
            }
        } finally {
            setIsLoading(false);
        }
    };

    // 카카오로 처음 로그인한 회원의 닉네임 저장
    const submitNickname = async (name) => {
        const currentUser = auth.currentUser;
        if (!currentUser || isLoading) return false;
        setErr("");
        setIsLoading(true);
        try {
            const nicknameRef = doc(db, "nicknames", name);
            const saved = await getDoc(nicknameRef);
            if (saved.exists() && saved.data().uid !== currentUser.uid) {
                setErr("이미 사용 중인 닉네임입니다.");
                return false;
            }
            const batch = writeBatch(db);
            if (!saved.exists()) {
                batch.set(nicknameRef, { uid: currentUser.uid });
            }
            batch.set(
                doc(db, "users", currentUser.uid),
                { displayName: name },
                { merge: true },
            );
            await batch.commit();
            await updateProfile(currentUser, { displayName: name });
            await currentUser.getIdToken(true); // 상품평에 새 이름이 쓰이도록 갱신
            setUser({ name, photoURL: currentUser.photoURL });
            return true;
        } catch (e) {
            console.error("닉네임 저장 오류:", e.code);
            setErr("닉네임을 저장하지 못했습니다. 다시 시도해주세요.");
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    // 비밀번호 재설정 메일 발송 (가입 여부는 알려주지 않음)
    const resetPassword = async (email) => {
        setErr("");
        try {
            await sendPasswordResetEmail(auth, email);
        } catch (e) {
            if (e.code === "auth/user-not-found") return true;
            setErr(
                e.code === "auth/invalid-email"
                    ? "올바른 이메일 형식을 입력해주세요."
                    : "메일을 보내지 못했습니다. 잠시 후 다시 시도해주세요.",
            );
            return false;
        }
        return true;
    };

    // 사용자 로그인 함수
    const submitLogin = async (email, password) => {
        setErr("");
        if (isLoading || email === "" || password === "") return;
        try {
            setIsLoading(true);
            const userSignup = await signInWithEmailAndPassword(
                auth,
                email,
                password,
            );
            const user = userSignup.user;
            setUser({ name: user.displayName, photoURL: user.photoURL }); // Context에 사용자 정보 설정
            return user;
        } catch (e) {
            console.error("로그인 오류:", e.code); // 이메일·비밀번호 등 개인정보는 기록하지 않음

            if (e instanceof FirebaseError) {
                // 가입된 이메일인지 추측할 수 없도록 같은 문구 사용
                if (
                    [
                        "auth/user-not-found",
                        "auth/wrong-password",
                        "auth/invalid-credential",
                    ].includes(e.code)
                ) {
                    setErr("이메일 혹은 비밀번호가 올바르지 않습니다.");
                } else if (e.code === "auth/invalid-email") {
                    setErr("올바른 이메일 형식을 입력해주세요.");
                } else if (e.code === "auth/too-many-requests") {
                    setErr("시도가 너무 많습니다. 잠시 후 다시 시도해주세요.");
                } else {
                    setErr("로그인 중 오류가 발생했습니다. 다시 시도해주세요.");
                }
            }
        } finally {
            setIsLoading(false);
        }
    };

    // OAuth 로그인 함수
    const submitOauth = async (provider) => {
        try {
            setIsLoading(true);
            const result = await signInWithPopup(auth, provider);
            const user = result.user;
            setUser({ name: user.displayName, photoURL: user.photoURL }); // Context에 사용자 정보 설정 photoURL
            return user;
        } catch (e) {
            if (
                e.code !== "auth/popup-closed-by-user" &&
                e.code !== "auth/cancelled-popup-request"
            ) {
                setErr("로그인하지 못했습니다. 다시 시도해주세요.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <UserContext.Provider
            value={{
                user,
                authReady,
                setUser,
                savedItems,
                favoriteCounts,
                loadFavoriteCounts,
                toggleFavorite,
                isLoading,
                err,
                setErr,
                submitLogin,
                submitOauth,
                submitSignUp,
                submitNickname,
                resetPassword,
            }}
        >
            {children}
        </UserContext.Provider>
    );
};

export const useUserContext = () => useContext(UserContext);
