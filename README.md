# World Swap

تطبيق ويب لتحويل عوالم ماين كرافت بين **Java** و **Bedrock**، مبني فوق [Chunker CLI](https://github.com/HiveGamesOSS/Chunker).

## التشغيل
1. ثبّت Node.js 18+ و Java 17+.
2. حمّل `chunker-cli` من صفحة Releases في مستودع Chunker، وضعه في مجلد المشروع باسم `chunker-cli.jar`.
3. شغّل:
   ```bash
   npm install
   npm start
   ```
4. افتح http://localhost:3000

## الإعدادات (اختياري)
| المتغير | الوصف | الافتراضي |
|---|---|---|
| `CHUNKER_JAR` | مسار ملف Chunker | `./chunker-cli.jar` |
| `BEDROCK_FORMAT` | صيغة الإخراج لبيدروك | `BEDROCK_1_21_50` |
| `JAVA_FORMAT` | صيغة الإخراج لجافا | `JAVA_1_21_4` |

لمعرفة أسماء الصيغ الصحيحة: `java -jar chunker-cli.jar --help`

## الاستخدام
- **جافا إلى بيدروك:** ارفع مجلد العالم مضغوطاً `.zip` ← تحصل على `.mcworld`
- **بيدروك إلى جافا:** ارفع `.mcworld` أو `.mctemplate` ← تحصل على `.zip` ضعه داخل `saves`

## الرفع على GitHub
```bash
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/USERNAME/world-swap.git
git push -u origin main
```

## النشر
يوجد `Dockerfile` جاهز (Node + Java)، ويصلح للنشر على Render أو Railway أو Fly.io.

> ملاحظة: التحويل لا يحفظ كل شيء 100% (الريدستون المعقد وبعض الكيانات قد تتغير).
