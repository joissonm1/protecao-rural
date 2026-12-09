/**
 * Config plugin local (sem dependências): definições do build Android release que o `expo prebuild` tem de repor
 * sempre, porque a pasta android/ é gerada e não vai para o git (decisão 120).
 *
 * 1. Sem minificação R8: com R8 ligado, o construtor de androidx.work.impl.WorkDatabase_Impl (criado por reflexão
 *    pela Room) era apagado e a app fechava ao abrir. Para o protótipo, um APK um pouco maior é preferível.
 * 2. Código nativo para armeabi-v7a (telemóveis Android de 32 bits, comuns em gama baixa), arm64-v8a e x86_64
 *    (emulador). Só arm64 deixava a app sem abrir nos telemóveis de 32 bits.
 * 3. NDK: usa o indicado em ANDROID_NDK_VERSION, se existir (útil quando o NDK por defeito está incompleto).
 * 4. Regras keep da Room no proguard-rules.pro, caso alguém volte a ligar a minificação.
 */
const fs = require("fs");
const path = require("path");
const { withGradleProperties, withProjectBuildGradle, withDangerousMod } = require("expo/config-plugins");

const PROPS = {
  "android.enableMinifyInReleaseBuilds": "false",
  reactNativeArchitectures: "armeabi-v7a,arm64-v8a,x86_64",
};

const KEEP = `
# Room/WorkManager (decisão 120): as bases de dados *_Impl são criadas por reflexão.
-keep class * extends androidx.room.RoomDatabase { <init>(); }
-keep class androidx.work.impl.WorkDatabase_Impl { *; }
`;

module.exports = function withAndroidRelease(config) {
  config = withGradleProperties(config, (c) => {
    for (const [key, value] of Object.entries(PROPS)) {
      c.modResults = c.modResults.filter((p) => !(p.type === "property" && p.key === key));
      c.modResults.push({ type: "property", key, value });
    }
    return c;
  });

  const ndk = process.env.ANDROID_NDK_VERSION;
  if (ndk) {
    config = withProjectBuildGradle(config, (c) => {
      if (!c.modResults.contents.includes("ext { ndkVersion")) {
        c.modResults.contents = c.modResults.contents.replace(
          'apply plugin: "expo-root-project"',
          `ext { ndkVersion = "${ndk}" }\n\napply plugin: "expo-root-project"`,
        );
      }
      return c;
    });
  }

  return withDangerousMod(config, [
    "android",
    (c) => {
      const file = path.join(c.modRequest.platformProjectRoot, "app", "proguard-rules.pro");
      if (fs.existsSync(file) && !fs.readFileSync(file, "utf8").includes("decisão 120")) fs.appendFileSync(file, KEEP);
      return c;
    },
  ]);
};
