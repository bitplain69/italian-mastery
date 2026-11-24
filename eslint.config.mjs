import {defineConfig,globalIgnores} from 'eslint/config';
import next from 'eslint-config-next/core-web-vitals';
import ts from 'eslint-config-next/typescript';
export default defineConfig([...next,...ts,{rules:{'react-hooks/set-state-in-effect':'off','react-hooks/purity':'off','react-hooks/refs':'off'}},globalIgnores(['.next/**','dist/**','test-results/**','playwright-report/**','next-env.d.ts'])]);
