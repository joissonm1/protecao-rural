// Metro: a app lê código TS puro partilhado com a web (../src) através do alias @shared.
// Ver README.md, secção "Monorepo".
const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const projectRoot = __dirname;
const sharedRoot = path.resolve(projectRoot, "../src");

const config = getDefaultConfig(projectRoot);

// 1. Observar ../src para o Metro poder ler e recarregar os ficheiros partilhados.
config.watchFolders = [...(config.watchFolders ?? []), sharedRoot];

// 2. Pacotes vêm de mobile/node_modules. O node_modules da raiz (web) tem outras versões de
//    react (duas cópias partem os hooks): não está em watchFolders, por isso o Metro não o
//    consegue servir, e o bloqueio abaixo torna isso explícito. A procura hierárquica fica
//    ligada porque há dependências aninhadas (ex.: expo/node_modules/expo-asset).
//    Os ficheiros de ../src não podem importar pacotes, só código TS puro.
config.resolver.nodeModulesPaths = [path.resolve(projectRoot, "node_modules")];
config.resolver.disableHierarchicalLookup = false;
const rootNodeModules = path.resolve(projectRoot, "../node_modules");
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
config.resolver.blockList = [
  ...[].concat(config.resolver.blockList ?? []),
  new RegExp(`^${escape(rootNodeModules)}[\\/].*`),
];

// 3. Aliases: "@shared/x" → ../src/x. "@/types" (usado em `import type` dentro dos
//    ficheiros partilhados) → ../src/types. Imports de tipo são apagados pelo Babel,
//    mas o alias fica aqui para o caso de algum import de runtime escapar.
const upstream = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  let target = moduleName;
  if (moduleName.startsWith("@shared/")) {
    target = path.join(sharedRoot, moduleName.slice("@shared/".length));
  } else if (moduleName === "@/types" || moduleName.startsWith("@/types/")) {
    target = path.join(sharedRoot, moduleName.slice(2));
  } else if (
    moduleName.startsWith("@/") &&
    context.originModulePath &&
    context.originModulePath.startsWith(sharedRoot + path.sep)
  ) {
    // Ficheiros partilhados (../src) usam o alias "@/" da web: resolve-o para ../src,
    // não para mobile/src (ex.: src/mocks/data.ts → "@/components/domain/payout").
    target = path.join(sharedRoot, moduleName.slice(2));
  }
  const resolve = upstream ?? context.resolveRequest;
  return resolve(context, target, platform);
};

module.exports = config;
