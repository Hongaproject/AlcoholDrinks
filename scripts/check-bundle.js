// 빌드 결과에 비밀 값이 섞이면 배포를 중단
const fs = require("fs");
const path = require("path");

const buildDir = path.resolve(process.env.BUILD_PATH || "build");
const FORBIDDEN = /API_SECRET|CLIENT_SECRET|PRIVATE KEY|CLOUDINARY_API_KEY/;

const listFiles = (dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const file = path.join(dir, entry.name);
        return entry.isDirectory() ? listFiles(file) : [file];
    });

const leaked = listFiles(buildDir).filter(
    (file) =>
        /\.(js|css|html|json|map)$/.test(file) &&
        FORBIDDEN.test(fs.readFileSync(file, "utf8")),
);

if (leaked.length > 0) {
    console.error("비밀 값으로 보이는 내용이 빌드에 포함되었습니다:");
    leaked.forEach((file) => console.error(` - ${path.basename(file)}`));
    process.exit(1);
}
console.log("비밀 값 검사 통과");
