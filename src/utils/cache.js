// 자주 바뀌지 않는 데이터를 브라우저에 보관해 DB 읽기를 줄임
export function readCache(key, maxAge) {
    try {
        const saved = JSON.parse(localStorage.getItem(key));
        const age = Date.now() - saved.savedAt;
        return age >= 0 && age < maxAge ? saved.value : null;
    } catch {
        return null; // 저장된 값이 없거나 저장소를 쓸 수 없는 경우
    }
}

export function writeCache(key, value) {
    try {
        localStorage.setItem(
            key,
            JSON.stringify({ savedAt: Date.now(), value }),
        );
    } catch {
        // 저장 공간이 없어도 화면은 정상 동작
    }
}

export const MINUTE = 60 * 1000;
export const DAY = 24 * 60 * MINUTE;
