const admin = require("firebase-admin");
const path = require("path");
const fs = require("fs");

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
    const datasetNames = [
        "brandsoju",
        "brandbeer",
        "brandmakgeolli",
        "brandliquor",
        "brandnew",
        "company",
    ];

    for (const name of datasetNames) {
        try {
            const data = readJson(name);
            const docRef = db.collection("brandlistdata").doc(name);
            await docRef.set({ data });
            console.log(`✅ ${name}.json 업로드 완료`);
        } catch (error) {
            console.error(`❌ ${name}.json 업로드 실패`, error);
        }
    }
};

uploadToFirestore();
