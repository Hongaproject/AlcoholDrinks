// 카카오 로그인 시작과 결과 확인
const CLIENT_ID = process.env.REACT_APP_KAKAO_REST_API_KEY;
const STATE_KEY = "kakao-login";

// 키가 등록되기 전에는 카카오 버튼을 보여주지 않음
export const kakaoEnabled = Boolean(CLIENT_ID);

// 카카오 로그인 화면으로 이동. withdrawUid가 있으면 탈퇴 전 본인 확인
export function startKakao(withdrawUid) {
    const state = crypto.randomUUID();
    sessionStorage.setItem(STATE_KEY, JSON.stringify({ state, withdrawUid }));
    const query = new URLSearchParams({
        response_type: "code",
        client_id: CLIENT_ID,
        redirect_uri: `${window.location.origin}/login/kakao`,
        state,
        ...(withdrawUid && { prompt: "login" }),
    });
    window.location.assign(`https://kauth.kakao.com/oauth/authorize?${query}`);
}

// 돌아온 주소를 확인하고 로그인용 토큰을 받음
export async function finishKakao(search) {
    const params = new URLSearchParams(search);
    const saved = JSON.parse(sessionStorage.getItem(STATE_KEY) || "null");
    sessionStorage.removeItem(STATE_KEY);

    // 내가 시작한 로그인이 아니면 거부 (다른 사람이 만든 링크 방지)
    if (!saved || saved.state !== params.get("state")) {
        throw new Error("로그인을 처음부터 다시 시작해주세요.");
    }
    if (!params.get("code")) {
        throw new Error("카카오 로그인을 취소했습니다.");
    }

    const response = await fetch("/api/kakao", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            code: params.get("code"),
            withdrawUid: saved.withdrawUid,
        }),
    });
    if (response.status === 409) {
        throw new Error(
            "지금 로그인한 계정과 다른 카카오 계정입니다. 탈퇴하지 않았습니다.",
        );
    }
    if (!response.ok) {
        throw new Error(
            "카카오 로그인에 실패했습니다. 잠시 후 다시 시도해주세요.",
        );
    }
    const { token } = await response.json();
    return { token, withdraw: Boolean(saved.withdrawUid) };
}
