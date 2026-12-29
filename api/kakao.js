// 카카오 인가 코드를 확인하고 Firebase 로그인용 토큰을 만들어 주는 서버 기능
// 카카오에서는 회원번호만 받음. 이름, 이메일, 사진은 요청하지 않음
const crypto = require("crypto");

const ORIGINS = [
    "https://korea-alcohol-drinks.vercel.app",
    "http://localhost:3000",
];
const AUDIENCE =
    "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit";

const encode = (data) =>
    Buffer.from(JSON.stringify(data)).toString("base64url");

function createLoginToken(uid) {
    const now = Math.floor(Date.now() / 1000);
    const email = process.env.FIREBASE_CLIENT_EMAIL;
    const body = [
        encode({ alg: "RS256", typ: "JWT" }),
        encode({
            iss: email,
            sub: email,
            aud: AUDIENCE,
            iat: now,
            exp: now + 300, // 5분 안에 한 번 쓰고 버리는 토큰
            uid,
        }),
    ].join(".");
    const signature = crypto.sign(
        "RSA-SHA256",
        Buffer.from(body),
        process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    );
    return `${body}.${signature.toString("base64url")}`;
}

async function callKakao(url, options) {
    const response = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
        throw new Error(`카카오 응답 ${response.status}`);
    }
    return response.json();
}

module.exports = async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");

    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return res.status(405).json({ error: "method" });
    }
    const { origin } = req.headers;
    if (!ORIGINS.includes(origin)) {
        return res.status(403).json({ error: "origin" });
    }

    const { code, withdrawUid } = req.body || {};
    if (typeof code !== "string" || !code || code.length > 512) {
        return res.status(400).json({ error: "code" });
    }

    const {
        REACT_APP_KAKAO_REST_API_KEY: clientId,
        KAKAO_CLIENT_SECRET: clientSecret,
        FIREBASE_CLIENT_EMAIL,
        FIREBASE_PRIVATE_KEY,
    } = process.env;
    if (
        !clientId ||
        !clientSecret ||
        !FIREBASE_CLIENT_EMAIL ||
        !FIREBASE_PRIVATE_KEY
    ) {
        console.error("카카오 로그인 환경 변수가 없습니다.");
        return res.status(503).json({ error: "config" });
    }

    try {
        const { access_token: accessToken } = await callKakao(
            "https://kauth.kakao.com/oauth/token",
            {
                method: "POST",
                body: new URLSearchParams({
                    grant_type: "authorization_code",
                    client_id: clientId,
                    client_secret: clientSecret,
                    redirect_uri: `${origin}/login/kakao`,
                    code,
                }),
            },
        );
        const headers = { Authorization: `Bearer ${accessToken}` };
        const { id } = await callKakao(
            "https://kapi.kakao.com/v1/user/access_token_info",
            { headers },
        );
        if (!Number.isSafeInteger(id) || id <= 0) {
            throw new Error("회원번호 없음");
        }
        const uid = `kakao:${id}`;

        // 탈퇴할 때: 로그인한 계정과 같은 카카오 계정인지 확인하고 연결을 끊음
        if (withdrawUid !== undefined) {
            if (withdrawUid !== uid) {
                return res.status(409).json({ error: "account" });
            }
            await callKakao("https://kapi.kakao.com/v1/user/unlink", {
                method: "POST",
                headers,
            });
        }

        return res.status(200).json({ token: createLoginToken(uid) });
    } catch (error) {
        console.error("카카오 로그인 실패:", error.message);
        return res.status(401).json({ error: "kakao" });
    }
};
