// ESLint flat config (Next 16 non ha più `next lint`: si usa la CLI di ESLint).
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

const config = [
  // Solo il codice del sito: project/ e chats/ sono prototipi e appunti di lavoro.
  { ignores: [".next/**", "node_modules/**", "tools/**", "project/**", "chats/**", "docs/**", "next-env.d.ts"] },
  ...nextCoreWebVitals,
];

export default config;
