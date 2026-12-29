const admin = require("firebase-admin");
const path = require("path");
const fs = require("fs");
const updateProducts = require("../seo/update-products");

// 서비스 키 로드
const serviceAccount = JSON.parse(
    fs.readFileSync(path.join(__dirname, "../../serviceAccountKey.json")),
);

// Firebase Admin 초기화
admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

// public/db 폴더의 JSON 읽기
const readJson = (name) =>
    JSON.parse(
        fs.readFileSync(
            path.join(__dirname, "../../public/db", `${name}.json`),
            "utf8",
        ),
    );

const uploadToFirestore = async () => {
    // 이름을 적으면 그 데이터만 올림. 예: npm run upload-json -- brandsoju
    const requested = process.argv.slice(2);
    const allNames = [
        "brandsoju",
        "brandbeer",
        "brandmakgeolli",
        "brandliquor",
        "brandnew",
        "company",
    ];

    const unknown = requested.filter((name) => !allNames.includes(name));
    if (unknown.length > 0) {
        throw new Error(`알 수 없는 데이터: ${unknown.join(", ")}`);
    }

    for (const name of requested.length > 0 ? requested : allNames) {
        try {
            const data = readJson(name);
            const docRef = db.collection("brandlistdata").doc(name);
            await docRef.set({ data });
            console.log(`✅ ${name}.json 업로드 완료`);
        } catch (error) {
            console.error(`❌ ${name}.json 업로드 실패`, error);
            process.exitCode = 1;
        }
    }

    // 검색·카카오톡 미리보기용 정보도 함께 갱신. 커밋해서 배포해야 반영됨
    await updateProducts();
};

uploadToFirestore().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
});
