import { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../../firebase";
import {
    arrayUnion,
    doc,
    getDoc,
    runTransaction,
    setDoc,
    updateDoc,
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

// UserContext 생성
// 애플리케이션 전역 상태를 관리하는데 사용
const UserContext = createContext();

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState(null);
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
                }
            } catch (error) {
                console.error("Error in auth state change: ", error.code);
            }
        });
        return () => unsubscribe(); // 언마운트시 해제
    }, []);

    // 저장 상품 숫자 초기화
    useEffect(() => {
        const fetchFavoriteCounts = async () => {
            try {
                const countsDocRef = doc(db, "favoriteCounts", "global");
                const countsDoc = await getDoc(countsDocRef);
                if (countsDoc.exists()) {
                    setFavoriteCounts(countsDoc.data());
                }
            } catch (error) {
                console.error("Error fetching favorite counts: ", error.code);
            }
        };
        fetchFavoriteCounts();
    }, []);

    // 저장 상품 함수
    const saveItem = async (item) => {
        if (user && auth.currentUser) {
            try {
                const userRef = doc(db, "users", auth.currentUser.uid);
                await updateDoc(userRef, {
                    savedItems: arrayUnion(item),
                });
                setSavedItems((prevItems) => [...prevItems, item]);
                return true;
            } catch (error) {
                console.error("Error saving item: ", error.code);
            }
        }
        return false;
    };

    // 저장 상품 삭제 함수
    const removeItem = async (itemId, category) => {
        if (user) {
            try {
                const userRef = doc(db, "users", auth.currentUser.uid);
                const userDoc = await getDoc(userRef);
                const updatedItems = userDoc
                    .data()
                    .savedItems.filter(
                        (item) =>
                            !(
                                item.id === itemId &&
                                (!category || item.category === category)
                            ),
                    );
                await updateDoc(userRef, {
                    savedItems: updatedItems,
                });
                setSavedItems(updatedItems);
                return true;
            } catch (error) {
                console.error("Error removing item: ", error.code);
            }
        }
        return false;
    };

    // 저장 상품 카운터 증가 함수
    const incrementFavoriteCount = async (category, itemId) => {
        try {
            const countsDocRef = doc(db, "favoriteCounts", "global");
            let nextCount = 0;

            await runTransaction(db, async (transaction) => {
                const countsDoc = await transaction.get(countsDocRef);
                const counts = countsDoc.exists() ? countsDoc.data() : {};
                if (!counts[category]) {
                    counts[category] = {};
                }
                const currentCount = counts[category][itemId] || 0;
                nextCount = currentCount + 1;
                counts[category][itemId] = nextCount;
                transaction.set(countsDocRef, counts);
            });

            setFavoriteCounts((prev) => ({
                ...prev,
                [category]: {
                    ...(prev[category] || {}),
                    [itemId]: nextCount,
                },
            }));
        } catch (error) {
            console.error("Error incrementing favorite count: ", error.code);
        }
    };

    // 저장 상품 카운터 감소 함수
    const decrementFavoriteCount = async (category, itemId) => {
        try {
            const countsDocRef = doc(db, "favoriteCounts", "global");
            let nextCount = 0;

            await runTransaction(db, async (transaction) => {
                const countsDoc = await transaction.get(countsDocRef);
                const counts = countsDoc.exists() ? countsDoc.data() : {};
                if (!counts[category]) {
                    counts[category] = {};
                }
                const currentCount = counts[category][itemId] || 0;
                nextCount = Math.max(0, currentCount - 1);
                counts[category][itemId] = nextCount;
                transaction.set(countsDocRef, counts);
            });

            setFavoriteCounts((prev) => ({
                ...prev,
                [category]: {
                    ...(prev[category] || {}),
                    [itemId]: nextCount,
                },
            }));
        } catch (error) {
            console.error("Error decrementing favorite count: ", error.code);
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
                setUser,
                savedItems,
                saveItem,
                removeItem,
                favoriteCounts,
                incrementFavoriteCount,
                decrementFavoriteCount,
                isLoading,
                err,
                setErr,
                submitLogin,
                submitOauth,
                submitSignUp,
                resetPassword,
            }}
        >
            {children}
        </UserContext.Provider>
    );
};

export const useUserContext = () => useContext(UserContext);
